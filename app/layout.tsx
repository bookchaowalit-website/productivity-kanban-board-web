import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { socialCard } from "../lib/social-card";

// The font variable sits on <html>: the App shell tokens live on :root and read it from there.
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

const SOCIAL_CARD = socialCard("https://kanban-board.bookchaowalit.com");

export const metadata: Metadata = {
  title: "Board | Bookchaowalit",
  description: "A simple local kanban board: to do, doing, done. Saved in this browser only.",
  openGraph: { type: "website", url: "/", title: "Board | Bookchaowalit", description: "A simple local kanban board: to do, doing, done. Saved in this browser only.", ...SOCIAL_CARD.openGraph },
  twitter: SOCIAL_CARD.twitter,
  metadataBase: new URL("https://kanban-board.bookchaowalit.com"),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={geistSans.variable}>
      <body>
        {children}
      </body>
    </html>
  );
}
