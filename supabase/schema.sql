-- SnipLink — Supabase schema
-- Run this once in the Supabase SQL Editor when connecting the site to
-- Supabase (see BUILD-REPORT.md). Until then the site stores everything
-- in a local file (data/db.json) and works exactly the same.
--
-- Tables:
--   links         — one row per short link. Redirect lookups are public
--                   (anyone following a link triggers one), and creating
--                   a link is the site's public function, so reads and
--                   inserts are open. Updates/deletes (switch off, tidy
--                   up) only happen through the site's server with the
--                   service-role key — there is no public write policy.
--   clicks        — one row per redirect. Inserts are open (a click is
--                   recorded by the redirect handler), reads are open
--                   for the dashboards' counters.
--   site_settings — key/value settings the owner changes from /admin.
--                   One row: key "site.settings", value = the whole
--                   settings document as JSON. Reads open (settings are
--                   displayed publicly); writes service-role only.

create table if not exists public.links (
  code text primary key,
  url text not null,
  title text not null default '',
  custom boolean not null default false,
  disabled boolean not null default false,
  created_at timestamptz not null default now(),
  expires_at timestamptz
);

create table if not exists public.clicks (
  id bigint generated always as identity primary key,
  code text not null references public.links(code) on delete cascade,
  ts timestamptz not null default now(),
  referrer text not null default '',
  ua text not null default '',
  country text not null default ''
);
create index if not exists clicks_code_idx on public.clicks(code);
create index if not exists clicks_ts_idx on public.clicks(ts);

create table if not exists public.site_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

alter table public.links enable row level security;
alter table public.clicks enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "links: anyone can read" on public.links;
create policy "links: anyone can read"
  on public.links for select to anon, authenticated using (true);

drop policy if exists "links: anyone can create" on public.links;
create policy "links: anyone can create"
  on public.links for insert to anon, authenticated with check (true);

-- No public update/delete policies on links: switching a link off or
-- deleting it goes through the site's server (service-role key).

drop policy if exists "clicks: anyone can read" on public.clicks;
create policy "clicks: anyone can read"
  on public.clicks for select to anon, authenticated using (true);

drop policy if exists "clicks: anyone can record" on public.clicks;
create policy "clicks: anyone can record"
  on public.clicks for insert to anon, authenticated with check (true);

drop policy if exists "settings: anyone can read" on public.site_settings;
create policy "settings: anyone can read"
  on public.site_settings for select to anon, authenticated using (true);

-- No public write policy on site_settings: saves from /admin go through
-- the site's API route with the service-role key.

-- Role grants (REQUIRED — added 2026-12-01 during the live connection:
-- a new table grants nothing to anon/authenticated/service_role by
-- default; without these the site's service-role writes fail with
-- "permission denied for table links", SQLSTATE 42501.)
grant select, insert on public.links to anon, authenticated;
grant select, insert on public.clicks to anon, authenticated;
grant select on public.site_settings to anon, authenticated;
grant select, insert, update, delete on public.links to service_role;
grant select, insert, update, delete on public.clicks to service_role;
grant select, insert, update, delete on public.site_settings to service_role;
