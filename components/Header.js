import Link from 'next/link';
import { SITE_NAME } from '../lib/site';

export default function Header({ siteName = SITE_NAME }) {
  return (
    <header className="site-header">
      <div className="wrap header-in">
        <Link href="/" className="logo" aria-label={`${siteName} home`}>
          <img src="/logo.svg" alt="" className="logo-img" width={38} height={38} />
          <span>{siteName}</span>
        </Link>
        <nav className="main-nav">
          <Link href="/#features">Features</Link>
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/premium">Pricing</Link>
        </nav>
        <div className="header-actions">
          <Link href="/dashboard" className="btn btn-ghost">My links</Link>
          <Link href="/premium" className="btn btn-primary">Go Premium</Link>
        </div>
      </div>
    </header>
  );
}
