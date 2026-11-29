import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { getSettings } from "../../lib/settings";

export const revalidate = 60;

export default async function PublicLayout({ children }) {
  const settings = await getSettings();
  return (
    <>
      <Header siteName={settings.siteName} />
      <main>{children}</main>
      <Footer siteName={settings.siteName} tagline={settings.tagline} />
    </>
  );
}
