import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { siteConfig } from "@/config/site";

import "./globals.css";

const jakartaSans = Plus_Jakarta_Sans({
  display: "swap",
  subsets: ["latin"],
  variable: "--font-jakarta-sans",
});

export const metadata: Metadata = {
  metadataBase: siteConfig.siteUrl,
  title: {
    default: siteConfig.title,
    template: "%s — Cari.In",
  },
  description: siteConfig.description,
  applicationName: "Cari.In",
  keywords: ["barang hilang", "barang temuan", "kampus", "UNU Yogyakarta"],
  authors: [{ name: "Cari.In" }],
  creator: "Cari.In",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Cari.In",
    title: "Cari.In — Temukan Barang Hilang di Kampus",
    description:
      "Cari laporan barang hilang dan temuan kampus yang sudah dimoderasi.",
  },
  // W3/W3A routes are foundation placeholders, not final public content.
  // W4+ must opt finalized, privacy-reviewed pages back into indexing.
  robots: { index: false, follow: true },
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      className={jakartaSans.variable}
      data-scroll-behavior="smooth"
      lang="id"
    >
      <body>
        <a className="skip-link" href="#konten-utama">
          Langsung ke konten
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
