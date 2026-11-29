"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import QrImage from "./QrImage";
import RecentLinks from "./RecentLinks";

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric", month: "short", day: "numeric",
  });
}

export default function DashboardClient({ siteName }) {
  const [links, setLinks] = useState(null);
  const [error, setError] = useState("");
  const [qrFor, setQrFor] = useState(null);
  const [analyticsFor, setAnalyticsFor] = useState(null);
  const [origin, setOrigin] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/links", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load links.");
      setLinks(data.links);
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    setOrigin(window.location.origin);
    load();
  }, [load]);

  const totals = useMemo(() => {
    if (!links) return { links: 0, clicks: 0 };
    return {
      links: links.length,
      clicks: links.reduce((n, l) => n + (l.clicks || 0), 0),
    };
  }, [links]);

  async function toggle(link) {
    const res = await fetch(`/api/links/${link.code}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ disabled: !link.disabled }),
    });
    if (res.ok) {
      const data = await res.json();
      setLinks((prev) => prev.map((l) => (l.code === link.code ? data.link : l)));
    }
  }

  async function remove(link) {
    if (!window.confirm(`Delete /${link.code} permanently? Its click history goes with it.`)) return;
    const res = await fetch(`/api/links/${link.code}`, { method: "DELETE" });
    if (res.ok) setLinks((prev) => prev.filter((l) => l.code !== link.code));
  }

  const shortUrl = (code) => `${origin}/${code}`;

  return (
    <div className="dash">
      <div className="dash-stats">
        <div className="dash-stat"><strong>{totals.links}</strong><span>links created</span></div>
        <div className="dash-stat"><strong>{totals.clicks}</strong><span>total clicks</span></div>
        <div className="dash-stat"><strong>{links ? links.filter((l) => !l.disabled).length : 0}</strong><span>links live</span></div>
      </div>

      <RecentLinks />

      <h2 className="dash-heading">All links on this {siteName} site</h2>
      <p className="dash-note">
        {siteName} has no user accounts yet, so this table shows every link shortened on
        this site. Links you make are also remembered above, in this browser only.
      </p>

      {error ? <p className="form-error" role="alert">{error}</p> : null}
      {!links && !error ? <p className="dash-loading">Loading links…</p> : null}
      {links && links.length === 0 ? (
        <p className="dash-empty">No links yet. <a href="/">Shorten your first one</a>.</p>
      ) : null}

      {links && links.length ? (
        <div className="table-scroll">
          <table className="link-table">
            <thead>
              <tr>
                <th>Short link</th><th>Destination</th><th>Clicks</th>
                <th>Created</th><th>Status</th><th aria-label="actions" />
              </tr>
            </thead>
            <tbody>
              {links.map((l) => (
                <tr key={l.code} className={l.disabled ? "row-off" : ""}>
                  <td>
                    <a href={shortUrl(l.code)} target="_blank" rel="noreferrer" className="cell-short">
                      {shortUrl(l.code).replace(/^https?:\/\//, "")}
                    </a>
                    {l.title ? <span className="cell-title">{l.title}</span> : null}
                  </td>
                  <td className="cell-dest">{l.url}</td>
                  <td className="cell-clicks">{l.clicks}</td>
                  <td>{fmtDate(l.createdAt)}</td>
                  <td>
                    <span className={l.disabled ? "pill pill-off" : "pill pill-live"}>
                      {l.disabled ? "Off" : "Live"}
                    </span>
                    {l.expiresAt ? <span className="cell-exp">expires {fmtDate(l.expiresAt)}</span> : null}
                  </td>
                  <td className="cell-actions">
                    <button type="button" onClick={() => setQrFor(l)}>QR</button>
                    <button type="button" onClick={() => setAnalyticsFor(analyticsFor?.code === l.code ? null : l)}>
                      Analytics
                    </button>
                    <button type="button" onClick={() => toggle(l)}>
                      {l.disabled ? "Enable" : "Disable"}
                    </button>
                    <button type="button" className="danger" onClick={() => remove(l)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {analyticsFor ? (
        <div className="analytics-lock">
          <div className="analytics-lock-head">
            <h3>Analytics for /{analyticsFor.code}</h3>
            <button type="button" className="more-toggle" onClick={() => setAnalyticsFor(null)}>Close</button>
          </div>
          <p className="analytics-free">
            So far: <strong>{analyticsFor.clicks} clicks</strong> since {fmtDate(analyticsFor.createdAt)}.
          </p>
          <div className="lock-panel">
            <span className="lock-badge">Premium</span>
            <p>
              Clicks by day, top referrers and countries for this link live in
              {" "}{siteName} Premium. The free dashboard keeps the essentials —
              totals, status and QR codes — in front of you.
            </p>
            <a href="/premium" className="btn btn-primary">See Premium plans</a>
          </div>
        </div>
      ) : null}

      {qrFor ? (
        <div className="modal-backdrop" onClick={() => setQrFor(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>QR code</h3>
            <p className="modal-url">{shortUrl(qrFor.code)}</p>
            <QrImage text={shortUrl(qrFor.code)} size={200} />
            <button type="button" className="btn btn-ghost" onClick={() => setQrFor(null)}>Close</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
