/**
 * Reusable SEO Internal Linking Components for QTick
 *
 * This module exports four building-block components for internal linking:
 *
 * - <SEOBreadcrumbs>   : Visual breadcrumb trail + JSON-LD BreadcrumbList schema
 * - <CityLinks>        : Grid of links to popular /[city] landing pages
 * - <CategoryLinks>    : Grid of links to /[city]/[category] or /[category] pages
 * - <ServiceLinks>     : Grid of links to /[city]/[service] pages
 *
 * USAGE:
 *   import { SEOBreadcrumbs, CityLinks, CategoryLinks, ServiceLinks } from "@/app/ui/components/seo/SEOLinks";
 *
 *   // In a city page:
 *   <SEOBreadcrumbs crumbs={[{ label: "Home", href: "/" }, { label: "Chennai", href: "/chennai" }]} />
 *   <CategoryLinks city="Chennai" citySlug="chennai" max={8} />
 *
 *   // In a category page:
 *   <ServiceLinks city="Chennai" citySlug="chennai" max={6} />
 *   <CityLinks currentCitySlug="chennai" max={8} />
 */

import Link from "next/link";
import { POPULAR_CITIES, POPULAR_CATEGORIES, POPULAR_SERVICES } from "@/lib/constants/seo-data";
import { getBaseUrl } from "@/lib/utils/utils";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

interface Crumb {
  label: string;
  href: string;
}

// ─────────────────────────────────────────────
// SEOBreadcrumbs
// ─────────────────────────────────────────────

/**
 * Renders a visible breadcrumb trail AND injects JSON-LD BreadcrumbList schema.
 * @param crumbs - Ordered array of { label, href } — the last item is the current page.
 */
export function SEOBreadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  const baseUrl = getBaseUrl();

  // Build JSON-LD schema from crumbs
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.label,
      item: crumb.href.startsWith("http") ? crumb.href : `${baseUrl}${crumb.href}`,
    })),
  };

  return (
    <>
      {/* JSON-LD Breadcrumb Schema for search engines */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      {/* Visual breadcrumb nav for users */}
      <nav aria-label="Breadcrumb" className="py-3 px-1">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-gray-500">
          {crumbs.map((crumb, i) => {
            const isLast = i === crumbs.length - 1;
            return (
              <li key={crumb.href} className="flex items-center gap-1.5">
                {isLast ? (
                  // Current page — not a link, marked aria-current
                  <span aria-current="page" className="font-semibold text-gray-800 truncate max-w-[180px]">
                    {crumb.label}
                  </span>
                ) : (
                  <>
                    <Link
                      href={crumb.href}
                      className="text-primary hover:underline truncate max-w-[140px]"
                    >
                      {crumb.label}
                    </Link>
                    {/* Chevron separator */}
                    <span aria-hidden="true" className="text-gray-300 select-none">›</span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}

// ─────────────────────────────────────────────
// CityLinks
// ─────────────────────────────────────────────

/**
 * Renders keyword-rich links to popular city landing pages (/[city]).
 * Used on category pages and the homepage to spread link equity to city hubs.
 *
 * @param currentCitySlug - Exclude the current city from the list (to avoid self-links)
 * @param category        - If provided, links go to /[city]/[category] instead of /[city]
 * @param categoryDisplayName - Display label for the category (e.g., "Spa")
 * @param max             - Maximum number of links to show (default: 8)
 */
export function CityLinks({
  currentCitySlug = "",
  category = "",
  categoryDisplayName = "",
  max = 8,
}: {
  currentCitySlug?: string;
  category?: string;
  categoryDisplayName?: string;
  max?: number;
}) {
  const filtered = POPULAR_CITIES.filter((c) => c.slug !== currentCitySlug).slice(0, max);
  const displayCat = categoryDisplayName || category;

  return (
    <section aria-label={category ? `${displayCat} in other cities` : "Explore by city"}>
      <h3 className="text-base font-semibold text-gray-700 mb-3">
        {category ? `${displayCat} in Other Cities` : "Explore by City"}
      </h3>
      <div className="flex flex-wrap gap-2">
        {filtered.map((city) => {
          // Anchor text: "Spa in Coimbatore" or just "Coimbatore"
          const label = category ? `${displayCat} in ${city.name}` : city.name;
          const href = category ? `/${city.slug}/${category}` : `/${city.slug}`;
          return (
            <Link
              key={city.slug}
              href={href}
              className="inline-block text-sm text-primary border border-primary/30 bg-primary/5 hover:bg-primary/10 rounded-full px-3 py-1 transition-colors"
              title={label}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────
// CategoryLinks
// ─────────────────────────────────────────────

/**
 * Renders links to category landing pages.
 * If a city is provided, links go to /[city]/[category].
 * Otherwise, links go to /[category] (category-only pages).
 *
 * @param city            - Optional city name for display (e.g., "Chennai")
 * @param citySlug        - Optional city slug for URL (e.g., "chennai")
 * @param currentCategory - Exclude the current category from the list
 * @param max             - Maximum number of links to show (default: 8)
 */
export function CategoryLinks({
  city = "",
  citySlug = "",
  currentCategory = "",
  max = 8,
}: {
  city?: string;
  citySlug?: string;
  currentCategory?: string;
  max?: number;
}) {
  const filtered = POPULAR_CATEGORIES
    .filter((c) => c.name.toLowerCase() !== currentCategory.toLowerCase())
    .slice(0, max);

  return (
    <section aria-label={city ? `More categories in ${city}` : "Browse by category"}>
      <h3 className="text-base font-semibold text-gray-700 mb-3">
        {city ? `More Categories in ${city}` : "Browse by Category"}
      </h3>
      <div className="flex flex-wrap gap-2">
        {filtered.map((cat) => {
          // Anchor text: "Salon in Chennai" or just "Salon"
          const label = city ? `${cat.name} in ${city}` : cat.name;
          const href = citySlug ? `/${citySlug}/${cat.slug}` : `/${cat.slug}`;
          return (
            <Link
              key={cat.slug}
              href={href}
              className="inline-block text-sm text-gray-700 border border-gray-200 bg-white hover:bg-gray-50 hover:border-primary/50 rounded-full px-3 py-1 transition-colors shadow-sm"
              title={label}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────
// ServiceLinks
// ─────────────────────────────────────────────

/**
 * Renders links to service-level pages: /[city]/[service].
 * Used on city and category landing pages to link to specific services.
 *
 * @param city     - City name for display (e.g., "Chennai")
 * @param citySlug - City slug for URL (e.g., "chennai")
 * @param max      - Maximum number of links to show (default: 8)
 */
export function ServiceLinks({
  city,
  citySlug,
  max = 8,
}: {
  city: string;
  citySlug: string;
  max?: number;
}) {
  const services = POPULAR_SERVICES.slice(0, max);

  return (
    <section aria-label={`Popular services in ${city}`}>
      <h3 className="text-base font-semibold text-gray-700 mb-3">
        Popular Services in {city}
      </h3>
      <div className="flex flex-wrap gap-2">
        {services.map((svc) => {
          // Anchor text: "Haircut in Chennai"
          const label = `${svc.name} in ${city}`;
          const href = `/${citySlug}/${svc.slug}`;
          return (
            <Link
              key={svc.slug}
              href={href}
              className="inline-block text-sm text-gray-700 border border-gray-200 bg-white hover:bg-gray-50 hover:border-primary/50 rounded-full px-3 py-1 transition-colors shadow-sm"
              title={label}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
