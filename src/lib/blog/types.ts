/**
 * Blog System Types for QTick SEO Content
 *
 * Four content types each have their own typed `content` payload.
 * All share a common BlogPost header (slug, title, meta, dates, etc.)
 */

// ─────────────────────────────────────────────
// Shared structures
// ─────────────────────────────────────────────

export interface PriceRow {
  service: string;
  minPrice: number;
  maxPrice: number;
  unit?: string; // e.g. "per session", "per hour"
}

export interface ComparisonRow {
  feature: string;
  optionA: string;
  optionB: string;
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export interface InternalLink {
  label: string; // Anchor text — must be descriptive (e.g. "Beauty Parlours in Chennai")
  href: string;  // SEO-friendly path (e.g. /chennai/beauty-parlour)
}

// ─────────────────────────────────────────────
// Content type payloads
// ─────────────────────────────────────────────

/** /blog/best-beauty-parlours-in-chennai */
export interface BestListContent {
  type: "best-list";
  intro: string;
  highlights: string[];       // 3-5 bullet points about what makes a great provider
  internalLinks: InternalLink[];
  faqs?: FaqEntry[];
}

/** /blog/haircut-price-in-chennai */
export interface PriceGuideContent {
  type: "price-guide";
  intro: string;
  priceTable: PriceRow[];
  factors: string[];          // "Factors that affect price"
  tip: string;                // bottom tip / money-saving advice
  internalLinks: InternalLink[];
  faqs?: FaqEntry[];
}

/** /blog/how-to-choose-a-spa */
export interface HowToContent {
  type: "how-to";
  intro: string;
  steps: { title: string; body: string }[];
  tips?: string[];
  internalLinks: InternalLink[];
  faqs?: FaqEntry[];
}

/** /blog/hair-smoothening-vs-rebonding */
export interface ComparisonContent {
  type: "comparison";
  intro: string;
  optionA: string;            // e.g. "Hair Smoothening"
  optionB: string;            // e.g. "Rebonding"
  rows: ComparisonRow[];
  verdict: string;
  internalLinks: InternalLink[];
  faqs?: FaqEntry[];
}

export type BlogContent =
  | BestListContent
  | PriceGuideContent
  | HowToContent
  | ComparisonContent;

// ─────────────────────────────────────────────
// Top-level BlogPost
// ─────────────────────────────────────────────

export interface BlogPost {
  slug: string;

  /** Display title — used for H1 and metadata */
  title: string;

  /** 150-character meta description */
  description: string;

  /** ISO 8601 date string */
  publishedAt: string;

  /** Optional update date — shown in Article schema */
  updatedAt?: string;

  /** Author display name */
  author?: string;

  /** Cover image URL (used for OG) */
  coverImage?: string;

  /** City context (if applicable — e.g. "Chennai") */
  city?: string;
  citySlug?: string;

  /** Category context (e.g. "Beauty Parlour") */
  category?: string;
  categorySlug?: string;

  /** Typed content payload — picked based on type field inside */
  content: BlogContent;
}
