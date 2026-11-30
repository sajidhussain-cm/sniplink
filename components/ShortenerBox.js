"use client";

import { useState } from "react";
import QrImage from "./QrImage";

const RECENT_KEY = "sniplink.recent";

export function saveRecent(entry) {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    const next = [entry, ...raw.filter((r) => r.code !== entry.code)].slice(0, 20);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch { /* private mode etc. — recents are a nicety, not a requirement */ }
}

export function loadRecent() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
  } catch {
    return [];
  }
}

// The big paste-a-link box from the hero. On success it shows the short
// link, a copy button and the QR code, and remembers the link in this
// browser's "recent links".
export default function ShortenerBox() {
  const [url, setUrl] = useState("");
  const [showMore, setShowMore] = useState(false);
  const [alias, setAlias] = useState("");
  const [title, setTitle] = useState("");
  const [expiry, setExpiry] = useState("never");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setResult(null);
    setCopied(false);
    setBusy(true);
    try {
      const payload = { url, alias: alias.trim(), title: title.trim() };
      if (expiry !== "never") {
        const days = Number(expiry);
        payload.expiresAt = new Date(Date.now() + days * 86400000).toISOString();
      }
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      const shortUrl = `${window.location.origin}/${data.link.code}`;
      const entry = { ...data.link, shortUrl };
      setResult(entry);
      saveRecent(entry);
      window.dispatchEvent(new Event("sniplink:recent"));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(result.shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard unavailable — the link is selectable text */ }
  }

  return (
    <div className="shortener-card">
      <form onSubmit={submit} className="shortener-form">
        <label className="shortener-label" htmlFor="long-url">Paste a long URL</label>
        <div className="shortener-row">
          <input
            id="long-url"
            type="url"
            inputMode="url"
            placeholder="https://example.com/a/very/long/address?with=parameters"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-primary btn-lg" disabled={busy}>
            {busy ? "Snipping…" : "Snip it"}
          </button>
        </div>
        <button
          type="button"
          className="more-toggle"
          onClick={() => setShowMore((v) => !v)}
          aria-expanded={showMore}
        >
          {showMore ? "Hide options" : "Custom back-half, title & expiry"}
        </button>
        {showMore ? (
          <div className="shortener-options">
            <label>
              Custom back-half
              <span className="opt-input">
                <span className="opt-prefix">/&nbsp;</span>
                <input
                  type="text"
                  placeholder="my-campaign"
                  value={alias}
                  onChange={(e) => setAlias(e.target.value)}
                  maxLength={30}
                />
              </span>
            </label>
            <label>
              Title (only you see this)
              <input
                type="text"
                placeholder="Spring sale landing page"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
              />
            </label>
            <label>
              Expires
              <select value={expiry} onChange={(e) => setExpiry(e.target.value)}>
                <option value="never">Never</option>
                <option value="1">After 1 day</option>
                <option value="7">After 7 days</option>
                <option value="30">After 30 days</option>
              </select>
            </label>
          </div>
        ) : null}
        {error ? <p className="form-error" role="alert">{error}</p> : null}
      </form>

      {result ? (
        <div className="shortener-result">
          <div className="result-main">
            <span className="result-label">Your short link</span>
            <a className="result-url" href={result.shortUrl} target="_blank" rel="noreferrer">
              {result.shortUrl}
            </a>
            <span className="result-dest">→ {result.url}</span>
            <div className="result-actions">
              <button type="button" className={`btn btn-primary${copied ? " is-copied" : ""}`} onClick={copy}>
                {copied ? "✓ Copied" : "Copy link"}
              </button>
              <a className="btn btn-ghost" href="/dashboard">Track its clicks</a>
            </div>
          </div>
          <QrImage text={result.shortUrl} />
        </div>
      ) : null}
    </div>
  );
}
