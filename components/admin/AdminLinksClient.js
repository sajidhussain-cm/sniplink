"use client";

import { useMemo, useState } from "react";

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric", month: "short", day: "numeric",
  });
}

export default function AdminLinksClient({ initialLinks }) {
  const [links, setLinks] = useState(initialLinks);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState("");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return links;
    return links.filter(
      (l) =>
        l.code.toLowerCase().includes(q) ||
        l.url.toLowerCase().includes(q) ||
        (l.title || "").toLowerCase().includes(q)
    );
  }, [links, query]);

  async function toggle(link) {
    setBusy(link.code);
    const res = await fetch(`/api/links/${link.code}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ disabled: !link.disabled }),
    });
    setBusy("");
    if (res.ok) {
      const data = await res.json();
      setLinks((prev) => prev.map((l) => (l.code === link.code ? data.link : l)));
    }
  }

  async function remove(link) {
    if (!window.confirm(`Delete /${link.code} and its click history?`)) return;
    setBusy(link.code);
    const res = await fetch(`/api/links/${link.code}`, { method: "DELETE" });
    setBusy("");
    if (res.ok) setLinks((prev) => prev.filter((l) => l.code !== link.code));
  }

  return (
    <>
      <div className="admin-toolbar">
        <input
          className="admin-search"
          type="search"
          placeholder="Search code, destination or title…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span className="admin-micro">{shown.length} of {links.length} links</span>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Code</th><th>Destination</th><th>Clicks</th>
              <th>Created</th><th>Status</th><th aria-label="actions" />
            </tr>
          </thead>
          <tbody>
            {shown.map((l) => (
              <tr key={l.code} className={l.disabled ? "off" : ""}>
                <td>
                  <span className="short">/{l.code}</span>
                  {l.custom ? <span className="tag tag-custom">custom</span> : null}
                  {l.title ? <div style={{ color: "var(--a-soft)", fontSize: ".82rem" }}>{l.title}</div> : null}
                </td>
                <td className="dest">{l.url}</td>
                <td><strong>{l.clicks}</strong></td>
                <td>{fmtDate(l.createdAt)}</td>
                <td>
                  <span className={`tag ${l.disabled ? "tag-off" : "tag-live"}`}>
                    {l.disabled ? "Off" : "Live"}
                  </span>
                  {l.expiresAt ? <div style={{ fontSize: ".78rem", marginTop: 3 }}>expires {fmtDate(l.expiresAt)}</div> : null}
                </td>
                <td className="acts">
                  <button type="button" className="admin-btn" disabled={busy === l.code} onClick={() => toggle(l)}>
                    {l.disabled ? "Enable" : "Disable"}
                  </button>
                  <button type="button" className="admin-btn danger" disabled={busy === l.code} onClick={() => remove(l)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {shown.length === 0 ? (
              <tr><td colSpan={6} style={{ color: "var(--a-soft)" }}>No links match.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
