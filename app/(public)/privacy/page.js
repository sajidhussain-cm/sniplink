import Link from 'next/link';
import { SITE_NAME } from '../../../lib/site';

export function generateMetadata() {
  return {
    title: 'Privacy Policy',
    description:
      'How SnipLink handles your information: the links you create, the click counts we record, and what we never collect.',
  };
}

export default function PrivacyPage() {
  return (
    <section className="section">
      <div className="wrap">
        <p className="section-eyebrow">Legal</p>
        <h1 className="page-title">Privacy Policy</h1>
        <p className="page-sub">
          Last updated: December 6, 2026. This page explains, in plain language, what {SITE_NAME}{' '}
          stores when you shorten a link or click one.
        </p>

        <div className="legal-doc">
          <h2>What we store</h2>
          <ul>
            <li>
              <strong>The links you create:</strong> the destination URL, the short code, and the
              optional title and expiry date you set. This is the minimum needed for the redirect to
              work and for your dashboard to list your links.
            </li>
            <li>
              <strong>Click counts:</strong> when someone follows a short link, we record the time of
              the click, the referring page (if the browser shares one), the approximate country, and
              the browser type. We use this only to show the link owner their click statistics. We do
              not build profiles of the people who click.
            </li>
            <li>
              <strong>No visitor accounts:</strong> you do not sign up to shorten a link, and we do not
              ask for your name, email address or password.
            </li>
          </ul>

          <h2>Cookies</h2>
          <p>
            {SITE_NAME} does not set advertising or tracking cookies for visitors. A strictly
            necessary session cookie is used only in the site-owner administration area to keep the
            owner signed in. If advertising is introduced in future, this policy will be updated
            first to describe the cookies involved and how to opt out.
          </p>

          <h2>Where data lives</h2>
          <p>
            Link and click data is stored in a managed Postgres database (Supabase) and the site is
            hosted on Vercel. We do not sell data, and we do not share it with advertisers.
          </p>

          <h2>Removing a link</h2>
          <p>
            Links with an expiry date stop working automatically when they expire. If you created a
            link and want it removed sooner, contact us through the site owner and include the short
            code — links are removed on request where ownership is reasonably clear.
          </p>

          <h2>Changes to this policy</h2>
          <p>
            If how the site handles data changes, this page will be updated with a new date before
            the change takes effect.
          </p>

          <h2>See also</h2>
          <p>
            Our <Link href="/terms">Terms of Use</Link> cover the rules for creating and sharing links.
          </p>
        </div>
      </div>
    </section>
  );
}
