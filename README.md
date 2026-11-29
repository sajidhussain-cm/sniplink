# SnipLink

Short links, QR codes and honest click analytics — a Bitly-style link
shortener with its own name, design and copy throughout.

## Run it

```bash
npm install
npm run build
npm start          # production server
# or: npm run dev  # development
```

Open http://localhost:3000 — paste a long URL, get a short link and a QR
code. The dashboard at `/dashboard` lists every link with its click
count; the owner panel lives at `/admin`.

## How it works

- **Shortening** — `POST /api/links` mints a 6–7 character code
  (collision-checked, unambiguous alphabet) or takes a validated custom
  alias. Optional title and expiry.
- **Redirects** — `GET /<code>` answers 302 to the destination and
  records the click (time, referrer, user agent, country when the host
  passes it along). Disabled, expired and unknown codes land on a clean
  notice page (`/link-unavailable`).
- **QR codes** — generated in the visitor's browser for every short
  link, downloadable as PNG.
- **Data** — with no configuration, links/clicks/settings live in
  `data/db.json`. Set the Supabase variables (see `.env.example` and
  `supabase/schema.sql`) and the same code uses Postgres instead.

## Admin panel

`/admin` is guarded by a single password: the `ADMIN_PASSWORD`
environment variable, or the documented local-development default
`sniplink-admin` until that is set (the panel shows a warning banner
while the default is in use). From the panel the owner controls site
name/tagline, homepage and Premium copy, the pricing tiers, and every
link (search, disable, delete), plus global stats.

## Tests

```bash
npm run build && npm run test:engine
```

Boots the production server against a throwaway data file and checks
the engine end to end — 25 assertions (see BUILD-REPORT.md).
