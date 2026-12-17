/**
 * BestListTemplate — renders /blog/best-[category]-in-[city] style posts.
 *
 * Layout:
 *   H1 → Cover image → Intro → What to look for → Live search results → Internal links → CTA
 */

import Link from "next/link";
import type { BlogPost, BestListContent } from "@/lib/blog/types";
import BlogCTA from "./BlogCTA";

interface Props {
  post: BlogPost;
  content: BestListContent;
}

export default function BestListTemplate({ post, content }: Props) {
  return (
    <article className="max-w-3xl mx-auto">
      {/* Intro paragraph */}
      <p className="text-lg text-gray-700 leading-relaxed mb-8">{content.intro}</p>

      {/* What makes a great provider */}
      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          What to Look for in a {post.category ?? "Business"}
        </h2>
        <ul className="space-y-3">
          {content.highlights.map((point, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex-shrink-0 mt-1 w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold">
                {i + 1}
              </span>
              <span className="text-gray-700">{point}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* CTA */}
      <BlogCTA
        city={post.city}
        citySlug={post.citySlug}
        category={post.category}
        categorySlug={post.categorySlug}
      />

      {/* Internal links */}
      {content.internalLinks.length > 0 && (
        <section className="my-10">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">
            Explore More
          </h3>
          <div className="flex flex-wrap gap-2">
            {content.internalLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-indigo-700 border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 rounded-full px-4 py-1.5 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* FAQ */}
      {content.faqs && content.faqs.length > 0 && (
        <section className="my-10">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">FAQs</h2>
          <div className="space-y-5">
            {content.faqs.map((faq, i) => (
              <div key={i} className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                <h3 className="font-semibold text-gray-800 mb-2">{faq.question}</h3>
                <p className="text-gray-600 text-sm">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
