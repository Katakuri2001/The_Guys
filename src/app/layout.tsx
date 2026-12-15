import type { Metadata } from "next";
import { Bodoni_Moda, Jost, Noto_Sans_Myanmar } from "next/font/google";
import type { ReactNode } from "react";
import "@/app/globals.css";
import { siteMetadata } from "@/lib/seo";
import { SiteNavBar } from "@/components/site-navbar";
import { Footer } from "@/components/footer";
import { SkipLink } from "@/components/skip-link";
import { LanguageProvider } from "@/lib/i18n";
import { BrandIntro } from "@/components/brand-intro";

const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: true,
});

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-ui",
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  preload: true,
});

/* Glyph-level fallback: Pyidaungsu lacks a few Myanmar codepoints
   (e.g. U+103C ya-pin). Noto Sans Myanmar covers them invisibly. */
const notoSansMyanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  variable: "--font-fallback-my",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = siteMetadata;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${bodoniModa.variable} ${jost.variable} ${notoSansMyanmar.variable} scroll-smooth`}>
      <head>
        <meta name="theme-color" content="#F9F9F9" />
      </head>
      <body className={`${bodoniModa.className} ${jost.className}`}>
        <LanguageProvider>
          <BrandIntro />
          <SkipLink />
          <SiteNavBar />
          <main id="main-content" tabIndex={-1}>{children}</main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
