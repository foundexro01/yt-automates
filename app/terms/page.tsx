import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { site } from "@/lib/content";

export const metadata: Metadata = {
  title: "Terms",
  description:
    "The short version of the deal between you and the YT Automates desk: free software, your keys, your channel, your responsibility.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main className="legal">
        <div className="container">
          <article className="sheet">
            <p className="kicker">
              <span className="dot" />
              Fine print · sheet T-01
            </p>
            <h1>Terms</h1>
            <p className="updated">Last updated · December 2026</p>

            <p>
              These terms cover the episode desk at {site.name}. By using it you agree to them. If
              something is unclear, write before you publish — we would rather explain than argue
              later.
            </p>

            <h2>What the desk is</h2>
            <p>
              A free, browser-based tool. You supply a Google Gemini API key and connect a YouTube
              channel you control; the desk writes a script, records a voiceover, renders a
              captioned vertical video in your browser, and, when you ask it to, uploads that video
              to that channel. There is no subscription, no credit, and no payment to us.
            </p>

            <h2>What we do not provide</h2>
            <ul>
              <li>No AI capacity: Gemini usage is billed by Google to your key, under your quota.</li>
              <li>No hosting of your video: it exists in your browser and on your channel.</li>
              <li>
                No guarantee about YouTube&apos;s decisions, including visibility, review, or removal
                of an upload.
              </li>
            </ul>

            <h2>Your content, your call</h2>
            <ul>
              <li>
                The script, voiceover, and video the desk produces for you are yours to publish,
                edit, monetise, or delete.
              </li>
              <li>
                You are responsible for reviewing every video before it goes public, including the
                facts in the script. The script is generated and can be wrong; check names, dates,
                and numbers.
              </li>
              <li>
                You confirm you have the rights to the topic and material you supply, and that the
                upload does not infringe anyone else&apos;s rights.
              </li>
              <li>
                Uploads are made with public visibility, as stated on the button. You can change
                visibility or delete the video in YouTube Studio at any time.
              </li>
            </ul>

            <h2>Acceptable use</h2>
            <p>
              Do not use the desk to produce content that infringes someone&apos;s rights, harasses
              a person, spreads deliberate medical or financial harm, markets a scam, or breaks
              YouTube&apos;s Community Guidelines or Terms of Service. You are the publisher; the
              responsibility for what appears on your channel is yours.
            </p>

            <h2>Keys and access</h2>
            <p>
              Keep your Gemini key private and revoke it in Google AI Studio if it leaks. The desk
              holds it in memory for the tab only. YouTube access is granted through Google&apos;s
              own consent screen and can be revoked at{" "}
              <a href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">
                myaccount.google.com/permissions
              </a>
              .
            </p>

            <h2>Availability</h2>
            <p>
              The desk is provided as-is, without warranty. Rendering depends on your browser and
              device, and generation depends on Google&apos;s API being available and your key having
              quota. Features may change or the site may be withdrawn at any time.
            </p>

            <h2>Liability</h2>
            <p>
              To the extent the law allows, we are not liable for lost revenue, demonetisation,
              channel strikes, removed videos, or any indirect loss arising from use of the desk.
              Our total liability is limited to the amount you paid us, which is zero.
            </p>

            <h2>Contact</h2>
            <p>
              Questions about these terms: <a href={`mailto:${site.email}`}>{site.email}</a>.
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
