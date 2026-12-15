import type { Metadata } from "next";
import "@fontsource-variable/inter/index.css";
import "./globals.css";

const origin = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
  : "http://localhost:3000");

export const metadata: Metadata = { metadataBase: new URL(origin) };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
