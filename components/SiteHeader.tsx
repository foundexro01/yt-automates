"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { nav } from "@/lib/content";
import { BrandMark } from "@/components/marks";

export function SiteHeader() {
  const closeMenu = (event: MouseEvent<HTMLAnchorElement>) => {
    event.currentTarget.closest("details")?.removeAttribute("open");
  };

  return (
    <header className="site-head">
      <div className="container head-inner">
        <Link href="/" className="brand">
          <BrandMark />
          <span>
            <span className="brand-word">
              YT <em>Automates</em>
            </span>
            <span className="brand-sub">Channel Atlas</span>
          </span>
        </Link>

        <nav className="head-nav" aria-label="Primary">
          {nav.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <Link href="/studio" className="btn btn--ink head-cta">
          Open the desk <span className="arrow">→</span>
        </Link>

        <details className="mobile-menu">
          <summary aria-label="Open menu">Menu</summary>
          <nav aria-label="Mobile">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} onClick={closeMenu}>
                {item.label}
              </Link>
            ))}
            <Link href="/studio" onClick={closeMenu}>
              Open the desk →
            </Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
