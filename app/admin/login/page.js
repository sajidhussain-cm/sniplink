import { Suspense } from "react";
import LoginForm from "../../../components/admin/LoginForm";
import { getSettings } from "../../../lib/settings";

export const metadata = { title: "Admin sign in" };

export default async function AdminLoginPage() {
  const settings = await getSettings();
  return (
    <Suspense>
      <LoginForm siteName={settings.siteName} />
    </Suspense>
  );
}
