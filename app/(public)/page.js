import Link from "next/link";
import ShortenerBox from "../../components/ShortenerBox";
import RecentLinks from "../../components/RecentLinks";
import Reveal from "../../components/Reveal";
import { getSettings } from "../../lib/settings";
import { globalStats } from "../../lib/store";

export const revalidate = 60;

const FEATURES = [
  {
    title: "Short links, instantly",
    text: "Paste any long URL and get a tidy short link back in one click — no account, no fuss, no waiting room.",
    icon: (
      <path d="M10.5 13.5l3-3M8.2 11.2l-2 2a4.24 4.24 0 0 0 6 6l2-2M15.8 12.8l2-2a4.24 4.24 0 0 0-6-6l-2 2" />
    ),
  },
  {
    title: "A QR code for every link",
    text: "Each short link comes with a ready-to-print QR code. Posters, menus, packaging, business cards — point and go.",
    icon: (
      <>
        <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
        <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
        <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
        <path d="M13.5 13.5h3v3h-3zM17 17h3v3h-3z" />
      </>
    ),
  },
  {
    title: "Clicks you can count",
    text: "Every redirect is tallied. Open the dashboard and see how many people actually followed your link.",
    icon: <path d="M4 20V10M10 20V4M16 20v-8M21 20H3" />,
  },
  {
    title: "Custom back-halves",
    text: "Swap the random code for words people remember — your campaign, your product, your name.",
    icon: <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />,
  },
  {
    title: "Switch links off",
    text: "Campaign over? Disable a link from the dashboard and it stops redirecting immediately, with a polite notice page.",
    icon: <path d="M18.36 6.64a9 9 0 1 1-12.72 0M12 2v10" />,
  },
  {
    title: "Links that expire",
    text: "Give a link a lifetime — a day, a week, a month — for time-limited offers and one-off shares.",
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
  },
];

const STEPS = [
  {
    num: "01",
    title: "Paste the long URL",
    text: "Drop in the address exactly as you found it — parameters, tracking codes and all. Nothing to clean up first.",
    icon: (
      <>
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <path d="M9 4.5V3h6v1.5M9 12h6M9 16h4" />
      </>
    ),
  },
  {
    num: "02",
    title: "Snip it",
    text: "One click makes a short link and a QR code. Swap the random code for a custom back-half if words suit it better.",
    icon: (
      <>
        <circle cx="6" cy="6" r="2.6" />
        <circle cx="6" cy="18" r="2.6" />
        <path d="M8.2 7.8L20 19M8.2 16.2L20 5" />
      </>
    ),
  },
  {
    num: "03",
    title: "Share it anywhere",
    text: "Post it, print it, text it. Every click is counted, and the dashboard shows the tally whenever you check in.",
    icon: (
      <>
        <circle cx="6" cy="12" r="2.6" />
        <circle cx="17.5" cy="5.5" r="2.6" />
        <circle cx="17.5" cy="18.5" r="2.6" />
        <path d="M8.4 10.8l6.8-4M8.4 13.2l6.8 4" />
      </>
    ),
  },
];

export default async function HomePage() {
  const [settings, stats] = await Promise.all([
    getSettings(),
    globalStats().catch(() => ({ totalLinks: 0, totalClicks: 0 })),
  ]);
  const pro = settings.pricing.tiers.find((t) => t.featured) || settings.pricing.tiers[1];

  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <p className="hero-eyebrow">{settings.siteName} — link shortening & QR codes</p>
          <h1>
            {settings.heroHeadline} <em>{settings.heroAccent}</em>
          </h1>
          <p className="hero-sub">{settings.heroSubtext}</p>
          <ShortenerBox />
          <div className="hero-stats">
            <span><strong>{stats.totalLinks}</strong> links snipped</span>
            <span className="dot" aria-hidden="true">·</span>
            <span><strong>{stats.totalClicks}</strong> clicks counted</span>
            <span className="dot" aria-hidden="true">·</span>
            <span>Free to start</span>
          </div>
          <RecentLinks compact />
        </div>
      </section>

      <section className="section" id="how">
        <div className="wrap">
          <p className="section-eyebrow">How it works</p>
          <h2 className="section-title">Three steps, ten seconds</h2>
          <div className="steps-grid">
            {STEPS.map((s, i) => (
              <Reveal key={s.num} delay={i * 80}>
                <article className="step-card">
                  <div className="step-top">
                    <span className="step-num" aria-hidden="true">{s.num}</span>
                    <span className="step-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        {s.icon}
                      </svg>
                    </span>
                  </div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-band" id="features">
        <div className="wrap">
          <p className="section-eyebrow">What you get</p>
          <h2 className="section-title">Everything a link needs, nothing it doesn&apos;t</h2>
          <div className="feature-grid">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 70}>
                <article className="feature-card">
                  <span className="feature-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      {f.icon}
                    </svg>
                  </span>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="qr">
        <div className="wrap band-in">
          <div>
            <p className="section-eyebrow">Print meets phone</p>
            <h2 className="section-title">Every link earns a QR code</h2>
            <p className="band-text">
              Short links are for screens; QR codes are for the real world. {settings.siteName}{" "}
              makes both from the same paste — download the code as a PNG and put it
              on anything that stands still.
            </p>
            <Link href="/" className="btn btn-primary">Make a link + QR</Link>
          </div>
          <div className="band-points">
            <Reveal delay={0}><div className="band-point"><strong>Print-ready PNG</strong><span>High-resolution, deep-violet on white — scans cleanly at small sizes.</span></div></Reveal>
            <Reveal delay={80}><div className="band-point"><strong>Same link, both worlds</strong><span>The QR code points at your short link, so its clicks are counted too.</span></div></Reveal>
            <Reveal delay={160}><div className="band-point"><strong>Change your mind later</strong><span>Disable the link and the printed code stops working with it — no reprints needed for a takedown.</span></div></Reveal>
          </div>
        </div>
      </section>

      <section className="premium-band">
        <div className="wrap premium-in">
          <div>
            <h2>{settings.premiumHeadline}</h2>
            <p>{settings.premiumText}</p>
          </div>
          <div className="premium-cta">
            {pro ? (
              <span className="premium-price">
                {settings.pricing.currencySymbol} {pro.monthly.toLocaleString()}
                <small>/month</small>
              </span>
            ) : null}
            <Link href="/premium" className="btn btn-light">See Premium plans</Link>
          </div>
        </div>
      </section>
    </>
  );
}
