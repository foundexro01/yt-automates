import Link from "next/link";
import type { Metadata } from "next";
import { AtlasSheet } from "@/components/AtlasSheet";
import { Compass } from "@/components/marks";
import { Reveal } from "@/components/Reveal";
import { SampleDesk } from "@/components/SampleDesk";
import { SectionHead } from "@/components/SectionHead";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Ticker } from "@/components/Ticker";
import { costs, faqs, route, shipWith, ships, site } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: site.name,
      url: site.url,
      email: site.email,
      description: site.description,
    },
    {
      "@type": "WebApplication",
      name: `${site.name} — the episode desk`,
      url: `${site.url}/studio`,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any modern browser",
      description: site.description,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader />

      <main>
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="kicker">
                <span className="dot" />
                Free · no account · your own key
              </p>
              <h1>
                <span className="line">Your channel,</span>
                <span className="line">
                  <span className="h1-em">on the map.</span>
                </span>
              </h1>
              <p className="lead">
                A faceless Short, written, voiced, and drawn in your browser with your own Gemini
                key — then uploaded straight to your channel. The desk costs nothing. You pay
                Google, if you pay anyone.
              </p>

              <div className="hero-actions">
                <Link href="/studio" className="btn btn--ink">
                  Open the desk <span className="arrow">→</span>
                </Link>
                <Link href="#route" className="btn btn--ghost">
                  See how it works
                </Link>
              </div>

              <ul className="hero-facts">
                <li>
                  <span className="tick">✓</span> No card, no plan
                </li>
                <li>
                  <span className="tick">✓</span> Key never leaves the tab
                </li>
                <li>
                  <span className="tick">✓</span> Public upload, your call
                </li>
              </ul>
            </div>

            <div className="hero-art">
              <AtlasSheet />
              <span className="sticker sticker--one">Renders on your machine</span>
              <span className="sticker sticker--two">No watermark</span>
            </div>
          </div>

          <div className="container hero-foot" aria-hidden="true">
            <span>Fig. 01 — the route from one line to one upload</span>
            <span>Sheet 01 / four pins / nothing stored</span>
          </div>
        </section>

        <Ticker />

        <section className="section route" id="route" aria-labelledby="route-title">
          <div className="container">
            <SectionHead
              kicker="The route"
              title="Four pins between an idea and a public Short."
              lead="No install, no sign-up on our side, no queue. The only accounts involved are yours: a Gemini key and a YouTube channel."
              coord="Sheet 02 · 21°08′N"
              titleId="route-title"
            />

            <ol className="route-grid">
              {route.map((item) => (
                <Reveal as="li" className="route-step sheet" key={item.step}>
                  <div className="step-top">
                    <span className="step-pin" aria-hidden="true">
                      <span>{item.step}</span>
                    </span>
                    <span className="coord">{item.coord}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                  <span className="note">{item.note}</span>
                </Reveal>
              ))}
            </ol>

            <div className="route-note">
              <p>
                <strong>Good to know:</strong> writing and voicing take under a minute. Drawing
                runs in real time, so a 45-second Short takes about 45 seconds — keep the tab
                visible and let it finish.
              </p>
              <Link href="#ships" className="btn btn--small btn--ghost">
                See what ships
              </Link>
            </div>
          </div>
        </section>

        <section className="section section--tight" id="ships" aria-labelledby="ships-title">
          <div className="container">
            <SectionHead
              kicker="What ships"
              title="One file, ready for the feed."
              lead="The desk makes one thing and makes it properly: a vertical Short with a voice, captions, and the metadata already written."
              coord="Sheet 03 · deliverables"
              titleId="ships-title"
            />

            <div className="ships-grid">
              {ships.map((ship) => (
                <Reveal as="article" className="ship-card sheet" key={ship.ref}>
                  <div className="ship-card__top">
                    <span className="ship-card__ref">{ship.ref}</span>
                    <span className="stamp stamp--sea">In the box</span>
                  </div>
                  <h3>{ship.title}</h3>
                  <p>{ship.body}</p>
                  <div className="tag-row">
                    {ship.tags.map((tag) => (
                      <span className="tag" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal className="ship-with">
              <div>
                <h3>Every Short ships with</h3>
                <span className="mono">One free desk · no render fees</span>
              </div>
              <ul>
                {shipWith.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        <section className="section desk-section" id="desk" aria-labelledby="desk-title">
          <div className="container">
            <SectionHead
              kicker="Sample desk"
              title="Read one before you make one."
              lead="Four topics from four corners, written the way the desk writes them: a napkin-sized idea, a hook that holds, and three beats that earn the end."
              coord="Sheet 04 · field samples"
              titleId="desk-title"
            />
            <SampleDesk />
          </div>
        </section>

        <section className="section" id="pricing" aria-labelledby="pricing-title">
          <div className="container">
            <SectionHead
              kicker="Cost"
              title="Free here. Paid to Google, if at all."
              lead="There is no subscription and no credit system. The desk runs on your key and your channel, so the only bill that exists is the one Google sends you — and their free tier covers a few Shorts a day."
              coord="Sheet 05 · rates"
              titleId="pricing-title"
            />

            <div className="plans">
              {costs.map((plan) => (
                <article
                  className={`plan${plan.featured ? " plan--featured" : ""}`}
                  key={plan.id}
                >
                  <div className="plan__head">
                    <span className="plan__name">
                      {plan.name}
                      {plan.badge ? <span className="tag">{plan.badge}</span> : null}
                    </span>
                    <div className="plan__price">
                      <strong>{plan.price}</strong>
                      <span>{plan.cadence}</span>
                    </div>
                    <p className="plan__blurb">{plan.blurb}</p>
                  </div>
                  <ul>
                    {plan.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                  {plan.href.startsWith("http") ? (
                    <a
                      className={`btn ${plan.featured ? "btn--terra" : "btn--ghost"}`}
                      href={plan.href}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {plan.cta} <span className="arrow">↗</span>
                    </a>
                  ) : (
                    <Link
                      href={plan.href}
                      className={`btn ${plan.featured ? "btn--terra" : "btn--ghost"}`}
                    >
                      {plan.cta} <span className="arrow">→</span>
                    </Link>
                  )}
                </article>
              ))}
            </div>

            <div className="plans-note">
              <span>$0 for the desk</span>
              <span>No card to start</span>
              <span>Your key, your quota</span>
              <span>Your channel stays yours</span>
            </div>
          </div>
        </section>

        <section className="section section--tight" id="questions" aria-labelledby="faq-title">
          <div className="container faq-wrap">
            <div className="faq-intro">
              <p className="kicker">
                <span className="dot" />
                Questions
              </p>
              <h2 id="faq-title">Everything before the first render.</h2>
              <p>
                Still unsure? Send one line about your channel and a person will answer, not a
                ticket queue.
              </p>
              <a className="btn btn--small" href={`mailto:${site.email}`}>
                Write to the desk <span className="arrow">→</span>
              </a>
            </div>

            <div className="faq-list">
              {faqs.map((item) => (
                <details className="faq-item" key={item.q}>
                  <summary>
                    {item.q}
                    <span className="mark" aria-hidden="true" />
                  </summary>
                  <p className="answer">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="finale">
          <div className="container">
            <div className="finale-sheet">
              <Compass className="finale-sheet__compass" />
              <p className="kicker">
                <span className="dot" />
                The map is open
              </p>
              <h2>Start with one line.</h2>
              <p>
                Paste a Gemini key, connect the channel, give it a topic. The Short is written,
                voiced, and drawn in your browser, then uploaded as a public video you can edit or
                delete whenever you like.
              </p>
              <Link href="/studio" className="btn btn--terra">
                Open the episode desk <span className="arrow">→</span>
              </Link>
              <p className="fine">Free · No card · Your key stays in the tab</p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
