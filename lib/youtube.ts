export type YouTubeSession = {
  token: string;
  expiresAt: number;
};

export type YouTubeChannel = {
  id: string;
  title: string;
  thumbnail: string;
  customUrl?: string;
};

export type UploadResult = {
  id: string;
  url: string;
  privacyStatus: string;
  title: string;
};

type GisTokenResponse = {
  access_token?: string;
  expires_in?: number;
  error?: string;
  error_description?: string;
};

type TokenClient = {
  requestAccessToken: (overrides?: { prompt?: string }) => void;
};

type GoogleGlobal = {
  accounts?: {
    oauth2?: {
      initTokenClient: (config: {
        client_id: string;
        scope: string;
        callback: (response: GisTokenResponse) => void;
        error_callback?: (error: { type?: string; message?: string }) => void;
      }) => TokenClient;
    };
  };
};

export const YOUTUBE_SCOPE = [
  "https://www.googleapis.com/auth/youtube.upload",
  "https://www.googleapis.com/auth/youtube.readonly",
].join(" ");

export class YouTubeError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "YouTubeError";
    this.status = status;
  }
}

function google(): GoogleGlobal | undefined {
  return (window as unknown as { google?: GoogleGlobal }).google;
}

let gisLoading: Promise<void> | null = null;

export function loadGoogleIdentity(): Promise<void> {
  if (google()?.accounts?.oauth2) return Promise.resolve();
  if (gisLoading) return gisLoading;
  gisLoading = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gisLoading = null;
      reject(new Error("Google sign-in could not load. Check your connection or blockers."));
    };
    document.head.appendChild(script);
  });
  return gisLoading;
}

export function getGoogleClientId(): string {
  return (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "").trim();
}

export async function connectYouTube(clientId: string): Promise<YouTubeSession> {
  await loadGoogleIdentity();
  const oauth = google()?.accounts?.oauth2;
  if (!oauth) throw new Error("Google sign-in is not available in this browser.");

  return new Promise<YouTubeSession>((resolve, reject) => {
    const client = oauth.initTokenClient({
      client_id: clientId,
      scope: YOUTUBE_SCOPE,
      callback: (response) => {
        if (response.error || !response.access_token) {
          reject(
            new YouTubeError(
              response.error === "access_denied"
                ? "Permission was declined. The desk needs it to upload to your channel."
                : response.error_description || "Google did not return an access token."
            )
          );
          return;
        }
        resolve({
          token: response.access_token,
          expiresAt: Date.now() + (response.expires_in ?? 3600) * 1000,
        });
      },
      error_callback: (error) => {
        reject(
          new YouTubeError(
            error.type === "popup_closed"
              ? "The Google window closed before access was granted."
              : error.type === "popup_failed_to_open"
                ? "The Google window was blocked. Allow pop-ups for this site and try again."
                : error.message || "Google sign-in failed."
          )
        );
      },
    });
    client.requestAccessToken({ prompt: "consent" });
  });
}

async function readError(res: Response): Promise<{ message: string; reason?: string }> {
  const data = await res.json().catch(() => null);
  const error = data?.error;
  if (error && typeof error === "object") {
    const message = typeof error.message === "string" ? error.message : `YouTube returned ${res.status}.`;
    const reason = error.errors?.[0]?.reason ?? error.status;
    return { message, reason };
  }
  return { message: `YouTube returned ${res.status}.` };
}

export async function fetchChannel(session: YouTubeSession): Promise<YouTubeChannel | null> {
  const res = await fetch(
    "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true",
    { headers: { Authorization: `Bearer ${session.token}` } }
  );
  if (!res.ok) {
    const { message, reason } = await readError(res);
    if (res.status === 401) {
      throw new YouTubeError("The YouTube session expired. Connect your channel again.", 401);
    }
    throw new YouTubeError(message, res.status ?? undefined);
  }
  const data = await res.json();
  const item = data?.items?.[0];
  if (!item) return null;
  return {
    id: item.id,
    title: item.snippet?.title ?? "Your channel",
    thumbnail: item.snippet?.thumbnails?.default?.url ?? "",
    customUrl: item.snippet?.customUrl,
  };
}

export async function uploadVideo(options: {
  session: YouTubeSession;
  blob: Blob;
  mime: string;
  title: string;
  description: string;
  tags: string[];
  onProgress?: (fraction: number) => void;
}): Promise<UploadResult> {
  const { session, blob, mime, title, description, tags, onProgress } = options;

  const boundary = `yta${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  const metadata = {
    snippet: {
      title: title.slice(0, 100),
      description: description.slice(0, 4900),
      tags: tags.slice(0, 15),
      categoryId: "27",
    },
    status: {
      privacyStatus: "public",
      selfDeclaredMadeForKids: false,
      embeddable: true,
    },
  };

  const body = new Blob(
    [
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n`,
      JSON.stringify(metadata),
      `\r\n--${boundary}\r\nContent-Type: ${mime}\r\n\r\n`,
      blob,
      `\r\n--${boundary}--`,
    ],
    { type: `multipart/related; boundary=${boundary}` }
  );

  const url =
    "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=multipart&part=snippet,status";

  const text = await new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url, true);
    xhr.setRequestHeader("Authorization", `Bearer ${session.token}`);
    xhr.setRequestHeader("Content-Type", `multipart/related; boundary=${boundary}`);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded / event.total);
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(1);
        resolve(xhr.responseText);
        return;
      }
      let message = `YouTube returned ${xhr.status}.`;
      let reason = "";
      try {
        const parsed = JSON.parse(xhr.responseText);
        const error = parsed?.error;
        if (error?.message) message = error.message;
        reason = error?.errors?.[0]?.reason ?? "";
      } catch {
        /* keep the generic message */
      }
      if (xhr.status === 401) {
        reject(new YouTubeError("The YouTube session expired. Connect your channel again.", 401));
      } else if (xhr.status === 403 && /quota/i.test(reason + message)) {
        reject(
          new YouTubeError(
            "The YouTube API quota is used up for today. Try again after midnight Pacific time.",
            403
          )
        );
      } else {
        reject(new YouTubeError(message.length > 220 ? `${message.slice(0, 220)}…` : message, xhr.status));
      }
    };
    xhr.onerror = () => reject(new YouTubeError("The upload was interrupted. Check your connection."));
    xhr.onabort = () => reject(new YouTubeError("The upload was cancelled."));
    xhr.send(body);
  });

  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse(text);
  } catch {
    /* ignore */
  }
  const id = typeof data.id === "string" ? data.id : "";
  if (!id) throw new YouTubeError("YouTube accepted the upload but did not return a video id.");
  const status = (data.status ?? {}) as { privacyStatus?: string };
  return {
    id,
    url: `https://youtu.be/${id}`,
    privacyStatus: status.privacyStatus ?? "public",
    title: typeof (data.snippet as { title?: string } | undefined)?.title === "string"
      ? (data.snippet as { title: string }).title
      : title,
  };
}
