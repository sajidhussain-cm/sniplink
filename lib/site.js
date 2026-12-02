// ── Central site configuration ─────────────────────────────────────────────
// Change SITE_NAME here and the whole site (header, titles, footer, premium
// page) follows. Nothing else in the codebase hard-codes the name.
export const SITE_NAME = 'SnipLink';
export const SITE_TAGLINE = 'Short links worth clicking';
export const SITE_DESCRIPTION =
  'Turn long, forgettable URLs into short links and QR codes you can share anywhere — and see exactly how many people clicked.';
export const SITE_DOMAIN_PLACEHOLDER = 'sniplink.example.com';

// Live public URL — used by sitemap.xml and robots.txt. Switch to the
// custom domain here when one is connected (same pattern as MyPDF Tools).
export const SITE_URL = 'https://sniplink-kohl.vercel.app';

// Pricing (placeholder PKR pricing — edit freely, or from /admin)
export const PRICING = {
  currency: 'PKR',
  currencySymbol: 'Rs',
  tiers: [
    {
      id: 'free',
      name: 'Free',
      monthly: 0,
      blurb: 'For sharing links day to day',
      features: [
        '50 short links a month',
        'QR code for every link',
        'Click counts on every link',
        'Custom back-halves on 5 links',
      ],
      cta: 'Start free',
    },
    {
      id: 'pro',
      name: 'Pro',
      monthly: 599,
      blurb: 'For creators & small businesses',
      featured: true,
      features: [
        'Everything in Free, unlimited links',
        'Advanced analytics — clicks by day, referrers, countries',
        'Bulk shortening from a spreadsheet',
        'Link editing & scheduled expiry',
        'No ads on redirect, ever',
      ],
      cta: 'Go Pro',
    },
    {
      id: 'business',
      name: 'Business',
      monthly: 1799,
      blurb: 'For teams that live on links',
      features: [
        'Everything in Pro',
        'Branded links on your own domain',
        '5 team seats included',
        'Campaign grouping & tags',
        'Priority support',
      ],
      cta: 'Contact sales',
    },
  ],
};
