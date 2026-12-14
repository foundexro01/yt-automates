import Link from "next/link";
import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Off the map",
  description: "This page is not on the atlas.",
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="legal">
        <div className="container">
          <div className="sheet" style={{ textAlign: "center" }}>
            <span className="stamp">Off the map</span>
            <h1 style={{ marginTop: "1.4rem" }}>This route ends in open water.</h1>
            <p style={{ marginTop: "0.8rem" }}>
              The page you were looking for is not on this sheet. Head back to the atlas, or file
              a brief at the desk.
            </p>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                flexWrap: "wrap",
                gap: "0.9rem",
                marginTop: "1.8rem",
              }}
            >
              <Link className="btn btn--ink" href="/">
                Back to the atlas
              </Link>
              <Link className="btn btn--ghost" href="/studio">
                Open the desk
              </Link>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
