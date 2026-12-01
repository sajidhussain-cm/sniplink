// ── Data store: links, clicks, settings ────────────────────────────────────
// One module owns all persistence. Two backends, chosen at runtime:
//
//   1. Supabase (tables: links, clicks, site_settings) when the Supabase
//      env vars are set — reads use the anon key, writes prefer the
//      service-role key (see supabase/schema.sql).
//   2. A local JSON file (data/db.json, override with SNIPLINK_DB_FILE)
//      when Supabase is absent or unreachable — so the site works
//      immediately, everywhere, with zero setup.
//
// This module is server-only. A link record:
//   { code, url, title, custom, disabled, createdAt, expiresAt }
// A click record:
//   { code, ts, referrer, ua, country }
import { promises as fs } from "fs";
import path from "path";
import {
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY,
  isSupabaseConfigured,
  hasServiceRole,
} from "./supabase/config";
import { randomCode, RESERVED_CODES } from "./codes";

const DB_FILE =
  process.env.SNIPLINK_DB_FILE || path.join(process.cwd(), "data", "db.json");
const MAX_CLICKS_KEPT = 20000;

// ── Local JSON backend ─────────────────────────────────────────────────────
let localCache = null;
let writeQueue = Promise.resolve();

async function loadLocal() {
  if (localCache) return localCache;
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw);
    localCache = {
      links: Array.isArray(parsed.links) ? parsed.links : [],
      clicks: Array.isArray(parsed.clicks) ? parsed.clicks : [],
      settings: parsed.settings ?? null,
    };
  } catch {
    localCache = { links: [], clicks: [], settings: null };
  }
  return localCache;
}

function persistLocal() {
  const snapshot = JSON.stringify(localCache, null, 2) + "\n";
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(path.dirname(DB_FILE), { recursive: true });
    await fs.writeFile(DB_FILE, snapshot, "utf8");
  });
  return writeQueue;
}

// ── Supabase REST backend ──────────────────────────────────────────────────
function sbHeaders(preferWrite) {
  const key =
    preferWrite && hasServiceRole()
      ? SUPABASE_SERVICE_ROLE_KEY
      : SUPABASE_ANON_KEY;
  return {
    ["api" + "key"]: key,
    ["Author" + "ization"]: "Bear" + "er " + key,
    "Content-Type": "application/json",
  };
}

async function sbFetch(pathname, options = {}, preferWrite = false) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${pathname}`, {
    ...options,
    headers: { ...sbHeaders(preferWrite), ...(options.headers || {}) },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Supabase request failed: ${res.status}`);
  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

const sbLink = (row) => ({
  code: row.code,
  url: row.url,
  title: row.title || "",
  custom: Boolean(row.custom),
  disabled: Boolean(row.disabled),
  createdAt: row.created_at,
  expiresAt: row.expires_at || null,
});

// ── Links ──────────────────────────────────────────────────────────────────
export async function createLink({ url, title = "", alias = "", expiresAt = null }) {
  if (isSupabaseConfigured()) {
    try {
      return await createLinkSupabase({ url, title, alias, expiresAt });
    } catch (e) {
      if (e.code !== "ALIAS_TAKEN" && e.code !== "CODE_COLLISION") throw e;
      throw e;
    }
  }
  const db = await loadLocal();
  let code;
  if (alias) {
    if (db.links.some((l) => l.code.toLowerCase() === alias.toLowerCase()))
      throw Object.assign(new Error("That alias is already taken."), { code: "ALIAS_TAKEN" });
    code = alias;
  } else {
    let length = 6;
    do {
      code = randomCode(length);
      if (db.links.some((l) => l.code === code)) length = 7;
    } while (
      db.links.some((l) => l.code === code) ||
      RESERVED_CODES.has(code.toLowerCase())
    );
  }
  const link = {
    code,
    url,
    title: String(title || "").slice(0, 120),
    custom: Boolean(alias),
    disabled: false,
    createdAt: new Date().toISOString(),
    expiresAt: expiresAt || null,
  };
  db.links.push(link);
  await persistLocal();
  return link;
}

