"use client";

import { useEffect, useState } from "react";
import { loadRecent } from "./ShortenerBox";

// "Your recent links" — kept in this browser only, shown on the homepage
// and the dashboard. Honest by design: it lists what this device made.
export default function RecentLinks({ compact = false }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const read = () => setItems(loadRecent());
    read();
    window.addEventListener("sniplink:recent", read);
    return () => window.removeEventListener("sniplink:recent", read);
  }, []);

  if (!items.length) return null;
  const shown = compact ? items.slice(0, 5) : items;
  return (
    <div className="recent-box">
      <h3>Your recent links on this device</h3>
      <ul className="recent-list">
        {shown.map((r) => (
          <li key={r.code}>
            <a href={r.shortUrl} target="_blank" rel="noreferrer" className="recent-short">
              {r.shortUrl.replace(/^https?:\/\//, "")}
            </a>
            <span className="recent-dest">{r.title ? `${r.title} — ` : ""}{r.url}</span>
            <span className="recent-date">
              {new Date(r.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
