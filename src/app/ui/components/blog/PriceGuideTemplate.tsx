/**
 * PriceGuideTemplate — renders /blog/[service]-price-in-[city] style posts.
 *
 * Layout:
 *   H1 → Intro → Price table → Price factors → Tip box → Internal links → CTA → FAQ
 */

import Link from "next/link";
import type { BlogPost, PriceGuideContent } from "@/lib/blog/types";
import BlogCTA from "./BlogCTA";

interface Props {
  post: BlogPost;
  content: PriceGuideContent;
}

export default function PriceGuideTemplate({ post, content }: Props) {
  return (
    <article className="max-w-3xl mx-auto">
      {/* Intro */}
      <p className="text-lg text-gray-700 leading-relaxed mb-8">{content.intro}</p>

      {/* Price table */}
      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          {post.city ? `${post.category ?? "Service"} Prices in ${post.city}` : "Current Price Ranges"}
        </h2>
        <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-indigo-50 text-indigo-900 text-left">
                <th className="px-5 py-3 font-semibold">Service</th>
                <th className="px-5 py-3 font-semibold">Min Price</th>
                <th className="px-5 py-3 font-semibold">Max Price</th>
                {content.priceTable.some((r) => r.unit) && (
                  <th className="px-5 py-3 font-semibold">Unit</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {content.priceTable.map((row, i) => (
                <tr
                  key={i}
                  className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}
                >
                  <td className="px-5 py-3 font-medium text-gray-800">{row.service}</td>
                  <td className="px-5 py-3 text-gray-600">₹{row.minPrice.toLocaleString()}</td>
                  <td className="px-5 py-3 text-gray-600">₹{row.maxPrice.toLocaleString()}</td>
                  {content.priceTable.some((r) => r.unit) && (
                    <td className="px-5 py-3 text-gray-400 text-xs">{row.unit ?? ""}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Factors */}
      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">What Affects the Price?</h2>
        <ul className="space-y-3">
          {content.factors.map((factor, i) => (
            <li key={i} className="flex gap-3 text-gray-700">
              <span className="text-indigo-500 mt-0.5">•</span>
              <span>{factor}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Tip box */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-6 py-5 mb-10">
        <p className="font-semibold text-amber-800 mb-1">💡 Money-saving tip</p>
        <p className="text-amber-700 text-sm">{content.tip}</p>
      </div>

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
          <h3 className="text-lg font-semibold text-gray-700 mb-3">Explore More</h3>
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
