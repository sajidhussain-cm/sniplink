import Link from "next/link";
import { globalStats, listLinks } from "../../lib/store";
import { getSettings } from "../../lib/settings";

export const dynamic = "force-dynamic";

function lastDays(byDay, n = 14) {
  const map = new Map(byDay.map((d) => [d.day, d.count]));
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    out.push({
      key,
      label: d.toLocaleDateString(undefined, { weekday: "narrow" }),
      full: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      count: map.get(key) || 0,
    });
  }
  return out;
}

export default async function AdminOverview() {
  const settings = await getSettings();
  const stats = await globalStats();
  const links = await listLinks();
  const days = lastDays(stats.summary.byDay);
  const max = Math.max(1, ...days.map((d) => d.count));
  const topLinks = [...links].sort((a, b) => b.clicks - a.clicks).slice(0, 5);
  const recent = links.slice(0, 5);

  return (
    <>
      <p className="admin-micro">{settings.siteName} control room</p>
      <h1 className="admin-h1">Overview</h1>
      <p className="admin-sub">Everything happening across your short links.</p>

      <div className="admin-stats">
        <div className="admin-stat"><strong>{stats.totalLinks}</strong><span>total links</span></div>
        <div className="admin-stat"><strong>{stats.totalClicks}</strong><span>total clicks</span></div>
        <div className="admin-stat"><strong>{stats.activeLinks}</strong><span>links live</span></div>
        <div className="admin-stat">
          <strong>{stats.totalLinks - stats.activeLinks}</strong><span>links switched off</span>
        </div>
      </div>

      <div className="admin-grid">
        <div>
          <div className="admin-panel">
            <h2><span className="admin-micro">Traffic</span>Clicks — last 14 days</h2>
            <div className="bars">
              {days.map((d) => (
                <div className="bar-col" key={d.key} title={`${d.full}: ${d.count} clicks`}>
                  <span className="bar-val">{d.count || ""}</span>
                  <div className="bar" style={{ height: `${Math.max(3, (d.count / max) * 84)}px` }} />
                  <span className="bar-lab">{d.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-panel">
            <h2><span className="admin-micro">Leaderboard</span>Top links by clicks</h2>
            {topLinks.length ? (
              <ul className="kv-list">
                {topLinks.map((l) => (
                  <li key={l.code}>
                    <span className="k">/{l.code}{l.title ? ` — ${l.title}` : ""}</span>
                    <span className="v">{l.clicks}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="admin-sub">No links yet.</p>}
          </div>
        </div>

        <div>
          <div className="admin-panel">
            <h2><span className="admin-micro">Sources</span>Top referrers</h2>
            {stats.summary.topReferrers.length ? (
              <ul className="kv-list">
                {stats.summary.topReferrers.map((r) => (
                  <li key={r.name}><span className="k">{r.name}</span><span className="v">{r.count}</span></li>
                ))}
              </ul>
            ) : <p className="admin-sub">No clicks recorded yet.</p>}
          </div>

          <div className="admin-panel">
            <h2><span className="admin-micro">Geography</span>Top countries</h2>
            {stats.summary.topCountries.length ? (
              <ul className="kv-list">
                {stats.summary.topCountries.map((r) => (
                  <li key={r.name}><span className="k">{r.name}</span><span className="v">{r.count}</span></li>
                ))}
              </ul>
            ) : (
              <p className="admin-sub">
                Country data appears when clicks arrive through a host that
                passes it along (Vercel or Cloudflare headers).
              </p>
            )}
          </div>

          <div className="admin-panel">
            <h2><span className="admin-micro">Fresh</span>Newest links</h2>
            {recent.length ? (
              <ul className="kv-list">
                {recent.map((l) => (
                  <li key={l.code}>
                    <span className="k">/{l.code}</span>
                    <span className="v">{new Date(l.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="admin-sub">No links yet.</p>}
            <p style={{ marginBottom: 0 }}>
              <Link href="/admin/links" className="admin-btn">Manage all links</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
