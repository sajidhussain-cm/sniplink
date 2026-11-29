"use client";

import { useEffect, useState } from "react";

export default function AdminSettingsClient() {
  const [settings, setSettings] = useState(null);
  const [source, setSource] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          setSettings(d.settings);
          setSource(d.source);
        } else setError(d.error || "Could not load settings.");
      })
      .catch(() => setError("Could not load settings."));
  }, []);

  const set = (key) => (e) =>
    setSettings((s) => ({ ...s, [key]: e.target.value }));
  const setPricing = (key) => (e) =>
    setSettings((s) => ({ ...s, pricing: { ...s.pricing, [key]: e.target.value } }));
  const setTier = (i, key) => (e) => {
    const value =
      key === "monthly" ? Number(e.target.value) || 0 :
      key === "featured" ? e.target.checked :
      key === "features" ? e.target.value.split("\n") :
      e.target.value;
    setSettings((s) => {
      const tiers = s.pricing.tiers.map((t, j) => (j === i ? { ...t, [key]: value } : t));
      return { ...s, pricing: { ...s.pricing, tiers } };
    });
  };

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed.");
      setSettings(data.settings);
      setSource(data.source);
      setMessage(data.source === "supabase" ? "Saved to Supabase." : "Saved.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!settings) return <p className="admin-sub">{error || "Loading settings…"}</p>;

  return (
    <form className="admin-form" onSubmit={save}>
      <div className="admin-panel">
        <h2><span className="admin-micro">Brand</span>Site identity</h2>
        <div className="admin-form">
          <div className="row2">
            <label className="admin-field"><span>Site name</span>
              <input value={settings.siteName} onChange={set("siteName")} /></label>
            <label className="admin-field"><span>Tagline</span>
              <input value={settings.tagline} onChange={set("tagline")} /></label>
          </div>
          <label className="admin-field"><span>Meta description</span>
            <textarea value={settings.description} onChange={set("description")} /></label>
        </div>
      </div>

      <div className="admin-panel">
        <h2><span className="admin-micro">Homepage</span>Hero copy</h2>
        <div className="admin-form">
          <div className="row2">
            <label className="admin-field"><span>Headline</span>
              <input value={settings.heroHeadline} onChange={set("heroHeadline")} /></label>
            <label className="admin-field"><span>Headline accent</span>
              <input value={settings.heroAccent} onChange={set("heroAccent")} /></label>
          </div>
          <label className="admin-field"><span>Subtext</span>
            <textarea value={settings.heroSubtext} onChange={set("heroSubtext")} /></label>
        </div>
      </div>

      <div className="admin-panel">
        <h2><span className="admin-micro">Premium</span>Premium copy & pricing</h2>
        <div className="admin-form">
          <label className="admin-field"><span>Premium headline</span>
            <input value={settings.premiumHeadline} onChange={set("premiumHeadline")} /></label>
          <label className="admin-field"><span>Premium band text</span>
            <textarea value={settings.premiumText} onChange={set("premiumText")} /></label>
          <label className="admin-field"><span>Premium page intro</span>
            <textarea value={settings.premiumIntro} onChange={set("premiumIntro")} /></label>
          <div className="row2">
            <label className="admin-field"><span>Currency code</span>
              <input value={settings.pricing.currency} onChange={setPricing("currency")} /></label>
            <label className="admin-field"><span>Currency symbol</span>
              <input value={settings.pricing.currencySymbol} onChange={setPricing("currencySymbol")} /></label>
          </div>

          {settings.pricing.tiers.map((tier, i) => (
            <div className="tier-edit" key={tier.id}>
              <h3>Tier {i + 1} — {tier.name}</h3>
              <div className="admin-form">
                <div className="row2">
                  <label className="admin-field"><span>Name</span>
                    <input value={tier.name} onChange={setTier(i, "name")} /></label>
                  <label className="admin-field"><span>Monthly price</span>
                    <input type="number" min="0" value={tier.monthly} onChange={setTier(i, "monthly")} /></label>
                </div>
                <div className="row2">
                  <label className="admin-field"><span>Blurb</span>
                    <input value={tier.blurb} onChange={setTier(i, "blurb")} /></label>
                  <label className="admin-field"><span>Button text</span>
                    <input value={tier.cta} onChange={setTier(i, "cta")} /></label>
                </div>
                <label className="admin-field"><span>Features — one per line</span>
                  <textarea
                    value={tier.features.join("\n")}
                    onChange={setTier(i, "features")}
                    style={{ minHeight: 110 }}
                  /></label>
                <label className="admin-check">
                  <input type="checkbox" checked={Boolean(tier.featured)} onChange={setTier(i, "featured")} />
                  Featured tier (highlighted on the pricing page)
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="save-bar">
        <button type="submit" className="admin-btn primary" disabled={busy}>
          {busy ? "Saving…" : "Save settings"}
        </button>
        {message ? <span className="msg ok">{message}</span> : null}
        {error ? <span className="form-error">{error}</span> : null}
        <span className="msg">Storage: {source || "…"}</span>
      </div>
    </form>
  );
}
