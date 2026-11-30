import "./globals.css";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { getSettings } from "../lib/settings";

// Self-hosted at build time by next/font — no runtime font requests.
// Bricolage Grotesque carries the display voice; Instrument Sans the UI.
const fontDisplay = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--f-display",
  display: "swap",
});
const fontBody = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--f-body",
  display: "swap",
});

// Minimal root shell: public pages add their own header/footer through
// the (public) route-group layout; /admin brings its own chrome.
export async function generateMetadata() {
  const settings = await getSettings();
  return {
    title: {
      default: `${settings.siteName} — ${settings.tagline}`,
      template: `%s | ${settings.siteName}`,
    },
    description: settings.description,
    icons: {
      icon: [
        { url: "/favicon.svg", type: "image/svg+xml" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      ],
      apple: "/apple-touch-icon.png",
    },
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${fontDisplay.variable} ${fontBody.variable}`}>
      <body>{children}</body>
    </html>
  );
}
