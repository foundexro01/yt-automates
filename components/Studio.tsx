"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { ideas, voices, type VoiceId } from "@/lib/content";
import {
  apiKeyLooksValid,
  recordVoiceover,
  writeScript,
  type EpisodeScript,
  type Voiceover,
} from "@/lib/gemini";
import { buildTimeline, renderEpisode, type RenderResult } from "@/lib/render";
import {
  connectYouTube,
  fetchChannel,
  getGoogleClientId,
  uploadVideo,
  YouTubeError,
  type UploadResult,
  type YouTubeChannel,
  type YouTubeSession,
} from "@/lib/youtube";

type Phase = "idle" | "script" | "voice" | "render" | "review" | "upload" | "done";

type LogLine = { id: number; at: string; text: string };

const PHASE_LABEL: Record<Phase, string> = {
  idle: "Waiting for a brief",
  script: "Writing the script",
  voice: "Recording the voice",
  render: "Drawing the Short",
  review: "Ready to review",
  upload: "Uploading to YouTube",
  done: "Published to your channel",
};

const STEP_ORDER: Phase[] = ["script", "voice", "render", "review"];

function clock(): string {
  return new Date().toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function formatSeconds(value: number): string {
  const safe = Math.max(0, Math.round(value));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "short"
  );
}

function stepState(phase: Phase, step: Phase): "pending" | "active" | "done" | "failed" {
  const current = phase === "upload" || phase === "done" ? "review" : phase;
  const now = STEP_ORDER.indexOf(current);
  const index = STEP_ORDER.indexOf(step);
  if (now < 0) return "pending";
  if (index < now) return "done";
  if (index === now) return "active";
  return "pending";
}

