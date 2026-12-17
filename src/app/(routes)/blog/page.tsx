/**
 * /blog — Blog Index Page
 *
 * Lists all blog posts in a card grid with type badges and cover images.
 * Auto-populates from the central registry in src/lib/blog/posts.ts.
 * ISR: revalidates every 24 hours.
 *
 * To add a new post — just add it to posts.ts. It will appear here automatically.
 */

import Link from "next/link";
import type { Metadata } from "next";
import { BLOG_POSTS } from "@/lib/blog/posts";
import { siteConfig } from "@/lib/config/metadata";
import { SEOBreadcrumbs } from "@/app/ui/components/seo/SEOLinks";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Guides & Tips | QTick Blog",
  description:
    "Expert guides on local services — haircut prices, how to choose a spa, best beauty parlours and more. Powered by QTick.",
  alternates: { canonical: `${siteConfig.url}/blog` },
  openGraph: {
    title: "Guides & Tips | QTick Blog",
    description:
      "Expert guides on local services — haircut prices, how to choose a spa, best beauty parlours, and more.",
    url: `${siteConfig.url}/blog`,
    type: "website",
    siteName: siteConfig.name,
  },
  robots: { index: true, follow: true },
};

// Colour + label per post type
const TYPE_META: Record<string, { label: string; color: string }> = {
  "best-list":   { label: "Best List",    color: "bg-amber-100 text-amber-700" },
  "price-guide": { label: "Price Guide",  color: "bg-green-100 text-green-700" },
  "how-to":      { label: "How-To Guide", color: "bg-indigo-100 text-indigo-700" },
  comparison:    { label: "Comparison",   color: "bg-rose-100 text-rose-700" },
};

export default function BlogIndexPage() {
  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Blog", href: "/blog" },
  ];

  return (
    <div className="bg-gray-50 min-h-screen pt-10 pb-16">
      <div className="container mx-auto px-4 max-w-5xl">

        {/* Breadcrumb */}
        <SEOBreadcrumbs crumbs={crumbs} />

        {/* Header */}
        <div className="text-center mb-12 mt-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-500 mb-2">
            QTick Guides
          </p>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Expert Guides for Local Services
          </h1>
          <p className="text-gray-500 max-w-xl mx-auto">
            Honest guides on prices, how-tos, and comparisons — so you make better
            decisions when booking local services.
          </p>
        </div>

        {/* Post grid — auto-built from BLOG_POSTS registry */}
        <div className="grid gap-6 md:grid-cols-2">
          {[...BLOG_POSTS].reverse().map((post) => {
            const typeMeta = TYPE_META[post.content.type] ?? {
              label: post.content.type,
              color: "bg-gray-100 text-gray-600",
            };

            return (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all overflow-hidden"
              >
                {/* Cover image */}
                {post.coverImage && (
                  <div className="h-44 overflow-hidden">
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                )}

                {/* Card body */}
                <div className="p-5">
                  {/* Type badge */}
                  <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full mb-3 ${typeMeta.color}`}>
                    {typeMeta.label}
                  </span>

                  <h2 className="text-base font-bold text-gray-900 group-hover:text-indigo-700 transition-colors leading-snug mb-2">
                    {post.title}
                  </h2>

                  <p className="text-sm text-gray-500 line-clamp-2">{post.description}</p>

                  <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
                    <span>
                      {new Date(post.publishedAt).toLocaleDateString("en-IN", {
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <span className="text-indigo-500 font-medium group-hover:underline">
                      Read →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

      </div>
    </div>
  );
}
