// ── Sitemap ────────────────────────────────────────────────────────────────
// Public pages only: homepage, dashboard and Pro. Admin, API and short-code
// redirects are left out on purpose — they are not public content.
// (Before this file existed, /sitemap.xml fell through to the [code]
// short-link route and 302'd to /link-unavailable.)
import { SITE_URL } from '../lib/site';

export const revalidate = 3600;

export default function sitemap() {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/dashboard`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE_URL}/premium`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
  ];
}
