"use client";

/**
 * FaqAccordion — Mangomint-style numbered accordion for the homepage FAQ section.
 *
 * Design:
 * - Each row shows: number + question + +/− toggle
 * - Collapsed rows have a clean bordered appearance
 * - Expanded row pops with a soft lavender card containing answer + image
 * - Smooth height/opacity transition on open/close
 * - Only one item open at a time
 */

import { useState } from "react";

interface FaqItem {
  question: string;
  answer: string;
  /** Optional image to show on the right when expanded */
  image?: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What is QTick?",
    answer:
      "QTick is a local business discovery and booking platform that helps you find verified services like salons, spas, restaurants, and clinics across India and Singapore. Compare offerings, read authentic reviews, and book appointments — all in one place.",
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=500&q=80",
  },
  {
    question: "How do I find local businesses near me?",
    answer:
      "Enter your city or area in the search bar, choose a category (e.g., Salon, Clinic), and browse verified providers near you. You can also use your GPS to auto-detect your location for instant local results.",
    image:
      "https://images.unsplash.com/photo-1526948531399-320e7e40f0ca?w=500&q=80",
  },
  {
    question: "Can I book services online with QTick?",
    answer:
      "Yes! Simply find the business you like, click Book, and choose your time slot. QTick also supports virtual queuing — join a queue remotely and arrive only when it's your turn.",
    image:
      "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=500&q=80",
  },
  {
    question: "Which cities does QTick support?",
    answer:
      "QTick supports major cities across Tamil Nadu (Chennai, Coimbatore, Madurai, Trichy, and more) as well as Singapore. We're expanding rapidly — if your city isn't listed yet, it's coming soon!",
  },
  {
    question: "Is QTick free to use?",
    answer:
      "Absolutely. Discovering businesses, reading reviews, and booking appointments is completely free for consumers. Business owners can list their profiles and manage queues through our paid plans.",
  },
];

export default function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(1); // Open second item by default (like Mangomint)

  const toggle = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      className="bg-gray-50 py-16 border-t"
      id="faq-section"
      aria-labelledby="faq-heading"
    >
      <div className="container mx-auto px-4 max-w-4xl">
        <h2
          id="faq-heading"
          className="text-3xl font-bold mb-4 text-center text-gray-900"
        >
          Frequently Asked Questions
        </h2>
        <p className="text-center text-gray-500 mb-10 text-sm">
          Everything you need to know about QTick
        </p>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;

            return (
              <div
                key={idx}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                  isOpen
                    ? "border-transparent shadow-lg"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                {/* ── Row header ── */}
                <button
                  onClick={() => toggle(idx)}
                  aria-expanded={isOpen}
                  className={`w-full flex items-center gap-4 px-6 py-5 text-left transition-colors ${
                    isOpen
                      ? "bg-indigo-50 rounded-t-2xl"
                      : "bg-white hover:bg-gray-50 rounded-2xl"
                  }`}
                >
                  {/* Number badge */}
                  <span
                    className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                      isOpen
                        ? "bg-indigo-500 text-white"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {idx + 1}
                  </span>

                  {/* Question */}
                  <span
                    className={`flex-1 font-semibold text-base transition-colors ${
                      isOpen ? "text-indigo-900" : "text-gray-800"
                    }`}
                  >
                    {item.question}
                  </span>

                  {/* +/− icon */}
                  <span
                    className={`flex-shrink-0 w-7 h-7 rounded-full border flex items-center justify-center text-lg font-light transition-all duration-300 ${
                      isOpen
                        ? "border-indigo-300 text-indigo-500 rotate-45"
                        : "border-gray-300 text-gray-400"
                    }`}
                    aria-hidden="true"
                  >
                    +
                  </span>
                </button>

                {/* ── Expanded body ── */}
                <div
                  className={`grid transition-all duration-300 ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="bg-indigo-50 px-6 pt-2 pb-8 rounded-b-2xl">
                      <div className="flex flex-col md:flex-row gap-6 items-start">
                        {/* Answer text */}
                        <p className="flex-1 text-gray-700 leading-relaxed text-sm md:text-base">
                          {item.answer}
                        </p>

                        {/* Optional illustrative image */}
                        {item.image && (
                          <div className="flex-shrink-0 w-full md:w-56 lg:w-64 rounded-xl overflow-hidden shadow-md">
                            <img
                              src={item.image}
                              alt={item.question}
                              className="w-full h-36 object-cover"
                              loading="lazy"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
