import type { Metadata } from "next";

export const siteMetadata: Metadata = {
  title: {
    default: "The Guys — Marketing Agency",
    template: "%s | The Guys",
  },
  description: "The Guys is a full-service digital marketing agency that helps brands scale through performance-driven marketing, creative content, and high-converting growth strategies.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "The Guys",
    title: "The Guys — Marketing Agency",
    description: "A full-service digital marketing agency that helps brands scale through performance-driven marketing, creative content, and high-converting growth strategies.",
    images: ["/images/the-guys-og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Guys — Marketing Agency",
    description: "Performance-driven marketing, creative content, and high-converting growth strategies.",
    images: ["/images/the-guys-og.png"],
  },
};

export function articleMetadata(title: string, description: string): Metadata {
  return {
    title,
    description,
    openGraph: {
      type: "article",
      title,
      description,
      images: ["/images/the-guys-og.png"],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/the-guys-og.png"],
    },
  };
}
