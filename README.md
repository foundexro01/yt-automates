# YT Automates — the channel atlas

A free, bring-your-own-key web app that turns one line into a captioned, voiced 9:16 YouTube
Short and uploads it to the visitor's own channel.

- **No accounts on our side, no database, no server-side jobs.**
- The visitor pastes their own **Google Gemini API key** (kept in tab memory only).
- The visitor connects their own **YouTube channel** via Google Identity Services.
- Script, voiceover (Gemini TTS), canvas render (1080×1920, captions baked in), and the
  resumable upload all happen **in the browser**.
- Uploads are **Public** (with an editable title / description / tags before sending).

The site is a Next.js app styled as a paper atlas and deploys to Vercel as static/edge pages with
no environment secrets beyond one public client ID.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
```

## Configuration

Copy `.env.example` to `.env.local` and set:

| Variable | What it is |
| --- | --- |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | OAuth 2.0 **Web application** Client ID from Google Cloud (public by design; no client secret is used) |

Without a client ID the desk still writes, voices, and renders in the browser (and the file can
be downloaded), but the one-tap "Connect YouTube" is disabled. An access-token fallback under the
connect button covers that case.

### Google Cloud setup (one-time, ~10 minutes)

1. Create or pick a project at <https://console.cloud.google.com/>.
2. **APIs & Services → Library** → enable **YouTube Data API v3**.
3. **APIs & Services → OAuth consent screen**:
   - User type: External. Fill in app name, support email, developer email.
   - Add scopes `.../auth/youtube.upload` and `.../auth/youtube.readonly`.
   - While the app is in **Testing**, add your own Google account under **Test users**.
   - Publish the app when you are ready for other people (see caveats below).
4. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**.
   - Authorised JavaScript origins: `http://localhost:3000` and your production origin
     (e.g. `https://ytautomates.com`).
   - No redirect URI is needed (Google Identity Services token flow).
5. Put the Client ID into `.env.local` / Vercel env vars and restart.

### Caveats worth knowing

- **Quota:** `videos.insert` costs ~1600 units; the YouTube Data API default is 10,000 units per
  day per project, i.e. about **6 uploads a day** across everyone using the same project. Visitors'
  uploads are charged to *your* Cloud project, not their Gemini key. Request a quota increase in
  Google Cloud if you expect more, or let people self-host with their own client ID.
- **Audit / visibility:** OAuth apps that have not passed Google's YouTube API audit may have
  uploads created through the API locked to **private**, even when `privacyStatus: "public"` is
  requested. YouTube's response (`status.privacyStatus`) is shown on the "Uploaded" card; the
  video can be switched to public in YouTube Studio. Complete the audit for guaranteed public
  uploads.
- **Scopes:** `youtube.upload` plus `youtube.readonly` (the latter only to show the channel name).
  Both are sensitive/restricted scopes, so verification is required for wide public release.
- **Gemini:** visitors use their own key from <https://aistudio.google.com/apikey>. The desk calls
  `generativelanguage.googleapis.com` directly from the browser, falling back across available
  lite script models and TTS models. Their free tier covers a few Shorts a day.

## How the browser pipeline works

| Step | File | What happens |
| --- | --- | --- |
| Script | `lib/gemini.ts` (`writeScript`) | `generateContent` with JSON schema: title, hook, 3 beats, closing, description, tags |
| Voice | `lib/gemini.ts` (`recordVoiceover`) | One Gemini TTS call per line, decoded to an `AudioBuffer` so caption/scene timing is exact |
| Render | `lib/render.ts` | Canvas 2D Paper Atlas scenes drawn in real time, `captureStream` + `MediaRecorder` (MP4 where supported, else WebM), audio via `AudioContext` stream destination |
| Upload | `lib/youtube.ts` | GIS token client → `channels.list?mine=true` → multipart `videos.insert` from an XHR with upload progress |

## Project map

| Path | Role |
| --- | --- |
| `app/page.tsx` | Landing page: route, deliverables, sample desk, cost, FAQ |
| `app/studio/page.tsx` + `components/Studio.tsx` | The desk: key, channel, brief, live pipeline, preview, metadata, upload |
| `lib/gemini.ts` | Gemini REST calls for script + TTS, key validation |
| `lib/render.ts` | Canvas renderer + MediaRecorder recording |
| `lib/youtube.ts` | GIS loading, OAuth token, channel lookup, upload |
| `lib/content.ts` | All site copy, samples, costs, FAQ, ideas, voices |
| `app/globals.css` | Paper Atlas design system |
| `public/sample/` | Sample Short + poster used as proof on the landing page |
| `app/privacy`, `app/terms` | Plain-language legal pages covering the key/token model |

## Deploying

Push to a Git host and import into Vercel. Set `NEXT_PUBLIC_GOOGLE_CLIENT_ID` in the project's
environment variables and add the Vercel domain to the OAuth client's authorised JavaScript
origins. No other services or secrets are needed.
