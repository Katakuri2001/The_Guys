import type { Metadata } from "next";
import { Space_Grotesk, DM_Serif_Display, Noto_Sans_Myanmar, Noto_Serif_Myanmar } from "next/font/google";
import type { ReactNode } from "react";
import "@/app/globals.css";
import { siteMetadata } from "@/lib/seo";
import { SiteHeader } from "@/components/site-header";
import { Footer } from "@/components/footer";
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

const notoSansMyanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  variable: "--font-my",
  display: "swap",
});

const notoSerifMyanmar = Noto_Serif_Myanmar({
  weight: "400",
  subsets: ["myanmar"],
  variable: "--font-my-serif",
  display: "swap",
});

export const metadata: Metadata = siteMetadata;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${dmSerifDisplay.variable} ${notoSansMyanmar.variable} ${notoSerifMyanmar.variable} scroll-smooth`}>
      <body className={`${spaceGrotesk.className} ${dmSerifDisplay.className}`}>
        <LanguageProvider>
          <SiteHeader />
          <main id="main-content">{children}</main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}