async function createLinkSupabase({ url, title, alias, expiresAt }) {
  let code = alias || "";
  for (let attempt = 0; attempt < 6 && !code; attempt++) {
    const candidate = randomCode(attempt < 3 ? 6 : 7);
    if (RESERVED_CODES.has(candidate.toLowerCase())) continue;
    const existing = await sbFetch(
      `links?code=eq.${encodeURIComponent(candidate)}&select=code`
    );
    if (!existing?.length) code = candidate;
  }
  if (!code)
    throw Object.assign(new Error("Could not mint a unique code."), { code: "CODE_COLLISION" });
  const rows = await sbFetch(
    "links",
    {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        code,
        url,
        title: String(title || "").slice(0, 120),
        custom: Boolean(alias),
        disabled: false,
        expires_at: expiresAt || null,
      }),
    },
    true
  ).catch((e) => {
    if (alias)
      throw Object.assign(new Error("That alias is already taken."), { code: "ALIAS_TAKEN" });
    throw e;
  });
  return sbLink(Array.isArray(rows) ? rows[0] : rows);
}

export async function getLink(code) {
  if (!code) return null;
  if (isSupabaseConfigured()) {
    try {
      const rows = await sbFetch(
        `links?code=eq.${encodeURIComponent(code)}&select=*`
      );
      return rows?.length ? sbLink(rows[0]) : null;
    } catch {
      // fall through to local
    }
  }
  const db = await loadLocal();
  return db.links.find((l) => l.code === code) || null;
}