export function Studio({ initialTopic = "" }: { initialTopic?: string }) {
  const [topic, setTopic] = useState(initialTopic);
  const [voice, setVoice] = useState<VoiceId>("atlas");
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [keyTouched, setKeyTouched] = useState(false);
  const [clientId, setClientId] = useState("");

  const [session, setSession] = useState<YouTubeSession | null>(null);
  const [channel, setChannel] = useState<YouTubeChannel | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [manualToken, setManualToken] = useState("");

  const [phase, setPhase] = useState<Phase>("idle");
  const [failedStep, setFailedStep] = useState<Phase | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [script, setScript] = useState<EpisodeScript | null>(null);
  const [segments, setSegments] = useState<Voiceover["segments"]>([]);
  const [render, setRender] = useState<RenderResult | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [renderProgress, setRenderProgress] = useState(0);
  const [voiceProgress, setVoiceProgress] = useState({ done: 0, total: 6 });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");

  const [uploadProgress, setUploadProgress] = useState(0);
  const [result, setResult] = useState<UploadResult | null>(null);

  const [log, setLog] = useState<LogLine[]>([]);
  const logId = useRef(0);
  const ideaIndex = useRef(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const statusRef = useRef<HTMLDivElement | null>(null);
  const channelRef = useRef<HTMLElement | null>(null);

  const push = useCallback((text: string) => {
    logId.current += 1;
    setLog((lines) => [...lines.slice(-40), { id: logId.current, at: clock(), text }]);
  }, []);

  useEffect(() => {
    setClientId(getGoogleClientId());
  }, []);

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

  useEffect(() => {
    if (!session) return;
    const remaining = session.expiresAt - Date.now();
    const timer = window.setTimeout(() => {
      setSession(null);
      setChannel(null);
      push("YouTube session expired. Connect your channel again to upload.");
    }, Math.max(remaining, 0));
    return () => window.clearTimeout(timer);
  }, [session, push]);

  const keyOk = apiKeyLooksValid(apiKey);
  const busy = phase === "script" || phase === "voice" || phase === "render" || phase === "upload";
  const ready = phase === "review" && render !== null;

  const totalSpeech = useMemo(
    () => segments.reduce((sum, segment) => sum + segment.audio.duration, 0),
    [segments]
  );

  const resetVideo = () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(null);
    setRender(null);
    setResult(null);
    setUploadProgress(0);
    setScript(null);
    setSegments([]);
    setRenderProgress(0);
    setFailedStep(null);
    setError(null);
  };

  const scrollToStatus = () => {
    requestAnimationFrame(() => {
      statusRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const scrollToChannel = () => {
    channelRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    channelRef.current?.querySelector("button")?.focus({ preventScroll: true });
  };

  const connect = async () => {
    setError(null);
    if (!clientId) {
      setError(
        "This copy of the desk has no Google client ID configured, so the one-tap connect is off. Use a token below, or read the setup note in the README."
      );
      return;
    }
    setConnecting(true);
    try {
      const next = await connectYouTube(clientId);
      setSession(next);
      push("YouTube access granted.");
      const info = await fetchChannel(next);
      setChannel(info);
      if (info) push(`Connected to “${info.title}”.`);
      else push("Access works, but this Google account has no YouTube channel yet.");
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Google sign-in did not complete.";
      setError(message);
      push(`Connect failed: ${message}`);
    } finally {
      setConnecting(false);
    }
  };

  const useManualToken = async () => {
    const token = manualToken.trim();
    if (!token) return;
    setError(null);
    const next: YouTubeSession = { token, expiresAt: Date.now() + 3300 * 1000 };
    try {
      const info = await fetchChannel(next);
      if (!info) {
        setError("That token works, but the account behind it has no YouTube channel.");
        return;
      }
      setSession(next);
      setChannel(info);
      setManualToken("");
      push(`Connected to “${info.title}” with a pasted token.`);
    } catch (caught) {
      const message =
        caught instanceof YouTubeError
          ? caught.message
          : "That token was not accepted by YouTube.";
      setError(message);
    }
  };

  const disconnect = () => {
    setSession(null);
    setChannel(null);
    push("Channel disconnected. The desk keeps nothing.");
  };

  const generate = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setError(null);

    if (!keyOk) {
      setKeyTouched(true);
      setError("Paste a Gemini API key first — it is the only thing the writing runs on.");
      return;
    }
    if (topic.trim().length < 6) {
      setError("Give the desk one line to work from — a question, a fact, a headline.");
      return;
    }

    resetVideo();
    const controller = new AbortController();
    abortRef.current = controller;
    scrollToStatus();
    let at: Phase = "script";

    try {
      const ctx = audioCtxRef.current ?? new AudioContext();
      audioCtxRef.current = ctx;
      if (ctx.state === "suspended") await ctx.resume().catch(() => undefined);

      setPhase("script");
      push(`Brief filed: “${topic.trim().slice(0, 90)}”`);
      const written = await writeScript(
        apiKey.trim(),
        topic.trim(),
        controller.signal,
        (seconds) => push(`Gemini is busy — waiting ${seconds}s and trying again.`)
      );
      setScript(written);
      setTitle(written.title.slice(0, 100));
      setDescription(written.description);
      setTags(written.tags.join(", "));
      push(`Script written: ${written.title}`);

      at = "voice";
      setPhase("voice");
      setVoiceProgress({ done: 0, total: 5 });
      const spoken = await recordVoiceover(
        ctx,
        apiKey.trim(),
        written,
        voice,
        (index, total) => setVoiceProgress({ done: index, total }),
        controller.signal,
        (seconds) => push(`Voice quota is catching up — waiting ${seconds}s, then resuming.`)
      );
      setSegments(spoken);
      push(`Voiceover recorded in ${spoken.length} takes.`);

      at = "render";
      setPhase("render");
      const timeline = buildTimeline(spoken);
      setDuration(timeline.total);
      setRenderProgress(0);
      const canvas = canvasRef.current;
      if (!canvas) throw new Error("The drawing surface is missing. Reload the page and try again.");

      const output = await renderEpisode(
        canvas,
        {
          title: written.title,
          hook: written.hook,
          beats: written.beats,
          closing: written.closing,
          segments: timeline.segments,
          total: timeline.total,
        },
        ctx,
        {
          onProgress: (elapsed, total) =>
            setRenderProgress(total > 0 ? elapsed / total : 0),
        }
      );

      const url = URL.createObjectURL(output.blob);
      setRender(output);
      setVideoUrl(url);
      setPhase("review");
      push(
        `Rendered ${formatSeconds(output.duration)} of ${output.width}×${output.height} ${output.extension.toUpperCase()} (${(
          output.blob.size /
          1024 /
          1024
        ).toFixed(1)} MB).`
      );
      scrollToStatus();
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "AbortError") {
        push("Cancelled.");
        setPhase("idle");
        return;
      }
      const message = caught instanceof Error ? caught.message : "Something interrupted the desk.";
      setError(message);
      setFailedStep(at);
      setPhase("idle");
      push(`Stopped: ${message}`);
    } finally {
      abortRef.current = null;
    }
  };

  const cancel = () => {
    abortRef.current?.abort();
    setPhase("idle");
  };

  const upload = async () => {
    if (!render || !session || !videoUrl) return;
    setError(null);
    setPhase("upload");
    setUploadProgress(0);
    scrollToStatus();
    push(`Uploading “${title.trim() || "Untitled"}” as a public video.`);
    try {
      const output = await uploadVideo({
        session,
        blob: render.blob,
        mime: render.mime,
        title: title.trim() || "A field film",
        description: description.trim(),
        tags: tags
          .split(",")
          .map((tag) => tag.trim().replace(/^#/, ""))
          .filter(Boolean),
        onProgress: setUploadProgress,
      });
      setResult(output);
      setPhase("done");
      push(`YouTube accepted the video: ${output.url}`);
    } catch (caught) {
      const message =
        caught instanceof YouTubeError
          ? caught.message
          : "The upload did not finish. Check your connection and try again.";
      setError(message);
      if (caught instanceof YouTubeError && caught.status === 401) {
        setSession(null);
        setChannel(null);
      }
      setPhase("review");
      push(`Upload failed: ${message}`);
    }
  };

  const nextIdea = () => {
    ideaIndex.current = (ideaIndex.current + 1) % ideas.length;
    setTopic(ideas[ideaIndex.current]);
  };

  const statusState = phase === "done" ? "done" : phase === "review" ? "review" : phase;

  return (
    <div className="container studio-inner">
      <div className="studio-head">
        <div>
          <p className="kicker">
            <span className="dot" />
            The desk · free · bring your own key
          </p>
          <h1>The episode desk.</h1>
          <p>
            Your Gemini key writes and voices it, this browser draws it, and your own channel
            receives it. Nothing passes through a server of ours.
          </p>
        </div>
        <div className="studio-head__meta">
          <span className="mode-pill" data-mode={session ? "live" : "idle"}>
            <span className="dot" />
            {session ? "Channel connected" : "No channel yet"}
          </span>
          <span className="coords">
            {channel ? channel.title : "Sheet 07 · the desk"}
          </span>
        </div>
      </div>

      <div className="studio-grid">
        <form className="desk-form sheet" onSubmit={generate} noValidate>
          <h2>Three things, then the map.</h2>
          <p>
            The key and the channel live in this tab only. Refresh and they are gone — that is
            the whole security model, and it is on purpose.
          </p>

          <div className="form-grid">
            <section className="setup-step">
              <header className="setup-step__head">
                <span className="setup-step__num">01</span>
                <div>
                  <strong>Your Gemini API key</strong>
                  <span>Get one free in Google AI Studio. It is sent to Google, never to us.</span>
                </div>
                {keyOk ? <span className="setup-step__flag is-ok">Held</span> : null}
              </header>

              <div className="key-row">
                <input
                  className="input"
                  type={showKey ? "text" : "password"}
                  name="gemini-key"
                  value={apiKey}
                  onChange={(event) => setApiKey(event.target.value)}
                  onBlur={() => setKeyTouched(true)}
                  placeholder="AQ.… or AIza…"
                  autoComplete="off"
                  spellCheck={false}
                  aria-label="Gemini API key"
                  aria-invalid={keyTouched && !keyOk}
                />
                <button
                  type="button"
                  className="btn btn--ghost btn--small"
                  onClick={() => setShowKey((value) => !value)}
                >
                  {showKey ? "Hide" : "Show"}
                </button>
              </div>

              <div className="key-meta">
                <a
                  className="idea-link"
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noreferrer"
                >
                  Make a key ↗
                </a>
                <span>Stays in memory · never stored</span>
              </div>
              {keyTouched && !keyOk ? (
                <p className="field-warn">
                  That does not look like a Gemini key. Newer ones start with <code>AQ.</code>,
                  older ones with <code>AIza</code>, and run 39–53 characters.
                </p>
              ) : null}
            </section>

            <section className="setup-step" ref={channelRef}>
              <header className="setup-step__head">
                <span className="setup-step__num">02</span>
                <div>
                  <strong>Your YouTube channel</strong>
                  <span>Needed for the upload only. Rendering works without it.</span>
                </div>
                {channel ? <span className="setup-step__flag is-ok">Linked</span> : null}
              </header>

              {channel ? (
                <div className="channel-chip">
                  {channel.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={channel.thumbnail} alt="" width={36} height={36} />
                  ) : (
                    <span className="channel-chip__blank" aria-hidden="true" />
                  )}
                  <div>
                    <strong>{channel.title}</strong>
                    <span>{channel.customUrl ?? channel.id}</span>
                  </div>
                  <button type="button" className="idea-link" onClick={disconnect}>
                    Disconnect
                  </button>
                </div>
              ) : (
                <div className="channel-actions">
                  <button
                    type="button"
                    className="btn btn--ghost btn--small"
                    onClick={connect}
                    disabled={connecting || !clientId}
                  >
                    {connecting ? "Waiting on Google…" : "Connect YouTube"}
                  </button>
                  <span className="mono">
                    {clientId
                      ? "Scopes: upload + read-only channel"
                      : "No client ID configured on this deployment"}
                  </span>
                </div>
              )}

              {!channel ? (
                <details className="token-fallback">
                  <summary>Using a token instead</summary>
                  <p>
                    If the consent window is blocked, paste an OAuth access token with the
                    YouTube upload scope. It is used from memory and dropped when you reload.
                  </p>
                  <div className="key-row">
                    <input
                      className="input"
                      type="password"
                      value={manualToken}
                      onChange={(event) => setManualToken(event.target.value)}
                      placeholder="ya29…"
                      autoComplete="off"
                      aria-label="YouTube access token"
                    />
                    <button
                      type="button"
                      className="btn btn--ghost btn--small"
                      onClick={useManualToken}
                    >
                      Use
                    </button>
                  </div>
                </details>
              ) : null}
            </section>

            <section className="setup-step">
              <header className="setup-step__head">
                <span className="setup-step__num">03</span>
                <div>
                  <strong>The brief</strong>
                  <span>One line. A question, a strange fact, a headline you cannot shake.</span>
                </div>
              </header>

              <div className="field">
                <label htmlFor="topic">
                  Topic
                  <button type="button" className="idea-link" onClick={nextIdea}>
                    Try one
                  </button>
                </label>
                <textarea
                  id="topic"
                  className="textarea"
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                  placeholder="Why every old map has an island that never existed"
                  maxLength={180}
                  disabled={busy}
                />
              </div>

              <div className="field">
                <span className="label">Voice</span>
                <div className="choice-grid choice-grid--three">
                  {voices.map((item) => (
                    <label className="choice" key={item.id}>
                      <input
                        type="radio"
                        name="voice"
                        value={item.id}
                        checked={voice === item.id}
                        onChange={() => setVoice(item.id)}
                        disabled={busy}
                      />
                      <span className="choice-label">
                        <strong>{item.label}</strong>
                        <span>{item.detail}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}

          <div className="form-foot">
            <span className="mono">
              9:16 · 1080×1920 · captions baked in
              <br />
              Rendered here, in this tab
            </span>
            {phase === "render" ? (
              <button type="button" className="btn btn--ghost" disabled>
                Drawing in real time…
              </button>
            ) : phase === "upload" ? (
              <button type="button" className="btn btn--ghost" disabled>
                Uploading…
              </button>
            ) : phase === "script" || phase === "voice" ? (
              <button type="button" className="btn btn--ghost" onClick={cancel}>
                Stop
              </button>
            ) : (
              <button type="submit" className="btn btn--ink">
                {render ? "Make another" : "Generate the Short"} <span className="arrow">→</span>
              </button>
            )}
          </div>
        </form>

        <aside className="ticket-wrap" ref={statusRef}>
          <div className={`status-card sheet${ready || phase === "done" ? " is-ready" : ""}`}>
            <div className="status-card__head">
              <h3>{PHASE_LABEL[phase]}</h3>
              <span className="mono">
                {phase === "render"
                  ? `${Math.round(renderProgress * 100)}%`
                  : phase === "upload"
                    ? `${Math.round(uploadProgress * 100)}%`
                    : phase === "voice"
                      ? `${Math.min(voiceProgress.done + 1, voiceProgress.total)}/${voiceProgress.total}`
                      : phase === "idle"
                        ? "—"
                        : phase === "review"
                          ? "Ready"
                          : "Done"}
              </span>
            </div>

            <ol className="status-list">
              <li
                className="status-item"
                data-state={
                  failedStep === "script" && phase === "idle" ? "failed" : stepState(phase, "script")
                }
              >
                <span className="node" aria-hidden="true" />
                <div className="status-text">
                  <strong>Script</strong>
                  <span>Hook, three beats, close, metadata</span>
                </div>
              </li>
              <li
                className="status-item"
                data-state={
                  failedStep === "voice" && phase === "idle" ? "failed" : stepState(phase, "voice")
                }
              >
                <span className="node" aria-hidden="true" />
                <div className="status-text">
                  <strong>Voiceover</strong>
                  <span>One take per line, timed to the frame</span>
                </div>
              </li>
              <li
                className="status-item"
                data-state={
                  failedStep === "render" && phase === "idle" ? "failed" : stepState(phase, "render")
                }
              >
                <span className="node" aria-hidden="true" />
                <div className="status-text">
                  <strong>Render</strong>
                  <span>
                    {phase === "render"
                      ? `${formatSeconds(renderProgress * duration)} of ${formatSeconds(duration)}`
                      : render
                        ? `${formatSeconds(render.duration)} · ${render.width}×${render.height} · ${render.extension.toUpperCase()}`
                        : "Paper, ink, captions, route"}
                  </span>
                </div>
              </li>
              <li className="status-item" data-state={phase === "done" ? "done" : phase === "upload" ? "active" : "pending"}>
                <span className="node" aria-hidden="true" />
                <div className="status-text">
                  <strong>Upload</strong>
                  <span>
                    {phase === "done"
                      ? result
                        ? `Live at ${result.url.replace("https://", "")}`
                        : "Sent to your channel"
                      : channel
                        ? "Public, straight to your channel"
                        : "Connect YouTube to enable"}
                  </span>
                </div>
              </li>
            </ol>

            {phase === "render" || phase === "upload" ? (
              <div className="meter" aria-hidden="true">
                <span
                  style={{
                    width: `${Math.round((phase === "render" ? renderProgress : uploadProgress) * 100)}%`,
                  }}
                />
              </div>
            ) : null}

            {videoUrl && render ? (
              <figure className="preview">
                <video src={videoUrl} controls playsInline preload="metadata" />
                <figcaption>
                  <span className="mono">
                    {formatSeconds(render.duration)} · {render.width}×{render.height} ·{" "}
                    {render.extension.toUpperCase()}
                  </span>
                  <a className="idea-link" href={videoUrl} download={`${slugify(title)}.${render.extension}`}>
                    Save the file
                  </a>
                </figcaption>
              </figure>
            ) : (
              <p className="status-hint">
                {phase === "idle"
                  ? totalSpeech > 0
                    ? "The last take is still in memory. Generate again to redraw it."
                    : "Nothing rendered yet. Paste a key, give one line, and press generate."
                  : phase === "script"
                    ? "Gemini is writing the hook and three beats with your key."
                    : phase === "voice"
                      ? "Five short takes, one per line, so the captions land on the words."
                      : "Keep this tab visible while it draws — the recorder runs in real time."}
              </p>
            )}

            {phase === "review" && !channel ? (
              <p className="status-hint is-warn">
                The file is ready and downloadable. Connect your channel when you want it on
                YouTube.
              </p>
            ) : null}
          </div>

          {phase === "review" || phase === "upload" || phase === "done" ? (
            <div className="upload-card sheet">
              <div className="status-card__head">
                <h3>Title &amp; listing</h3>
                <span className="mono">Public</span>
              </div>

              {phase === "done" && result ? (
                <div className="done-note">
                  <p>
                    <strong>Uploaded.</strong> YouTube reports it as{" "}
                    <em>{result.privacyStatus}</em>. If the API project has not passed Google&apos;s
                    audit, the video can be held private for a while — switch it in YouTube Studio.
                  </p>
                  <a className="btn btn--terra btn--small" href={result.url} target="_blank" rel="noreferrer">
                    Open on YouTube ↗
                  </a>
                  <button
                    type="button"
                    className="idea-link"
                    onClick={() => {
                      resetVideo();
                      setPhase("idle");
                    }}
                  >
                    Start another
                  </button>
                </div>
              ) : (
                <div className="upload-form">
                  <div className="field">
                    <label htmlFor="video-title">Title <span className="hint">{title.length}/100</span></label>
                    <input
                      id="video-title"
                      className="input"
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      maxLength={100}
                      disabled={phase === "upload"}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="video-description">Description</label>
                    <textarea
                      id="video-description"
                      className="textarea"
                      value={description}
                      onChange={(event) => setDescription(event.target.value)}
                      maxLength={4900}
                      rows={6}
                      disabled={phase === "upload"}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="video-tags">Tags <span className="hint">comma separated</span></label>
                    <input
                      id="video-tags"
                      className="input"
                      value={tags}
                      onChange={(event) => setTags(event.target.value)}
                      disabled={phase === "upload"}
                    />
                  </div>

                  <div className="upload-foot">
                    <span className="mono">Privacy: public · made for kids: no</span>
                    {session ? (
                      <button
                        type="button"
                        className="btn btn--terra"
                        onClick={upload}
                        disabled={phase === "upload"}
                      >
                        {phase === "upload"
                          ? `Uploading ${Math.round(uploadProgress * 100)}%`
                          : "Upload to YouTube"}{" "}
                        <span className="arrow">→</span>
                      </button>
                    ) : (
                      <button type="button" className="btn btn--terra" onClick={scrollToChannel}>
                        Connect YouTube to upload <span className="arrow">→</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {log.length > 0 ? (
            <div className="log sheet">
              <div className="log__head">
                <h2>Desk log</h2>
                <span className="mono">{log.length} entries</span>
              </div>
              <ol className="log-list">
                {log.map((line) => (
                  <li className="log-item" key={line.id}>
                    <span className="log-item__id">{line.at}</span>
                    <span className="log-item__title">{line.text}</span>
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <div className="desk-note">
              <span className="mono">Before you file</span>
              <ol>
                <li>Free key from Google AI Studio — the free tier covers a few Shorts a day.</li>
                <li>Rendering is real time: a 45-second Short takes about 45 seconds to draw.</li>
                <li>The upload is public. You can change visibility or delete it in Studio.</li>
              </ol>
            </div>
          )}
        </aside>
      </div>

      <canvas ref={canvasRef} className="render-hold" aria-hidden="true" />

      <p className="studio-fine">
        <Link href="/#questions">How it works</Link> · <Link href="/privacy">Privacy</Link> ·{" "}
        <Link href="/terms">Terms</Link>
      </p>
    </div>
  );
}
