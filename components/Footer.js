import Link from 'next/link';
import { SITE_NAME, SITE_TAGLINE } from '../lib/site';

export default function Footer({ siteName = SITE_NAME, tagline = SITE_TAGLINE }) {
  return (
    <footer className="site-footer">
      <div className="wrap footer-in">
        <div className="footer-brand">
          <span className="logo logo-footer">
            <img src="/logo.svg" alt="" className="logo-img" width={32} height={32} />
            <span>{siteName}</span>
          </span>
          <p>{tagline}. Short links and QR codes with click counts you can actually check.</p>
        </div>
        <nav className="footer-col">
          <h4>Product</h4>
          <Link href="/#features">Features</Link>
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/premium">Premium</Link>
        </nav>
        <nav className="footer-col">
          <h4>Make</h4>
          <Link href="/">Shorten a link</Link>
          <Link href="/#qr">QR codes</Link>
          <Link href="/dashboard">Track clicks</Link>
        </nav>
        <nav className="footer-col">
          <h4>Site</h4>
          <Link href="/admin">Admin panel</Link>
          <Link href="/premium">Pricing</Link>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Use</Link>
          <Link href="/">Home</Link>
        </nav>
      </div>
      <div className="wrap footer-base">
        <span>© {new Date().getFullYear()} {siteName}. Every link you shorten stays yours.</span>
      </div>
    </footer>
  );
}
