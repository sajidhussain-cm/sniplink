"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminNav({ siteName }) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    await fetch("/api/admin/session", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  }

  const item = (href, label) => (
    <Link href={href} className={pathname === href ? "on" : ""}>
      {label}
    </Link>
  );

  return (
    <div className="admin-topbar">
      <div className="admin-topbar-in">
        <span className="admin-brand">
          <img src="/logo.svg" alt="" />
          {siteName} <small>Admin</small>
        </span>
        <nav className="admin-nav">
          {item("/admin", "Overview")}
          {item("/admin/links", "Links")}
          {item("/admin/settings", "Settings & pricing")}
        </nav>
        <div className="admin-top-actions">
          <Link href="/" className="admin-btn">View site</Link>
          <button type="button" className="admin-btn" onClick={signOut}>Sign out</button>
        </div>
      </div>
    </div>
  );
}
