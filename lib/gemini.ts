import type { VoiceId } from "@/lib/content";

export type ScriptBeat = { text: string; label: string };

export type EpisodeScript = {
  title: string;
  hook: string;
  beats: ScriptBeat[];
  closing: string;
  description: string;
  tags: string[];
};

export type Voiceover = {
  script: EpisodeScript;
  segments: {
    text: string;
    label: string;
    kind: "hook" | "beat" | "closing";
    audio: AudioBuffer;
  }[];
};

const SCRIPT_MODELS = ["gemini-3.5-flash-lite", "gemini-2.5-flash-lite", "gemini-flash-lite-latest"];
const TTS_MODELS = ["gemini-3.8-flash-tts", "gemini-2.5-flash-preview-tts"];

const VOICE_NAMES: Record<VoiceId, string> = {
  atlas: "Charon",
  meadow: "Kore",
  harbor: "Puck",
};

const SCRIPT_SCHEMA = {
  type: "OBJECT",
  properties: {
    title: { type: "STRING" },
    hook: { type: "STRING" },
    beats: {
      type: "ARRAY",
      minItems: 3,
      maxItems: 3,
      items: {
        type: "OBJECT",
        properties: {
          text: { type: "STRING" },
          label: { type: "STRING" },
        },
        required: ["text", "label"],
      },
    },
    closing: { type: "STRING" },
    description: { type: "STRING" },
    tags: { type: "ARRAY", items: { type: "STRING" } },
  },
  required: ["title", "hook", "beats", "closing", "description", "tags"],
};

export class GeminiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "GeminiError";
    this.status = status;
  }
}

function friendly(message: string, status: number): string {
  if (status === 400 && /API key not valid/i.test(message)) {
    return "That Gemini key was rejected. Check it in Google AI Studio and paste it again.";
  }
  if (status === 401 || status === 403) {
    return "Gemini refused the key. Make sure the key is active and the Gemini API is enabled for it.";
  }
  if (status === 429) {
    return "Gemini's rate limit hit. Wait a minute, or use a key with more quota.";
  }
  if (status === 404) {
    return "That Gemini model is not available to this key.";
  }
  return message.length > 220 ? `${message.slice(0, 220)}…` : message;
}

function modelMissing(status?: number): boolean {
  return status === 404;
}

async function post(model: string, key: string, body: unknown, signal?: AbortSignal) {
  let res: Response;
  try {
    res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-goog-api-key": key,
        },
        body: JSON.stringify(body),
        signal,
      }
    );
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new GeminiError(
      "Could not reach Gemini. Check your connection and try again."
    );
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message: string =
      typeof data?.error?.message === "string" ? data.error.message : `Gemini returned ${res.status}.`;
    throw new GeminiError(friendly(message, res.status), res.status);
  }
  return data;
}

