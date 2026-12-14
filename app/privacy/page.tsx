import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { site } from "@/lib/content";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What YT Automates sees, what stays in your browser tab, and how the Gemini key and YouTube access are handled.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="legal">
        <div className="container">
          <article className="sheet">
            <p className="kicker">
              <span className="dot" />
              Fine print · sheet P-01
            </p>
            <h1>Privacy</h1>
            <p className="updated">Last updated · December 2026</p>

            <p>
              This page explains what {site.name} collects, in plain language. The short version:
              the desk is a web page that runs in your browser. Your Gemini key, your YouTube
              access, your topic, and your video stay in that tab unless you export or upload them.
            </p>

            <h2>What we receive</h2>
            <p>
              Nothing about your episode is sent to a server we run. There is no account, no
              database, and no job queue on our side. The page is static files served from a CDN;
              we see ordinary web logs from that host (IP address, browser, page requested) and
              nothing more.
            </p>

            <h2>Your Gemini API key</h2>
            <ul>
              <li>It is held in the page&apos;s memory, for the tab, and never written to storage.</li>
              <li>
                It is sent only to Google&apos;s Gemini API (
                <code>generativelanguage.googleapis.com</code>) to write the script and record the
                voiceover.
              </li>
              <li>It is never sent to us, never logged, and gone when you refresh or close the tab.</li>
            </ul>

            <h2>YouTube access</h2>
            <p>
              Connecting a channel uses Google&apos;s own consent screen, and we never see your
              Google password. The desk asks for two scopes:{" "}
              <em>youtube.upload</em> (to upload the video you just made) and{" "}
              <em>youtube.readonly</em> (to show your channel name so you know where the upload is
              going). The access token stays in memory, expires within the hour, and is discarded
              when you refresh, close the tab, or disconnect.
            </p>
            <p>
              Google user data is used only to perform the upload you initiate. It is not stored on
              a server, not shared with anyone, not sold, and not used for advertising, profiling,
              or training. Limited Use as described by the Google API Services User Data Policy
              applies. You can revoke access at any time at{" "}
              <a href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">
                myaccount.google.com/permissions
              </a>
              .
            </p>

            <h2>What touches Google</h2>
            <p>
              Your topic and script are sent to Gemini when you press generate; the script and voice
              come back as text and audio. The finished video file is posted from your browser
              directly to the YouTube Data API. Both are requests from your machine to Google —
              Google&apos;s own terms and privacy policy govern them.
            </p>

            <h2>What stays on your device</h2>
            <p>
              The video is rendered on your machine and held in memory as a temporary file URL.
              There is no local storage of keys or tokens. If you use the download link, your
              browser saves the file wherever downloads go.
            </p>

            <h2>Cookies and analytics</h2>
            <p>
              The desk sets no advertising cookies and runs no third-party analytics or tracking
              pixels. Google&apos;s identity and API scripts are loaded only when you press connect
              or generate.
            </p>

            <h2>Children</h2>
            <p>
              The desk is meant for people running a YouTube channel and is not directed at children
              under 13. YouTube itself requires users to be at least 13, or the minimum age in their
              country.
            </p>

            <h2>Questions</h2>
            <p>
              Write to <a href={`mailto:${site.email}`}>{site.email}</a> and a person will answer.
            </p>

            <p style={{ marginTop: "2rem" }}>
              <Link className="btn btn--small btn--ghost" href="/">
                ← Back to the atlas
              </Link>
            </p>
          </article>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
