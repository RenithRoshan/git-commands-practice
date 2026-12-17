"use client";

import { EventsNewsProps } from "./types";
import Image from "@/app/ui/components/FallbackImage";
import Link from "next/link";

export default function EventsNewsSection({
  items,
  sectionTitle = "Events & News",
  sectionSubtitle = "Stay updated with the latest promotions and news",
}: EventsNewsProps) {
  return (
    <section className="home-section" aria-labelledby="news-events-heading">
      <div className="container mx-auto text-center">
        <div className="secHeading-wrap">
          <h2 id="news-events-heading" className="sectionHeading">
            {sectionTitle}
          </h2>
          <p>{sectionSubtitle}</p>
        </div>

        {/* 
          Events & News Grid:
          Refactored to 4-column layout (lg:grid-cols-4) to present items in a 
          compact, professional row. Each article includes semantic <time> and 
          JSON-LD metadata for optimized search engine discovery.
        */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item, idx) => (
            <article
              key={idx}
              className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full hover:shadow-md transition-shadow"
            >
              {item.image && (
                <div className="relative h-32">
                  <Image
                    src={item.image}
                    alt={`${item.title} – ${item.date || "Latest"} event or news from QTick Biz Profile`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    priority={idx < 4}
                  />
                </div>
              )}

              <div className="p-4 flex flex-col flex-1 text-left">
                {item.date && (
                  <time 
                    dateTime={new Date(item.date).toISOString()} 
                    className="text-[10px] font-semibold text-indigo-500 uppercase tracking-wider mb-1 block"
                  >
                    {item.date}
                  </time>
                )}
                
                <h3 className="text-base font-bold mb-1.5 line-clamp-2 text-gray-900 leading-tight">
                  {item.title}
                </h3>
                
                <p className="text-xs text-gray-600 flex-1 line-clamp-3 leading-relaxed">
                  {item.description}
                </p>
                
                {item.link && (
                  <Link
                    href={item.link}
                    className="mt-3 inline-flex items-center text-[11px] font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
                    aria-label={`Read more about ${item.title}`}
                  >
                    READ MORE <span className="ml-1">→</span>
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Schema.org for News / Events */}
      {items.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: "Latest Business Events & News",
              itemListElement: items.map((item, i) => {
                const isEvent = item.title.toLowerCase().includes("event") || item.title.toLowerCase().includes("workshop");
                return {
                  "@type": "ListItem",
                  position: i + 1,
                  item: isEvent ? {
                    "@type": "Event",
                    name: item.title,
                    description: item.description,
                    startDate: item.date ? new Date(item.date).toISOString() : undefined,
                    url: item.link || window.location.href,
                    image: item.image || "",
                    location: {
                      "@type": "Place",
                      name: "Madurai, Tamil Nadu", 
                      address: {
                        "@type": "PostalAddress",
                        addressLocality: "Madurai",
                        addressRegion: "Tamil Nadu",
                        addressCountry: "IN"
                      }
                    }
                  } : {
                    "@type": "NewsArticle",
                    headline: item.title,
                    description: item.description,
                    datePublished: item.date ? new Date(item.date).toISOString() : undefined,
                    url: item.link || window.location.href,
                    image: item.image || "",
                    publisher: {
                      "@type": "Organization",
                      name: "QTick Biz Profile"
                    }
                  }
                };
              })
            })
          }}
        />
      )}
    </section>
  );
}