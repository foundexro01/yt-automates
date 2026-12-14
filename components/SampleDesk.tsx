"use client";

import { useState } from "react";
import Link from "next/link";
import { samples } from "@/lib/content";

export function SampleDesk() {
  const [active, setActive] = useState(0);
  const sample = samples[active];

  return (
    <>
    <div className="sample">
      <div className="sample__tabs" role="tablist" aria-label="Sample episode niches">
        {samples.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`tab-${item.id}`}
            aria-selected={index === active}
            aria-controls={`panel-${item.id}`}
            onClick={() => setActive(index)}
          >
            {item.label}
            <span className="num">{item.length}</span>
          </button>
        ))}
        <div className="desk-label">
          Field samples
          <br />
          Filed 2026
          <br />
          Not real channels
        </div>
      </div>

      <div
        className="sample__body"
        role="tabpanel"
        id={`panel-${sample.id}`}
        aria-labelledby={`tab-${sample.id}`}
        tabIndex={0}
      >
        <div className="sample__meta">
          <span className="stamp">Short · 9:16</span>
          <span className="mono">Runtime {sample.length}</span>
          <span className="mono">·</span>
          <span className="mono">{sample.label} desk sample</span>
        </div>

        <h3>{sample.title}</h3>
        <p className="sample__hook">“{sample.hook}”</p>

        <ol className="sample__beats">
          {sample.beats.map((beat) => (
            <li key={beat}>{beat}</li>
          ))}
        </ol>

        <span className="sample__caption">
          Caption on screen · <em>{sample.caption}</em>
        </span>
      </div>

      <div className="sample__phone" aria-hidden="true">
        <div className="phone-frame">
          <div className="phone-screen">
            <svg className="map-blob" viewBox="0 0 200 260" fill="none">
              <path
                d="M34 70c18-26 66-30 88-6 26-6 48 12 46 34 18 18 10 48-12 56-4 24-36 32-52 18-26 12-54 0-56-24-20-14-22-42-6-54-14-12-14-18-8-24Z"
                fill="#dfe3d2"
                stroke="#a9b397"
                strokeWidth="1.4"
                opacity="0.9"
              />
              <path
                d="M52 190c18-20 34-30 52-40s32-26 44-48"
                stroke="#a7462a"
                strokeWidth="2.4"
                strokeDasharray="6 5"
              />
              <circle cx="52" cy="190" r="5" fill="#a7462a" stroke="#f4ecd9" strokeWidth="2" />
              <circle cx="148" cy="102" r="5" fill="#2d534a" stroke="#f4ecd9" strokeWidth="2" />
            </svg>
            <span className="kicker-mini">The Channel Atlas · Sample</span>
            <div className="caption-block">
              {sample.caption}
              <small>{sample.label} · {sample.length}</small>
            </div>
            <div className="scrub" />
          </div>
        </div>
        <p className="mono">9:16 preview</p>
      </div>
    </div>

    <p style={{ marginTop: "1.4rem", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem" }}>
      <Link
        className="btn btn--small"
        href={`/studio?topic=${encodeURIComponent(sample.title)}`}
      >
        Draft one like this <span className="arrow">→</span>
      </Link>
      <span className="mono">Opens the desk with this topic filled in</span>
    </p>
    </>
  );
}
