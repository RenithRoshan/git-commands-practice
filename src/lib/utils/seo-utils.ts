import { BusinessTypeMap, getBizTypeNameList } from "@/enums/BusinessType";
import { slugToTitle } from "./utils";
import { POPULAR_CATEGORIES } from "@/lib/constants/seo-data";

/**
 * Parses a "best of" slug pattern: best-{category}-in-{city}
 * Example: best-beauty-parlours-in-chennai
 */
export function parseBestOfSlug(slug: string) {
  if (!slug.startsWith("best-") || !slug.includes("-in-")) {
    return null;
  }

  // Regex to capture category and city
  // best-(.*)-in-(.*)
  const match = slug.match(/^best-(.+)-in-(.+)$/);
  if (!match) return null;

  const categoryPart = match[1];
  const cityPart = match[2];

  // Normalize category against known types
  const normalizedCategory = isKnownCategory(categoryPart);

  return {
    category: normalizedCategory || slugToTitle(categoryPart),
    city: slugToTitle(cityPart),
    isBestOf: true,
    isValidCategory: !!normalizedCategory
  };
}

/**
 * Checks if a slug matches a known business category label.
 *
 * Priority:
 * 1. check BusinessTypeMap (official categories registered in the platform)
 * 2. check POPULAR_CATEGORIES (curated SEO categories that may not be in BusinessTypeMap)
 *
 * Returns the canonical display label (e.g. "Spa") or null if not found.
 */
export function isKnownCategory(slug: string): string | null {
  const title = slugToTitle(slug).toLowerCase();
  const categories = Object.values(BusinessTypeMap);

  // 1. Match against the platform's BusinessTypeMap (official categories)
  const found = categories.find(c =>
    c.label.toLowerCase() === title ||
    c.label.toLowerCase() + 's' === title || // Handle plurals (e.g. "parlours" → "Parlour")
    c.code.toLowerCase() === title
  );

  if (found) return found.label;

  // 2. Match against POPULAR_CATEGORIES (curated SEO list — e.g. Spa, Gym, Clinic)
  // These categories are valid landing pages even if not in BusinessTypeMap
  const seoMatch = POPULAR_CATEGORIES.find(
    (c) =>
      c.slug === slug ||
      c.name.toLowerCase() === title ||
      c.name.toLowerCase() + 's' === title
  );

  return seoMatch ? seoMatch.name : null;
}

/**
 * Clean up SEO Titles (e.g., handle plurals or special formatting)
 */
export function formatSEOTitle(text: string): string {
  if (!text) return "";
  // Basic normalization
  return text.trim();
}
