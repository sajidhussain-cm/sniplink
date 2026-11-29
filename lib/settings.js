// ── Site settings ──────────────────────────────────────────────────────────
// Everything the owner can change from /admin lives in one settings
// document: brand text, homepage hero copy, Premium copy and the pricing
// tiers. Storage is delegated to lib/store.js (Supabase `site_settings`
// row when configured, otherwise the local data file), with the built-in
// defaults from lib/site.js underneath.
import { cache } from "react";
import { SITE_NAME, SITE_TAGLINE, SITE_DESCRIPTION, PRICING } from "./site";
import { readSettingsRaw, writeSettingsRaw } from "./store";

const clone = (v) => JSON.parse(JSON.stringify(v));

export function defaultSettings() {
  return {
    siteName: SITE_NAME,
    tagline: SITE_TAGLINE,
    description: SITE_DESCRIPTION,
    heroHeadline: "Long links,",
    heroAccent: "snipped down to size",
    heroSubtext:
      "Paste a long URL and get a short link and a QR code in its place — " +
      "then watch the clicks come in. No account needed to start.",
    premiumHeadline: `Do more with ${SITE_NAME} Pro`,
    premiumText:
      "Unlimited links, advanced analytics, bulk shortening and branded links on your own domain.",
    premiumIntro:
      "Shortening a link or two stays free forever. Premium is for people who run campaigns on links — deeper analytics, bulk tools and your own domain.",
    pricing: clone(PRICING),
  };
}

const str = (v, fallback, max = 300) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : fallback;

function cleanTier(raw, fallback) {
  const base = fallback || {
    id: "tier", name: "Tier", monthly: 0, blurb: "", features: [], cta: "Choose",
  };
  const features = Array.isArray(raw?.features)
    ? raw.features.map((f) => String(f).trim()).filter(Boolean).slice(0, 12)
    : base.features;
  return {
    id: str(raw?.id, base.id, 40).toLowerCase().replace(/[^a-z0-9-]/g, "-"),
    name: str(raw?.name, base.name, 60),
    monthly: Math.max(0, Math.round(Number(raw?.monthly) || 0)),
    blurb: str(raw?.blurb, base.blurb, 160),
    featured: Boolean(raw?.featured ?? base.featured),
    features,
    cta: str(raw?.cta, base.cta, 60),
  };
}

export function sanitizeSettings(input) {
  const d = defaultSettings();
  if (!input || typeof input !== "object") return d;
  const out = {
    siteName: str(input.siteName, d.siteName, 60),
    tagline: str(input.tagline, d.tagline, 160),
    description: str(input.description, d.description, 400),
    heroHeadline: str(input.heroHeadline, d.heroHeadline, 120),
    heroAccent: str(input.heroAccent, d.heroAccent, 120),
    heroSubtext: str(input.heroSubtext, d.heroSubtext, 400),
    premiumHeadline: str(input.premiumHeadline, d.premiumHeadline, 120),
    premiumText: str(input.premiumText, d.premiumText, 400),
    premiumIntro: str(input.premiumIntro, d.premiumIntro, 400),
    pricing: clone(d.pricing),
  };
  if (input.pricing && typeof input.pricing === "object") {
    out.pricing.currency = str(input.pricing.currency, d.pricing.currency, 8).toUpperCase();
    out.pricing.currencySymbol = str(input.pricing.currencySymbol, d.pricing.currencySymbol, 8);
    if (Array.isArray(input.pricing.tiers) && input.pricing.tiers.length) {
      out.pricing.tiers = input.pricing.tiers
        .slice(0, 6)
        .map((t, i) => cleanTier(t, d.pricing.tiers[i]));
    }
  }
  return out;
}

async function load(fresh) {
  const raw = await readSettingsRaw().catch(() => null);
  return { settings: sanitizeSettings(raw), source: raw ? "store" : "defaults" };
}

export const getSettings = cache(async () => (await load(false)).settings);
export async function getSettingsFresh() {
  return load(true);
}
export async function saveSettings(input) {
  const settings = sanitizeSettings(input);
  const source = await writeSettingsRaw(settings);
  return { settings, source };
}
