// ── Short codes & custom aliases ───────────────────────────────────────────

// Unambiguous alphabet (no 0/O, 1/l/I) so codes survive being read aloud
// or typed from a photo of a screen.
const ALPHABET = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

// Codes that would collide with the site's own routes or files.
export const RESERVED_CODES = new Set([
  "admin",
  "api",
  "dashboard",
  "premium",
  "login",
  "logout",
  "link-unavailable",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
  "index",
  "new",
  "qr",
  "stats",
  "help",
  "about",
  "terms",
  "privacy",
]);

export function randomCode(length = 6) {
  let out = "";
  const buf = new Uint32Array(length);
  crypto.getRandomValues(buf);
  for (let i = 0; i < length; i++) out += ALPHABET[buf[i] % ALPHABET.length];
  return out;
}

const ALIAS_RE = /^[A-Za-z0-9_-]{3,30}$/;

export function validateAlias(alias) {
  if (typeof alias !== "string") return "Alias must be text.";
  const a = alias.trim();
  if (!ALIAS_RE.test(a))
    return "Use 3–30 characters: letters, numbers, hyphens and underscores only.";
  if (RESERVED_CODES.has(a.toLowerCase()))
    return "That word is reserved for the site itself — pick another.";
  return null; // valid
}

export function validateDestination(raw) {
  if (typeof raw !== "string" || !raw.trim()) return "Paste a destination URL first.";
  let u;
  try {
    u = new URL(raw.trim());
  } catch {
    return "That does not look like a valid URL.";
  }
  if (u.protocol !== "http:" && u.protocol !== "https:")
    return "Only http:// and https:// links can be shortened.";
  if (!u.hostname || !u.hostname.includes("."))
    return "The URL needs a real domain, like example.com/page.";
  return null;
}
