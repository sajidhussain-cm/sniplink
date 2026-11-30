import { getSettings } from "../../../lib/settings";
import Reveal from "../../../components/Reveal";

export async function generateMetadata() {
  const settings = await getSettings();
  return { title: `Premium — ${settings.siteName}` };
}

export default async function PremiumPage() {
  const settings = await getSettings();
  const { pricing } = settings;
  return (
    <section className="section">
      <div className="wrap">
        <p className="section-eyebrow">Premium</p>
        <h1 className="page-title">{settings.premiumHeadline}</h1>
        <p className="page-sub">{settings.premiumIntro}</p>

        <div className="tier-grid">
          {pricing.tiers.map((tier, i) => (
            <Reveal key={tier.id} delay={i * 80}>
            <article className={`tier-card${tier.featured ? " tier-featured" : ""}`}>
              {tier.featured ? <span className="tier-badge">Most popular</span> : null}
              <h3>{tier.name}</h3>
              <p className="tier-price">
                {pricing.currencySymbol} {tier.monthly.toLocaleString()}
                <small> / month</small>
              </p>
              <p className="tier-blurb">{tier.blurb}</p>
              <ul className="tier-features">
                {tier.features.map((f) => (
                  <li key={f}>
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
              <a href="/#top" className={`btn ${tier.featured ? "btn-primary" : "btn-ghost"}`}>
                {tier.cta}
              </a>
            </article>
            </Reveal>
          ))}
        </div>

        <div className="premium-notes">
          <div>
            <h3>Advanced analytics</h3>
            <p>Clicks by day, the sites that sent people to you, and the countries they clicked from — per link, not just totals.</p>
          </div>
          <div>
            <h3>Branded links</h3>
            <p>Put short links on a domain you own, so every share carries your name instead of ours.</p>
          </div>
          <div>
            <h3>Bulk shortening</h3>
            <p>Bring a spreadsheet of long URLs, leave with a spreadsheet of short links and QR codes.</p>
          </div>
        </div>

        <p className="premium-fine">
          Prices are in {pricing.currency}. Premium checkout opens soon — the free
          tools work today, and Premium features are marked wherever they appear.
        </p>
      </div>
    </section>
  );
}
