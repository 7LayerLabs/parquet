import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Brand, Header, LibraryProvider } from "./navigation";
import { getSeason } from "./schedule";
import "./parquet.css";
import "./features.css";
import "./office/office.css";
import "./heritage/heritage.css";
import "./courtside/courtside.css";
import "./desk.css";
import { ThemeSwitch } from "./theme";

export const metadata: Metadata = {
  title: { default: "Parquet — Boston Celtics news, rumors & analysis", template: "%s | Parquet" },
  description: "Independent Boston Celtics coverage. Game stories, trade rumors, draft picks and numbers you can use on the next possession.",
  applicationName: "Parquet",
  authors: [{ name: "Parquet" }],
  icons: { icon: "/celtics/shamrock.svg" },
  openGraph: { siteName: "Parquet", images: ["/celtics/tatum.webp"] },
  twitter: { card: "summary_large_image", images: ["/celtics/tatum.webp"] },
};
export const viewport: Viewport = { themeColor: "#090b0a" };

export default async function ParquetLayout({children}: {children: React.ReactNode}) {
  const {record, offline} = await getSeason();
  return (
    <div className="pq">
      <LibraryProvider>
        <Header record={record} offline={offline} />
        <main>{children}</main>
        <footer>
          <div className="wrap">
            <Brand />
            <p>Independent Boston Celtics fan coverage. Unaffiliated with the NBA or the Celtics.<br/>
              Editorial illustrations are AI-generated. Game data, portraits and team marks via <a href="https://www.espn.com/nba/team/schedule/_/name/bos/boston-celtics">ESPN</a>.</p>
            <div><Link href="/celtics/news">Story archive →</Link><ThemeSwitch/></div>
          </div>
        </footer>
      </LibraryProvider>
    </div>
  );
}
