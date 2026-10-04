import type { Metadata } from "next";
import { Space_Grotesk, DM_Serif_Display, Noto_Sans_Myanmar } from "next/font/google";
import type { ReactNode } from "react";
import "@/app/globals.css";
import { siteMetadata } from "@/lib/seo";
import { SiteHeader } from "@/components/site-header";
import { Footer } from "@/components/footer";
import { SkipLink } from "@/components/skip-link";
import { LanguageProvider } from "@/lib/i18n";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  preload: true,
});

const dmSerifDisplay = DM_Serif_Display({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-editorial",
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
    <html lang="en" className={`${spaceGrotesk.variable} ${dmSerifDisplay.variable} ${notoSansMyanmar.variable} scroll-smooth`}>
      <body className={`${spaceGrotesk.className} ${dmSerifDisplay.className}`}>
        <LanguageProvider>
          <SkipLink />
          <SiteHeader />
          <main id="main-content" tabIndex={-1}>{children}</main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}