/**
 * ComparisonTemplate — renders /blog/[optionA]-vs-[optionB] style posts.
 *
 * Layout:
 *   H1 → Intro → Comparison table → Verdict → Internal links → CTA → FAQ
 */

import Link from "next/link";
import type { BlogPost, ComparisonContent } from "@/lib/blog/types";
import BlogCTA from "./BlogCTA";

interface Props {
  post: BlogPost;
  content: ComparisonContent;
}

export default function ComparisonTemplate({ post, content }: Props) {
  return (
    <article className="max-w-3xl mx-auto">
      {/* Intro */}
      <p className="text-lg text-gray-700 leading-relaxed mb-8">{content.intro}</p>

      {/* Comparison table */}
      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          {content.optionA} vs {content.optionB} — Side by Side
        </h2>
        <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="bg-gray-100 px-5 py-3 font-semibold text-gray-600 w-1/3">
                  Feature
                </th>
                <th className="bg-indigo-600 text-white px-5 py-3 font-semibold w-1/3">
                  {content.optionA}
                </th>
                <th className="bg-blue-500 text-white px-5 py-3 font-semibold w-1/3">
                  {content.optionB}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {content.rows.map((row, i) => (
                <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  <td className="px-5 py-3 font-medium text-gray-700">{row.feature}</td>
                  <td className="px-5 py-3 text-gray-700">{row.optionA}</td>
                  <td className="px-5 py-3 text-gray-700">{row.optionB}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Verdict */}
      <section className="mb-10">
        <div className="bg-green-50 border border-green-200 rounded-xl px-6 py-5">
          <p className="font-semibold text-green-800 mb-2">🏆 Our Verdict</p>
          <p className="text-green-700">{content.verdict}</p>
        </div>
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
