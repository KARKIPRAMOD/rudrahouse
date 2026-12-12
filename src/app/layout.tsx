import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Instrument_Sans, Rozha_One, Tiro_Devanagari_Sanskrit } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SITE_URL } from "@/lib/config";
import "./globals.css";

const rozha = Rozha_One({ variable: "--font-rozha", weight: "400", subsets: ["latin"], display: "swap" });
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"], display: "swap" });
const tiro = Tiro_Devanagari_Sanskrit({
  variable: "--font-tiro",
  weight: "400",
  subsets: ["devanagari"],
  display: "swap",
});
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", weight: ["400", "500"], subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Rudra House · Genuine, lab-certified rudraksha", template: "%s · Rudra House" },
  description:
    "Genuine rudraksha beads from Nepal and Java, 1 to 14 mukhi, malas and bracelets. Every bead is counted, measured and certified by an independent lab.",
  openGraph: { type: "website", siteName: "Rudra House" },
};

export const viewport: Viewport = { themeColor: "#d8d5cf" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${rozha.variable} ${instrument.variable} ${tiro.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="grain flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-ash-50"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
