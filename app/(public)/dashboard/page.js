import DashboardClient from "../../../components/DashboardClient";
import { getSettings } from "../../../lib/settings";

export async function generateMetadata() {
  const settings = await getSettings();
  return { title: `Dashboard — ${settings.siteName}` };
}

export default async function DashboardPage() {
  const settings = await getSettings();
  return (
    <section className="section">
      <div className="wrap">
        <p className="section-eyebrow">Dashboard</p>
        <h1 className="page-title">Your links & their clicks</h1>
        <p className="page-sub">
          Every link shortened on this site, with live click counts. Grab a QR code,
          switch a link off, or clear one out.
        </p>
        <DashboardClient siteName={settings.siteName} />
      </div>
    </section>
  );
}
