// ── SnipLink engine tests ──────────────────────────────────────────────────
// Boots the production server (run `npm run build` first) against a
// throwaway data file and exercises the shortening engine end to end:
//   create → redirect target → click counted → custom alias → duplicate
//   alias rejected → disable blocks the redirect → stats → delete →
//   admin sign-in gate.
// Run: npm run build && npm run test:engine
import { spawn } from "child_process";
import { rm } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 3217;
const BASE = `http://127.0.0.1:${PORT}`;
const DB = "/tmp/sniplink-test-db.json";

let passed = 0;
let failed = 0;
function check(name, cond, extra = "") {
  if (cond) { passed++; console.log(`  ok  ${name}`); }
  else { failed++; console.log(`FAIL  ${name} ${extra}`); }
}

async function waitForServer(proc) {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`${BASE}/`, { redirect: "manual" });
      if (r.status < 500) return true;
    } catch { /* not up yet */ }
    if (proc.exitCode !== null) return false;
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

const server = spawn(
  process.execPath,
  [path.join(root, "node_modules/next/dist/bin/next"), "start", "-p", String(PORT)],
  { cwd: root, env: { ...process.env, SNIPLINK_DB_FILE: DB }, stdio: "pipe" }
);
let serverLog = "";
server.stdout.on("data", (d) => (serverLog += d));
server.stderr.on("data", (d) => (serverLog += d));

try {
  await rm(DB, { force: true });
  check("server starts", await waitForServer(server), serverLog.slice(-400));

  const json = async (res) => { try { return await res.json(); } catch { return {}; } };
  const post = (p, body, headers = {}) =>
    fetch(`${BASE}${p}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      redirect: "manual",
    });

  // 1 — create a random-code link
  const dest = "https://example.com/some/very/long/page?with=parameters";
  const createRes = await post("/api/links", { url: dest, title: "Test link" });
  const created = await json(createRes);
  check("create returns 201", createRes.status === 201, `got ${createRes.status}`);
  const code = created.link?.code;
  check("code is 6 chars", typeof code === "string" && code.length === 6, JSON.stringify(created));

  // 2 — redirect goes to the exact destination
  const redir = await fetch(`${BASE}/${code}`, {
    redirect: "manual",
    headers: { referer: "https://news.example.org/story", "user-agent": "test-agent" },
  });
  check("redirect is 302", redir.status === 302, `got ${redir.status}`);
  check("redirect target is exact", redir.headers.get("location") === dest,
    redir.headers.get("location"));

  // 3 — the click was counted
  const list1 = await json(await fetch(`${BASE}/api/links`));
  const mine = list1.links.find((l) => l.code === code);
  check("click counted once", mine?.clicks === 1, JSON.stringify(mine));

  // 4 — custom alias works
  const aliasRes = await post("/api/links", { url: "https://example.org/landing", alias: "my-campaign" });
  check("alias create 201", aliasRes.status === 201, `got ${aliasRes.status}`);
  const aliasRedir = await fetch(`${BASE}/my-campaign`, { redirect: "manual" });
  check("alias redirects", aliasRedir.status === 302 &&
    aliasRedir.headers.get("location") === "https://example.org/landing",
    aliasRedir.headers.get("location"));

  // 5 — duplicate alias rejected
  const dupRes = await post("/api/links", { url: "https://example.org/other", alias: "my-campaign" });
  check("duplicate alias 409", dupRes.status === 409, `got ${dupRes.status}`);

  // 6 — reserved + invalid input rejected
  const reservedRes = await post("/api/links", { url: "https://example.org/", alias: "admin" });
  check("reserved alias 400", reservedRes.status === 400, `got ${reservedRes.status}`);
  const badRes = await post("/api/links", { url: "not a url" });
  check("invalid URL 400", badRes.status === 400, `got ${badRes.status}`);
  const ftpRes = await post("/api/links", { url: "ftp://example.com/file" });
  check("non-http URL 400", ftpRes.status === 400, `got ${ftpRes.status}`);

  // 7 — stats endpoint reflects clicks + referrer
  const stats = await json(await fetch(`${BASE}/api/links/${code}`));
  check("stats total ≥ 1", stats.total >= 1, JSON.stringify(stats));
  check("stats referrer hostname", stats.topReferrers?.some((r) => r.name === "news.example.org"),
    JSON.stringify(stats.topReferrers));

  // 8 — disabling blocks the redirect with the notice page
  const patchRes = await fetch(`${BASE}/api/links/${code}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ disabled: true }),
  });
  check("disable patch ok", patchRes.status === 200, `got ${patchRes.status}`);
  const blocked = await fetch(`${BASE}/${code}`, { redirect: "manual" });
  const blockedTo = blocked.headers.get("location") || "";
  check("disabled link → notice", blocked.status === 302 && blockedTo.includes("reason=disabled"), blockedTo);

  // 9 — unknown code → notice
  const missing = await fetch(`${BASE}/zzzzzz`, { redirect: "manual" });
  const missingTo = missing.headers.get("location") || "";
  check("unknown code → notice", missing.status === 302 && missingTo.includes("reason=missing"), missingTo);

  // 10 — expired link → notice
  const expRes = await post("/api/links", {
    url: "https://example.com/gone",
    alias: "short-lived",
    expiresAt: new Date(Date.now() - 60000).toISOString(),
  });
  check("expired link create 201", expRes.status === 201, `got ${expRes.status}`);
  const expRedir = await fetch(`${BASE}/short-lived`, { redirect: "manual" });
  const expTo = expRedir.headers.get("location") || "";
  check("expired link → notice", expRedir.status === 302 && expTo.includes("reason=expired"), expTo);

  // 11 — admin gate: /admin bounces to login; settings API refuses strangers
  const gate = await fetch(`${BASE}/admin`, { redirect: "manual" });
  const gateTo = gate.headers.get("location") || "";
  check("admin gate redirects", (gate.status === 307 || gate.status === 302) && gateTo.includes("/admin/login"),
    `${gate.status} ${gateTo}`);
  const noAuth = await fetch(`${BASE}/api/admin/settings`);
  check("settings API 401 signed-out", noAuth.status === 401, `got ${noAuth.status}`);

  // 12 — admin sign-in with the documented default password, settings round-trip
  const login = await post("/api/admin/session", { password: "sniplink-admin" });
  const cookie = (login.headers.get("set-cookie") || "").split(";")[0];
  check("admin login ok", login.status === 200 && cookie.includes("sniplink_admin_session"),
    `got ${login.status}`);
  const settingsRes = await fetch(`${BASE}/api/admin/settings`, { headers: { cookie } });
  const settingsData = await json(settingsRes);
  check("settings readable signed-in", settingsRes.status === 200 && settingsData.settings?.siteName === "SnipLink",
    `got ${settingsRes.status}`);

  // 13 — delete removes the link
  const del = await fetch(`${BASE}/api/links/my-campaign`, { method: "DELETE" });
  check("delete ok", del.status === 200, `got ${del.status}`);
  const afterDel = await fetch(`${BASE}/my-campaign`, { redirect: "manual" });
  const afterDelTo = afterDel.headers.get("location") || "";
  check("deleted link → notice", afterDelTo.includes("reason=missing"), afterDelTo);
} finally {
  server.kill("SIGTERM");
  await rm(DB, { force: true });
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
