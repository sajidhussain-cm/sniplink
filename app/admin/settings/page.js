import AdminSettingsClient from "../../../components/admin/AdminSettingsClient";

export const metadata = { title: "Settings & pricing — Admin" };

export default function AdminSettingsPage() {
  return (
    <>
      <p className="admin-micro">Configure</p>
      <h1 className="admin-h1">Settings & pricing</h1>
      <p className="admin-sub">
        Brand text, homepage copy and the Premium tiers. Changes reach the
        public site within about a minute.
      </p>
      <AdminSettingsClient />
    </>
  );
}
