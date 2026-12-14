import Link from "next/link";
import { site } from "@/lib/content";
import { BrandMark } from "@/components/marks";

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="container">
        <div className="foot-grid">
          <div className="foot-brand">
            <Link href="/" className="brand">
              <BrandMark />
              <span>
                <span className="brand-word">
                  YT <em>Automates</em>
                </span>
                <span className="brand-sub">Channel Atlas</span>
              </span>
            </Link>
            <p>
              A free desk for faceless channels. Your key writes it, this browser draws it, and
              your own channel receives it. Nothing is stored on our side.
            </p>
          </div>

          <div className="foot-col">
            <h3>The desk</h3>
            <Link href="/#route">How it works</Link>
            <Link href="/#desk">Sample episodes</Link>
            <Link href="/#pricing">What it costs</Link>
            <Link href="/studio">Open the desk</Link>
          </div>

          <div className="foot-col">
            <h3>Fine print</h3>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/#questions">Questions</Link>
            <a href={`mailto:${site.email}`}>Contact</a>
          </div>

          <div className="foot-note">
            <h3>Field note</h3>
            <p>
              Your Gemini key and YouTube token live in the browser tab and nowhere else. Rendering
              happens on your machine, and uploads go straight to your own channel.
            </p>
          </div>
        </div>

        <div className="foot-bottom">
          <span>© {new Date().getFullYear()} {site.name} · est. {site.established}</span>
          <span>Paper, ink, and a little automation.</span>
        </div>
      </div>
    </footer>
  );
}
