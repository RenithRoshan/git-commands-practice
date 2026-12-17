import type { Metadata } from "next";
import AppImages from "./AppImages";

export const siteConfig = {
  name: "QTick Biz Profile",
  shortName: "QTick biz",
  url: process.env.NEXT_PUBLIC_BIZ_WEBAPP_URL || "https://qtick.biz",
  titleDefault: "QTick Biz Profile - Local Business Directory Listing | Discover Local Businesses Near You | Book Services & Offers Online – QTick",
  titleTemplate: "%s | QTick.biz",
  descriptionDefault:
    "QTick Biz Profile is a local business discovery and booking platform powered by QTick. Discover verified top-rated local businesses, explore services, read reviews & ratings, and book appointments online across India",
  keywordsDefault:
    "local business directory, find services near you, verified local businesses, book offers / services near me via QTick, business listing India",
  authors: [{ name: "QTick Team", url: "https://qtick.biz" }],
  twitterHandle: "@qtickapp",
  themeColor: "#1E4174",
  defaultOgImage: {
    url: AppImages.qtick_logo || "/og-image-default.jpg",
    width: 1200,
    height: 630,
    alt: "QTick Biz Profile - Find Local Services & Offers",
  },
  schema: {
    logo: AppImages.qtick_logo || "https://qtick.com/asset/QTick-Logo.png",
    websiteDescription:
      "Discover verified local businesses, explore services, read reviews & ratings, and book appointments online with QTick across India.",
    searchTarget: "/search?q={search_term_string}",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Thoothukudi",
      addressRegion: "Tamil Nadu",
      addressCountry: "IN",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      url: "/contact",
    },
    sameAs: [
      "https://x.com/qtickapp",
      "https://facebook.com/qtick",
      "https://linkedin.com/company/qtickbiz",
    ],
  },
};

export const baseMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.titleDefault,
    template: siteConfig.titleTemplate,
  },
  description: siteConfig.descriptionDefault,
  keywords: siteConfig.keywordsDefault,
  authors: siteConfig.authors,
  openGraph: {
    title: siteConfig.titleDefault,
    description: siteConfig.descriptionDefault,
    url: "/",
    siteName: siteConfig.name,
    images: [siteConfig.defaultOgImage],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.titleDefault,
    description: siteConfig.descriptionDefault,
    images: [siteConfig.defaultOgImage.url],
    creator: siteConfig.twitterHandle,
    site: siteConfig.twitterHandle,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  themeColor: siteConfig.themeColor,
  alternates: { canonical: "/" },
};