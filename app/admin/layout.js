import "./admin.css";
import AdminNav from "../../components/admin/AdminNav";
import { getSettings } from "../../lib/settings";
import { isDefaultPasswordInUse } from "../../lib/admin-auth";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }) {
  // The login page renders bare (its own full-screen card).
  if ((headers().get("x-pathname") || "") === "/admin/login") return children;

  const settings = await getSettings();
  return (
    <div className="admin-shell">
      <AdminNav siteName={settings.siteName} />
      <div className="admin-main">
        {isDefaultPasswordInUse() ? (
          <p className="admin-warn">
            This panel is using the local-development default password
            (<code>sniplink-admin</code>). Set the <code>ADMIN_PASSWORD</code>{" "}
            environment variable before this site goes live.
          </p>
        ) : null}
        {children}
      </div>
    </div>
  );
}
