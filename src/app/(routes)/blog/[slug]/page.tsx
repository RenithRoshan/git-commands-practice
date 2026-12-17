/**
 * /blog/[slug] — Dynamic Blog Post Page
 *
 * This is a Next.js App Router server component that:
 * 1. Looks up the post from the central registry (posts.ts)
 * 2. Generates dynamic metadata (title, description, canonical, OG, Twitter)
 * 3. Injects JSON-LD schemas (Article, WebPage, BreadcrumbList, FAQPage)
 * 4. Renders the correct template component based on post.type
 * 5. Uses ISR (revalidate = 86400) for fast, always-fresh pages
 *
 * To add a new blog post:
 *   → Add a BlogPost object to src/lib/blog/posts.ts
 *   → Redeploy (or wait for ISR to kick in)
 */

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "@/app/ui/components/FallbackImage";
import Link from "next/link";

import { getBlogPost, getAllBlogSlugs } from "@/lib/blog/posts";
import { siteConfig } from "@/lib/config/metadata";
import { getBaseUrl } from "@/lib/utils/utils";
import { SEOBreadcrumbs } from "@/app/ui/components/seo/SEOLinks";

import BestListTemplate from "@/app/ui/components/blog/BestListTemplate";
import PriceGuideTemplate from "@/app/ui/components/blog/PriceGuideTemplate";
import HowToTemplate from "@/app/ui/components/blog/HowToTemplate";
import ComparisonTemplate from "@/app/ui/components/blog/ComparisonTemplate";
import type {
  BestListContent,
  PriceGuideContent,
  HowToContent,
  ComparisonContent,
} from "@/lib/blog/types";

// ── ISR: re-validate every 24 hours ──────────────────────────────────────────
export const revalidate = 86400;

// ── Pre-build all known slugs at deploy time ─────────────────────────────────
export function generateStaticParams() {
  return getAllBlogSlugs().map((slug) => ({ slug }));
}

// ── Dynamic Metadata ──────────────────────────────────────────────────────────
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) {
    return { title: "Post Not Found | QTick Blog" };
  }

  const baseUrl = getBaseUrl();
  const canonicalUrl = `${baseUrl}/blog/${post.slug}`;
  const ogImage = post.coverImage || siteConfig.defaultOgImage.url;

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: post.title,
      description: post.description,
      url: canonicalUrl,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt || post.publishedAt,
      authors: [post.author || "QTick Editorial"],
      images: [{ url: ogImage, width: 1200, height: 630, alt: post.title }],
      siteName: siteConfig.name,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [ogImage],
      creator: siteConfig.twitterHandle,
    },
    robots: { index: true, follow: true },
  };
}

// ── Page Component ────────────────────────────────────────────────────────────
export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) notFound();

  const baseUrl = getBaseUrl();
  const canonicalUrl = `${baseUrl}/blog/${post.slug}`;
  const ogImage = post.coverImage || siteConfig.defaultOgImage.url;

  // ── Breadcrumb crumbs ──────────────────────────────────────────────────────
  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Blog", href: "/blog" },
    { label: post.title, href: `/blog/${post.slug}` },
  ];

  // ── JSON-LD Schemas ────────────────────────────────────────────────────────

  // Article schema — tells Google this is editorial content
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    image: ogImage,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    author: {
      "@type": "Organization",
      name: post.author || "QTick Editorial",
      url: baseUrl,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: { "@type": "ImageObject", url: siteConfig.schema.logo },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
  };

  // WebPage schema
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: post.title,
    description: post.description,
    url: canonicalUrl,
    inLanguage: "en-IN",
    isPartOf: { "@type": "WebSite", url: baseUrl, name: siteConfig.name },
  };

  // FAQPage schema — derived from post content if faqs are present
  const faqs =
    post.content.type !== "best-list" &&
      post.content.type !== "price-guide" &&
      post.content.type !== "how-to" &&
      post.content.type !== "comparison"
      ? null
      : (post.content as any).faqs;

  const faqSchema =
    faqs && faqs.length > 0
      ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      }
      : null;

  // ── Published date formatting ──────────────────────────────────────────────
  const publishedDate = new Date(post.publishedAt).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <>
      {/* JSON-LD schemas */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <div className="bg-gray-50 min-h-screen pt-8 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">

          {/* ── Breadcrumb ── */}
          <SEOBreadcrumbs crumbs={crumbs} />

          {/* ── Article header ── */}
          <header className="mb-8 mt-4">
            {/* Category badge */}
            {post.category && (
              <Link
                href={post.categorySlug ? `/${post.categorySlug}` : "/blog"}
                className="inline-block text-xs font-semibold uppercase tracking-wide text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-full px-3 py-1 mb-4"
              >
                {post.category}
              </Link>
            )}

            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight mb-4">
              {post.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
              <span>By {post.author || "QTick Editorial"}</span>
              <span>·</span>
              <time dateTime={post.publishedAt}>{publishedDate}</time>
            </div>
          </header>

          {/* ── Cover image ── */}
          {post.coverImage && (
            <div className="relative w-full h-56 sm:h-72 md:h-96 rounded-2xl overflow-hidden mb-10 shadow-md">
              <img
                src={post.coverImage}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* ── Content template ── */}
          {post.content.type === "best-list" && (
            <BestListTemplate
              post={post}
              content={post.content as BestListContent}
            />
          )}
          {post.content.type === "price-guide" && (
            <PriceGuideTemplate
              post={post}
              content={post.content as PriceGuideContent}
            />
          )}
          {post.content.type === "how-to" && (
            <HowToTemplate
              post={post}
              content={post.content as HowToContent}
            />
          )}
          {post.content.type === "comparison" && (
            <ComparisonTemplate
              post={post}
              content={post.content as ComparisonContent}
            />
          )}

          {/* ── Footer nav back to blog ── */}
          <div className="mt-12 pt-6 border-t border-gray-200">
            <Link
              href="/blog"
              className="text-sm text-indigo-600 hover:underline"
            >
              ← Back to all guides
            </Link>
          </div>

        </div>
      </div>
    </>
  );
}
