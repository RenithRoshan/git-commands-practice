"use client";

import { SearchCardGridProps } from "@/app/(routes)/search/components/SearchCardGrid";

import { Hero } from "./Hero";
import { Body } from "./Body";
import Link from "next/link";

export function ListCard({ result, onToggleFavourite }: SearchCardGridProps) {
  const location = result.landmark || result.location || "your city";
  const category = result.bizType || "business services";

  return (
    <article
      className="block"
      role="article"
      aria-labelledby={`biz-title-${result.bizId}`}
      itemScope
      itemType="https://schema.org/LocalBusiness"
    >
      <Link href={`/${result.slugName}`}>
        <div className="rounded-xl bg-white shadow-sm hover:shadow-lg transition-all border border-gray-100">
          <div className="flex flex-row-reverse items-stretch justify-start">

              <Hero result={result} onToggleFavourite={onToggleFavourite} customClass={"hidden md:block"}/>
              
            
              <Body result={result} />

              <meta
                itemProp="url"
                content={`${typeof window !== "undefined" ? window.location.origin : ""}/${result.slugName}`}
              />
              <meta
                itemProp="image"
                content={result.qlogo || result.banners?.[0] || ""}
              />
              <div
                itemProp="address"
                itemScope
                itemType="https://schema.org/PostalAddress"
              >
                <meta itemProp="addressLocality" content={location} />
                <meta itemProp="addressRegion" content="Tamil Nadu" />
                <meta itemProp="addressCountry" content="IN" />
              </div>
              {result.phone && (
                <meta itemProp="telephone" content={result.phone} />
              )}
              {result.rating > 0 && (
                <div
                  itemProp="aggregateRating"
                  itemScope
                  itemType="https://schema.org/AggregateRating"
                >
                  <meta
                    itemProp="ratingValue"
                    content={result.rating.toString()}
                  />
                  <meta
                    itemProp="reviewCount"
                    content={result.reviewCount?.toString() || "1"}
                  />
                  <meta itemProp="bestRating" content="5" />
                  <meta itemProp="worstRating" content="1" />
                </div>
              )}
            </div>
         
        </div>
      </Link>
    </article>
  );
}
