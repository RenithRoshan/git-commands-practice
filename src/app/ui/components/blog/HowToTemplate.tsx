/**
 * HowToTemplate — renders /blog/how-to-[topic] style posts.
 *
 * Layout:
 *   H1 → Intro → Numbered steps → Tips box → Internal links → CTA → FAQ
 */

import Link from "next/link";
import type { BlogPost, HowToContent } from "@/lib/blog/types";
import BlogCTA from "./BlogCTA";

interface Props {
  post: BlogPost;
  content: HowToContent;
}

export default function HowToTemplate({ post, content }: Props) {
  return (
    <article className="max-w-3xl mx-auto">
      {/* Intro */}
      <p className="text-lg text-gray-700 leading-relaxed mb-8">{content.intro}</p>

      {/* Numbered steps */}
      <section className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Step-by-Step Guide
        </h2>
        <div className="space-y-6">
          {content.steps.map((step, i) => (
            <div key={i} className="flex gap-5">
              {/* Step number circle */}
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
                  {i + 1}
                </div>
              </div>
              {/* Step content */}
              <div className="pt-1.5">
                <h3 className="font-semibold text-gray-900 text-lg mb-1">
                  {step.title}
                </h3>
                <p className="text-gray-600">{step.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tips */}
      {content.tips && content.tips.length > 0 && (
        <section className="mb-10">
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6">
            <h3 className="font-semibold text-indigo-800 mb-3">
              ✨ Pro Tips
            </h3>
            <ul className="space-y-2">
              {content.tips.map((tip, i) => (
                <li key={i} className="flex gap-2 text-indigo-700 text-sm">
                  <span>→</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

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