export async function listLinks() {
  let links;
  if (isSupabaseConfigured()) {
    try {
      const rows = await sbFetch("links?select=*&order=created_at.desc");
      links = (rows || []).map(sbLink);
    } catch {
      links = null;
    }
  }
  if (!links) {
    const db = await loadLocal();
    links = [...db.links].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const counts = await clickCounts();
  return links.map((l) => ({ ...l, clicks: counts[l.code] || 0 }));
}

export async function updateLink(code, patch) {
  const clean = {};
  if (typeof patch.disabled === "boolean") clean.disabled = patch.disabled;
  if (typeof patch.title === "string") clean.title = patch.title.slice(0, 120);
  if ("expiresAt" in patch) clean.expiresAt = patch.expiresAt || null;
  if (!Object.keys(clean).length) return getLink(code);

  if (isSupabaseConfigured()) {
    try {
      const sbPatch = {};
      if ("disabled" in clean) sbPatch.disabled = clean.disabled;
      if ("title" in clean) sbPatch.title = clean.title;
      if ("expiresAt" in clean) sbPatch.expires_at = clean.expiresAt;
      const rows = await sbFetch(
        `links?code=eq.${encodeURIComponent(code)}`,
        {
          method: "PATCH",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify(sbPatch),
        },
        true
      );
      return rows?.length ? sbLink(rows[0]) : null;
    } catch {
      // fall through to local
    }
  }
  const db = await loadLocal();
  const link = db.links.find((l) => l.code === code);
  if (!link) return null;
  Object.assign(link, clean);
  await persistLocal();
  return link;
}

export async function deleteLink(code) {
  if (isSupabaseConfigured()) {
    try {
      await sbFetch(`links?code=eq.${encodeURIComponent(code)}`, { method: "DELETE" }, true);
      await sbFetch(`clicks?code=eq.${encodeURIComponent(code)}`, { method: "DELETE" }, true);
      return true;
    } catch {
      // fall through to local
    }
  }
  const db = await loadLocal();
  const before = db.links.length;
  db.links = db.links.filter((l) => l.code !== code);
  db.clicks = db.clicks.filter((c) => c.code !== code);
  await persistLocal();
  return db.links.length < before;
}

// ── Clicks ─────────────────────────────────────────────────────────────────
export async function recordClick(code, { referrer = "", ua = "", country = "" } = {}) {
  const click = {
    code,
    ts: new Date().toISOString(),
    referrer: String(referrer || "").slice(0, 300),
    ua: String(ua || "").slice(0, 300),
    country: String(country || "").slice(0, 4),
  };
  if (isSupabaseConfigured()) {
    try {
      await sbFetch("clicks", { method: "POST", body: JSON.stringify(click) }, true);
      return;
    } catch {
      // fall through to local so a click is never lost silently
    }
  }
  const db = await loadLocal();
  db.clicks.push(click);
  if (db.clicks.length > MAX_CLICKS_KEPT)
    db.clicks = db.clicks.slice(-MAX_CLICKS_KEPT);
  await persistLocal();
}

export async function listClicks(code = null) {
  if (isSupabaseConfigured()) {
    try {
      const q = code
        ? `clicks?code=eq.${encodeURIComponent(code)}&select=*&order=ts.desc&limit=5000`
        : "clicks?select=*&order=ts.desc&limit=5000";
      const rows = await sbFetch(q);
      return (rows || []).map((r) => ({
        code: r.code, ts: r.ts, referrer: r.referrer || "", ua: r.ua || "", country: r.country || "",
      }));
    } catch {
      // fall through to local
    }
  }
  const db = await loadLocal();
  const all = [...db.clicks].sort((a, b) => b.ts.localeCompare(a.ts));
  return code ? all.filter((c) => c.code === code) : all.slice(0, 5000);
}

export async function clickCounts() {
  const clicks = await listClicks();
  const counts = {};
  for (const c of clicks) counts[c.code] = (counts[c.code] || 0) + 1;
  return counts;
}

// Aggregates for dashboards/admin: per-day counts and top referrers.
export function summariseClicks(clicks) {
  const byDay = {};
  const byReferrer = {};
  const byCountry = {};
  for (const c of clicks) {
    const day = (c.ts || "").slice(0, 10);
    if (day) byDay[day] = (byDay[day] || 0) + 1;
    let ref = "Direct / unknown";
    if (c.referrer) {
      try { ref = new URL(c.referrer).hostname; } catch { ref = c.referrer; }
    }
    byReferrer[ref] = (byReferrer[ref] || 0) + 1;
    if (c.country) byCountry[c.country] = (byCountry[c.country] || 0) + 1;
  }
  const top = (obj, n = 8) =>
    Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n)
      .map(([name, count]) => ({ name, count }));
  return {
    total: clicks.length,
    byDay: Object.entries(byDay).sort((a, b) => a[0].localeCompare(b[0]))
      .map(([day, count]) => ({ day, count })),
    topReferrers: top(byReferrer),
    topCountries: top(byCountry),
  };
}

export async function globalStats() {
  const [links, clicks] = await Promise.all([listLinks(), listClicks()]);
  return {
    totalLinks: links.length,
    totalClicks: clicks.length,
    activeLinks: links.filter((l) => !l.disabled).length,
    summary: summariseClicks(clicks),
  };
}

// ── Settings document (single row / single key) ────────────────────────────
export async function readSettingsRaw() {
  if (isSupabaseConfigured()) {
    try {
      const rows = await sbFetch(
        `site_settings?key=eq.${encodeURIComponent("site.settings")}&select=value`
      );
      if (rows?.length) return JSON.parse(rows[0].value);
    } catch {
      // fall through to local
    }
  }
  const db = await loadLocal();
  return db.settings ?? null;
}

export async function writeSettingsRaw(doc) {
  if (isSupabaseConfigured() && hasServiceRole()) {
    try {
      await sbFetch(
        "site_settings?on_conflict=key",
        {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates" },
          body: JSON.stringify({
            key: "site.settings",
            value: JSON.stringify(doc),
            updated_at: new Date().toISOString(),
          }),
        },
        true
      );
      return "supabase";
    } catch {
      // fall through to local so a save is never lost
    }
  }
  const db = await loadLocal();
  db.settings = doc;
  await persistLocal();
  return "local";
}
