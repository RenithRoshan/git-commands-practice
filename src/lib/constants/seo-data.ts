/**
 * SEO Data Constants for QTick Internal Linking Strategy
 *
 * This file holds curated lists of popular cities, services, and
 * category combinations used to generate keyword-rich internal links
 * across all programmatic SEO pages.
 *
 * HOW TO UPDATE:
 * - Add new cities to POPULAR_CITIES to expand coverage
 * - Add new services to POPULAR_SERVICES to grow service-level pages
 * - Add new city+category combos to POPULAR_COMBOS for the homepage
 */

/** Top QTick cities — each maps to a /[city] landing page */
export const POPULAR_CITIES: { name: string; slug: string; image: string }[] = [
  { name: "Chennai", slug: "chennai", image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=400&q=80" },
  { name: "Coimbatore", slug: "coimbatore", image: "https://images.unsplash.com/photo-1600093463592-8e36ae95ef56?w=400&q=80" },
  { name: "Madurai", slug: "madurai", image: "https://images.unsplash.com/photo-1598091383021-15ddea10925d?w=400&q=80" },
  { name: "Trichy", slug: "trichy", image: "https://images.unsplash.com/photo-1576487236230-eaa4afe4b5f5?w=400&q=80" },
  { name: "Salem", slug: "salem", image: "https://images.unsplash.com/photo-1614082242765-7c98ca0f3df3?w=400&q=80" },
  { name: "Erode", slug: "erode", image: "https://images.unsplash.com/photo-1566438480900-0609be27a4be?w=400&q=80" },
  { name: "Vellore", slug: "vellore", image: "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&q=80" },
  { name: "Thoothukudi", slug: "thoothukudi", image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80" },
  { name: "Tirunelveli", slug: "tirunelveli", image: "https://images.unsplash.com/photo-1559827291-72ee739d0d9a?w=400&q=80" },
  { name: "Singapore", slug: "singapore", image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=400&q=80" },
];

/**
 * Popular service-level keywords — each maps to /[city]/[service] pages.
 * These are generic service terms that span many business categories.
 */
export const POPULAR_SERVICES: { name: string; slug: string }[] = [
  { name: "Haircut", slug: "haircut" },
  { name: "Facial", slug: "facial" },
  { name: "Manicure", slug: "manicure" },
  { name: "Pedicure", slug: "pedicure" },
  { name: "Waxing", slug: "waxing" },
  { name: "Massage", slug: "massage" },
  { name: "Spa Treatment", slug: "spa-treatment" },
  { name: "Bridal Makeup", slug: "bridal-makeup" },
  { name: "Mehendi", slug: "mehendi" },
];

/**
 * Top category slugs — each maps to a /[category] landing page.
 * These should match the labels in BusinessTypeMap (lowercase, hyphenated).
 */
export const POPULAR_CATEGORIES: { name: string; slug: string }[] = [
  { name: "Beauty Parlour", slug: "beauty-parlour" },
  { name: "Salon", slug: "salon" },
  { name: "Spa", slug: "spa" },
  { name: "Clinic", slug: "clinic" },
  { name: "Restaurant", slug: "restaurant" },
  { name: "Gym", slug: "gym" },
  { name: "Gaming Zone", slug: "gaming-zone" },
  { name: "Dental Clinic", slug: "dental-clinic" },
  { name: "Turf", slug: "turf" },
  { name: "Yoga Studio", slug: "yoga-studio" },
];

/**
 * High-intent city + category combinations for the homepage.
 * Each maps to either /[city]/[category] or /best-[category]-in-[city].
 */
export const POPULAR_COMBOS: { label: string; href: string }[] = [
  { label: "Beauty Parlours in Chennai", href: "/chennai/beauty-parlour" },
  { label: "Best Spas in Chennai", href: "/best-spa-in-chennai" },
  { label: "Salons in Coimbatore", href: "/coimbatore/salon" },
  { label: "Best Gyms in Madurai", href: "/best-gym-in-madurai" },
  { label: "Clinics in Trichy", href: "/trichy/clinic" },
  { label: "Restaurants in Singapore", href: "/singapore/restaurant" },
  { label: "Gaming Zones in Thoothukudi", href: "/thoothukudi/gaming-zone" },
  { label: "Best Salons in Coimbatore", href: "/best-salon-in-coimbatore" },
];
