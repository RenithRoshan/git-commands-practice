"use client";

import SearchResultsClient from "@/app/(routes)/search/SearchResultsClient";
import PageTracker from "@/lib/userAction/PageTracker";
import { getBaseUrl } from "@/lib/utils/utils";
import {
  SEOBreadcrumbs,
  CityLinks,
  CategoryLinks,
  ServiceLinks,
} from "./SEOLinks";

interface ProgrammaticSearchPageProps {
  title: string;
  description: string;
  city?: string;
  category?: string;
  query?: string;
  url: string;
  businesses?: any[];
}

export default function ProgrammaticSearchPage({
  title,
  description,
  city = "",
  category = "",
  query = "",
  url,
  businesses = [],
}: ProgrammaticSearchPageProps) {
  // Schemas
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: getBaseUrl(),
      },
      city
        ? {
            "@type": "ListItem",
            position: 2,
            name: city,
            item: `${getBaseUrl()}/${city.toLowerCase().replace(/\s+/g, "-")}`,
          }
        : null,
      {
        "@type": "ListItem",
        position: city ? 3 : 2,
        name: title,
        item: url,
      },
    ].filter(Boolean),
  };

  const itemListSchema =
    businesses.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: title,
          url: url,
          itemListElement: businesses.map((biz: any, index: number) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "LocalBusiness",
              name: biz.name || biz.ogTitle,
              url: `${getBaseUrl()}/${biz.slugName || biz.slug}`,
              image: biz.qlogo || biz.ogImage,
            },
          })),
        }
      : null;

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `How do I find the best services in ${city || "my city"}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `You can find top-rated businesses and services in ${city || "your area"} on QTick. Browse real customer reviews, compare services, and book your appointment directly online.`,
        },
      },
      {
        "@type": "Question",
        name: `Can I book appointments online with QTick?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `Yes, QTick allows you to instantly book appointments or join virtual queues for verified local businesses across various categories.`,
        },
      },
    ],
  };

  // ── Build breadcrumbs ────────────────────────────────────────────────────
  // Hierarchy: Home > City (optional) > Current page
  const crumbs: { label: string; href: string }[] = [
    { label: "Home", href: "/" },
  ];

  if (city) {
    const citySlug = city.toLowerCase().replace(/\s+/g, "-");
    crumbs.push({ label: city, href: `/${citySlug}` });
  }

  // Only add category crumb if we have BOTH city and category (city+category context)
  if (category && city) {
    const catSlug = category.toLowerCase().replace(/\s+/g, "-");
    const citySlug = city.toLowerCase().replace(/\s+/g, "-");
    crumbs.push({ label: category, href: `/${citySlug}/${catSlug}` });
  }

  // Always add current page as final crumb
  crumbs.push({ label: title, href: url });

  // ── Derive normalized slugs for link generation ───────────────────────
  const citySlug = city.toLowerCase().replace(/\s+/g, "-");
  const catSlug = category.toLowerCase().replace(/\s+/g, "-");

  return (
    <>
      {/* ItemList schema (if businesses pre-fetched server-side) */}
      {itemListSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
        />
      )}
      {/* FAQ schema for rich results */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <PageTracker bizId={0} clearSearchIdOnLeave="on-unload" />

      {/* 
        Main content container. We use pt-24 (96px) to ensure the content 
        (especially breadcrumbs) clears the fixed site header (fixed top-0 z-50).
      */}
      <div className="bg-gray-50 min-h-screen pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* ── Breadcrumb navigation + JSON-LD ── */}
          <div className="max-w-7xl mx-auto mb-2">
            <SEOBreadcrumbs crumbs={crumbs} />
          </div>

          {/* ── Page hero ── */}
          <div className="mb-8 max-w-4xl mx-auto text-center">
            <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">
              {title}
            </h1>
            <p className="text-base md:text-lg text-gray-600 leading-relaxed">
              {description}
            </p>
          </div>

          {/* ── Search results ── */}
          <div className="max-w-7xl mx-auto mb-12">
            <SearchResultsClient
              initialLocation={city}
              initialCategory={category}
              initialQuery={query}
              hideHeader={true}
            />
          </div>

          {/* ── Internal linking hub ── */}
          {/* Drives crawlers deeper into the site with keyword-rich anchors */}
          <div className="max-w-7xl mx-auto mt-4 space-y-8">
            {/* City page: show categories + services available in this city */}
            {city && !category && (
              <>
                <CategoryLinks city={city} citySlug={citySlug} max={10} />
                <ServiceLinks city={city} citySlug={citySlug} max={8} />
              </>
            )}

            {/* Category-only page: show this category in other cities */}
            {category && !city && (
              <CityLinks
                category={catSlug}
                categoryDisplayName={category}
                max={10}
              />
            )}

            {/* City+category page (or best-of): show related categories + this cat in other cities */}
            {city && category && (
              <>
                <CategoryLinks
                  city={city}
                  citySlug={citySlug}
                  currentCategory={category}
                  max={8}
                />
                <CityLinks
                  currentCitySlug={citySlug}
                  category={catSlug}
                  categoryDisplayName={category}
                  max={8}
                />
              </>
            )}
          </div>

          {/* ── FAQ section ── */}
          <div className="max-w-4xl mx-auto mt-12 bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Frequently Asked Questions
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  How do I find the best businesses in {city || "my area"}?
                </h3>
                <p className="text-gray-600">
                  Browse the verified listings on this page to find top-rated
                  services. You can read reviews, compare prices, and check
                  availability before booking.
                </p>
              </div>
              <hr className="border-gray-100" />
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Can I book services online?
                </h3>
                <p className="text-gray-600">
                  Yes, simply click the "Book" button on any business profile to
                  schedule an appointment or join a virtual queue instantly.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
