/**
 * BlogCTA — Shared Call-to-Action section for all blog post templates.
 *
 * Shows a contextual prompt linking to the relevant city/category
 * search page so readers can immediately find a business.
 *
 * Usage:
 *   <BlogCTA
 *     city="Chennai"
 *     citySlug="chennai"
 *     category="Salon"
 *     categorySlug="salon"
 *   />
 */

import Link from "next/link";

interface BlogCTAProps {
  city?: string;
  citySlug?: string;
  category?: string;
  categorySlug?: string;
}

export default function BlogCTA({
  city,
  citySlug,
  category,
  categorySlug,
}: BlogCTAProps) {
  // Build the best available href:
  // /[city]/[category] → /[city] → /[category] → /search
  let href = "/search";
  let ctaLabel = "Find Businesses Near You on QTick";
  let subLabel = "Compare, review, and book in seconds.";

  if (citySlug && categorySlug) {
    href = `/${citySlug}/${categorySlug}`;
    ctaLabel = `Find ${category} in ${city}`;
    subLabel = `Browse verified ${(category ?? "businesses").toLowerCase()} in ${city} — read reviews and book online.`;
  } else if (citySlug) {
    href = `/${citySlug}`;
    ctaLabel = `Explore Businesses in ${city}`;
    subLabel = `Discover top-rated local services in ${city} on QTick.`;
  } else if (categorySlug) {
    href = `/${categorySlug}`;
    ctaLabel = `Find ${category} Near You`;
    subLabel = `Compare verified ${(category ?? "businesses").toLowerCase()} in your area.`;
  }

  return (
    <div className="my-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-700 p-8 text-white text-center shadow-xl">
      <p className="text-xs font-semibold uppercase tracking-widest text-indigo-200 mb-2">
        Ready to book?
      </p>
      <h3 className="text-2xl font-bold mb-2">{ctaLabel}</h3>
      <p className="text-indigo-100 mb-6 text-sm">{subLabel}</p>
      <Link
        href={href}
        className="inline-block bg-white text-indigo-700 font-semibold px-8 py-3 rounded-full hover:bg-indigo-50 transition-colors shadow-md"
      >
        Search on QTick →
      </Link>
    </div>
  );
}
