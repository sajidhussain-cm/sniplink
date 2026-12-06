import Link from 'next/link';
import { SITE_NAME } from '../../../lib/site';

export function generateMetadata() {
  return {
    title: 'Terms of Use',
    description:
      'The terms that apply when you create or follow short links and QR codes on SnipLink.',
  };
}

export default function TermsPage() {
  return (
    <section className="section">
      <div className="wrap">
        <p className="section-eyebrow">Legal</p>
        <h1 className="page-title">Terms of Use</h1>
        <p className="page-sub">
          Last updated: December 6, 2026. By using {SITE_NAME} you agree to these terms.
        </p>

        <div className="legal-doc">
          <h2>The service</h2>
          <p>
            {SITE_NAME} shortens long URLs into short links and QR codes, redirects visitors to the
            destination, and counts clicks for the link owner. Most features are free; paid plans
            (Pro and Business) add higher limits and extras as described on the{' '}
            <Link href="/premium">Premium page</Link>.
          </p>

          <h2>Acceptable use</h2>
          <ul>
            <li>Only shorten links to content you have the right to share.</li>
            <li>
              Do not use short links to disguise phishing, malware, spam, scams or other unlawful or
              harmful destinations. Links reported or found to be abusive may be disabled without
              notice.
            </li>
            <li>Do not attempt to disrupt the service, guess other people&apos;s codes at scale, or scrape the site.</li>
          </ul>

          <h2>Destinations are third-party content</h2>
          <p>
            A short link points to a page we do not control. We are not responsible for the content,
            safety or availability of destination sites, and a redirect is not an endorsement.
          </p>

          <h2>Availability and limits</h2>
          <p>
            Free links may be subject to fair-use limits. We work to keep redirects fast and
            reliable, but the service is provided &quot;as is&quot; without a guarantee of
            uninterrupted availability. Expired links stop redirecting and show an unavailable page.
          </p>

          <h2>Liability</h2>
          <p>
            To the maximum extent permitted by law, we are not liable for losses arising from use of
            the service, from destinations reached through short links, or from links being disabled
            under the acceptable-use rules above.
          </p>

          <h2>Changes</h2>
          <p>
            We may update these terms as the service grows. The current version will always be on
            this page with its date; continuing to use the site after an update means you accept the
            new terms. See also our <Link href="/privacy">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}
