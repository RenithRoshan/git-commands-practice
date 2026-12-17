import "../styles/global.css";
import { jost } from "@/lib/utils/font";
import type { Metadata } from "next";
import React from "react";
import AppImages from "../lib/config/AppImages";
import ClientProviders from "./ClientProvider";
import { baseMetadata, siteConfig } from "@/lib/config/metadata";

export const metadata: Metadata = baseMetadata;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const siteUrl = siteConfig.url;

  // --- Global Structured Data (JSON-LD) ---
  // Injects Organization and WebSite schemas globally to establish the 
  // QTick Brand and Site Hierarchy with search engines like Google. 
  // This is a core part of the SEO Scaling strategy.
  const websiteAndOrgSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: siteConfig.name,
        url: siteUrl,
        description: siteConfig.descriptionDefault,
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl}${siteConfig.schema.searchTarget}`,
          "query-input": "required name=search_term_string",
        },
        publisher: { "@id": `${siteUrl}/#organization` },
        inLanguage: "en-IN",
        isPartOf: { "@type": "WebSite", name: siteConfig.name },
        breadcrumb: {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: siteUrl,
            },
          ],
        },
      },
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: siteConfig.name,
        url: siteUrl,
        logo: siteConfig.schema.logo,
        address: siteConfig.schema.address,
        contactPoint: {
          ...siteConfig.schema.contactPoint,
          url: `${siteUrl}${siteConfig.schema.contactPoint.url}`,
        },
        sameAs: siteConfig.schema.sameAs,
        parentOrganization: {
          "@type": "Organization",
          "name": "QTick",
          "url": "https://qtick.com"
        }
      },
    ],
  };

  return (
    <html lang="en-IN">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preload" href="/favicon.ico" as="image" />
        <link rel="preload" href={AppImages.qtick_logo} as="image" />
        <meta name="theme-color" content="#1E4174" />
      </head>
      <body className={jost.className}>
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}