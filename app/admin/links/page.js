import AdminLinksClient from "../../../components/admin/AdminLinksClient";
import { listLinks } from "../../../lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Links — Admin" };

export default async function AdminLinksPage() {
  const links = await listLinks();
  return (
    <>
      <p className="admin-micro">Manage</p>
      <h1 className="admin-h1">All links</h1>
      <p className="admin-sub">Search, switch off or delete any short link on the site.</p>
      <AdminLinksClient initialLinks={links} />
    </>
  );
}
