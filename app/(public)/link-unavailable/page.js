import Link from "next/link";
import { getSettings } from "../../../lib/settings";

export const metadata = { title: "Link unavailable" };

const MESSAGES = {
  missing: {
    heading: "That link is not here",
    text: "The short link you followed does not exist. It may have been mistyped, or the person who shared it has removed it.",
  },
  disabled: {
    heading: "This link has been switched off",
    text: "The owner of this short link has disabled it, so it no longer leads anywhere. If you were expecting a page, ask the sender for a fresh link.",
  },
  expired: {
    heading: "This link has expired",
    text: "Short links can be given a lifetime, and this one has run out. Ask the sender for a new link if you still need the page.",
  },
};

export default async function LinkUnavailable({ searchParams }) {
  const settings = await getSettings();
  const reason = MESSAGES[searchParams?.reason] ? searchParams.reason : "missing";
  const msg = MESSAGES[reason];
  return (
    <section className="notice-shell">
      <div className="notice-card">
        <span className="notice-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M10.5 13.5l3-3" />
            <path d="M8.2 11.2l-2 2a4.24 4.24 0 0 0 6 6l2-2" />
            <path d="M15.8 12.8l2-2a4.24 4.24 0 0 0-6-6l-2 2" />
            <path d="M4 4l16 16" stroke="#dc2626" />
          </svg>
        </span>
        <h1>{msg.heading}</h1>
        <p>{msg.text}</p>
        {searchParams?.code ? (
          <p className="notice-code">
            Link code: <code>{String(searchParams.code).slice(0, 40)}</code>
          </p>
        ) : null}
        <Link href="/" className="btn btn-primary">
          Make your own short link with {settings.siteName}
        </Link>
      </div>
    </section>
  );
}