export function pause(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function clampText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function parseScript(raw: unknown): EpisodeScript {
  let text: string | undefined;
  const payload = raw as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const parts = payload?.candidates?.[0]?.content?.parts;
  if (Array.isArray(parts)) {
    text = parts.map((part) => part?.text ?? "").join("");
  }
  if (!text) throw new GeminiError("Gemini came back empty. Try the brief again.");

  const cleaned = text.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new GeminiError("Gemini's script was not valid JSON. Try again.");
  }

  const data = parsed as Record<string, unknown>;
  const beatsRaw = Array.isArray(data.beats) ? data.beats : [];
  const beats = beatsRaw.slice(0, 3).map((beat, index) => {
    const item = (beat ?? {}) as Record<string, unknown>;
    return {
      text: clampText(item.text, 260) || `Beat ${index + 1}`,
      label: clampText(item.label, 40) || `BEAT ${index + 1}`,
    };
  });
  while (beats.length < 3) beats.push({ text: "And here the map turns.", label: `BEAT ${beats.length + 1}` });

  const tags = Array.isArray(data.tags)
    ? data.tags.map((tag) => clampText(tag, 30).toLowerCase().replace(/^#/, "")).filter(Boolean).slice(0, 10)
    : [];

  const script: EpisodeScript = {
    title: clampText(data.title, 92) || "The map that lied",
    hook: clampText(data.hook, 220) || "A map can be wrong for two hundred years.",
    beats,
    closing: clampText(data.closing, 160) || "Follow for more maps like this.",
    description: clampText(data.description, 700),
    tags,
  };

  return script;
}

function promptFor(topic: string): string {
  return [
    "You write scripts for faceless YouTube Shorts in a calm, curious, documentary voice.",
    "The visuals are aged paper maps, ink, stamps, and a moving route. Lean into history, geography, science, money, or a good mystery.",
    'Do not use emojis, hashtags inside the script, or phrases like "in this video".',
    "",
    `Topic: "${topic}"`,
    "",
    "Rules:",
    "- title: under 70 characters, specific, no all-caps clickbait.",
    "- hook: one sentence, at most 12 words. It must stand alone.",
    '- beats: exactly 3. Each has "text" (one or two short sentences, at most 22 words, written to be read aloud) and "label" (2–4 words, on-screen kicker, e.g. "THE FIRST MAP").',
    "- closing: one sentence, at most 12 words, a quiet call to follow.",
    "- description: 2–3 sentences plus 3–5 hashtags, under 400 characters.",
    "- tags: 6–10 short lowercase tags.",
    "- Be factually careful. If you are not certain about a date, name, or number, stay general.",
    "Return JSON only.",
  ].join("\n");
}

export async function writeScript(
  key: string,
  topic: string,
  signal?: AbortSignal,
  onWait?: (seconds: number) => void
): Promise<EpisodeScript> {
  let lastError: unknown;
  for (const model of SCRIPT_MODELS) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const data = await post(
          model,
          key,
          {
            contents: [{ role: "user", parts: [{ text: promptFor(topic) }] }],
            generationConfig: {
              temperature: 0.85,
              responseMimeType: "application/json",
              responseSchema: SCRIPT_SCHEMA,
            },
          },
          signal
        );
        return parseScript(data);
      } catch (error) {
        lastError = error;
        if (error instanceof GeminiError && error.status === 429 && attempt === 0) {
          onWait?.(12);
          await pause(12000, signal);
          continue;
        }
        if (error instanceof GeminiError && (error.status === 404 || error.status === 503)) break;
        throw error;
      }
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new GeminiError("No available Gemini model answered.");
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function pcmToBuffer(ctx: AudioContext, bytes: Uint8Array, mime: string): AudioBuffer {
  const rate = Number(/rate=(\d+)/i.exec(mime)?.[1] ?? 24000);
  const channels = Number(/channels=(\d+)/i.exec(mime)?.[1] ?? 1);
  const frames = Math.floor(bytes.length / 2 / channels);
  const buffer = ctx.createBuffer(channels, Math.max(frames, 1), rate);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  for (let channel = 0; channel < channels; channel += 1) {
    const data = buffer.getChannelData(channel);
    for (let frame = 0; frame < frames; frame += 1) {
      const offset = (frame * channels + channel) * 2;
      data[frame] = view.getInt16(offset, true) / 32768;
    }
  }
  return buffer;
}

function trimSilence(ctx: AudioContext, input: AudioBuffer): AudioBuffer {
  const first = input.getChannelData(0);
  const threshold = 0.005;
  let start = 0;
  while (start < first.length && Math.abs(first[start]) < threshold) start += 1;
  let end = first.length - 1;
  while (end > start && Math.abs(first[end]) < threshold) end -= 1;
  if (end - start < first.length * 0.25) return input;

  const pad = Math.floor(input.sampleRate * 0.045);
  start = Math.max(0, start - pad);
  end = Math.min(first.length - 1, end + pad);
  const frameCount = end - start + 1;
  const output = ctx.createBuffer(input.numberOfChannels, frameCount, input.sampleRate);
  for (let channel = 0; channel < input.numberOfChannels; channel += 1) {
    output.copyToChannel(input.getChannelData(channel).subarray(start, end + 1), channel);
  }
  return output;
}

async function speak(
  ctx: AudioContext,
  key: string,
  text: string,
  voice: VoiceId,
  signal?: AbortSignal,
  onWait?: (seconds: number) => void
): Promise<AudioBuffer> {
  let lastError: unknown;
  for (const model of TTS_MODELS) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const data = await post(
          model,
          key,
          {
            contents: [{ parts: [{ text }] }],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE_NAMES[voice] } },
              },
            },
          },
          signal
        );
        const inline = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        if (!inline?.data || typeof inline.data !== "string") {
          throw new GeminiError("The voice model returned no audio. Try again.");
        }
        const bytes = base64ToBytes(inline.data);
        const mime = String(inline.mimeType ?? "");
        let buffer: AudioBuffer;
        if (/wav|mpeg|mp3|ogg/i.test(mime) || mime === "") {
          buffer = await ctx.decodeAudioData(bytes.buffer.slice(0) as ArrayBuffer);
        } else {
          buffer = pcmToBuffer(ctx, bytes, mime);
        }
        return trimSilence(ctx, buffer);
      } catch (error) {
        lastError = error;
        if (error instanceof GeminiError && error.status === 429 && attempt === 0) {
          onWait?.(15);
          await pause(15000, signal);
          continue;
        }
        if (error instanceof GeminiError && (modelMissing(error.status) || error.status === 503)) break;
        throw error;
      }
    }
  }
  throw lastError instanceof Error ? lastError : new GeminiError("The voice model is unavailable.");
}

export async function recordVoiceover(
  ctx: AudioContext,
  key: string,
  script: EpisodeScript,
  voice: VoiceId,
  onStep?: (index: number, total: number) => void,
  signal?: AbortSignal,
  onWait?: (seconds: number) => void
): Promise<Voiceover["segments"]> {
  const lines: { text: string; label: string; kind: "hook" | "beat" | "closing" }[] = [
    { text: script.hook, label: "THE HOOK", kind: "hook" },
    ...script.beats.map((beat) => ({ text: beat.text, label: beat.label, kind: "beat" as const })),
    { text: script.closing, label: "THE CLOSE", kind: "closing" },
  ];

  const segments: Voiceover["segments"] = [];
  for (let index = 0; index < lines.length; index += 1) {
    onStep?.(index, lines.length);
    const line = lines[index];
    const audio = await speak(ctx, key, line.text, voice, signal, onWait);
    segments.push({ ...line, audio });
  }
  return segments;
}

export function apiKeyLooksValid(key: string): boolean {
  const trimmed = key.trim();
  return (
    trimmed.length >= 20 &&
    trimmed.length <= 200 &&
    /^[A-Za-z0-9._-]+$/.test(trimmed)
  );
}
