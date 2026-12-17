"use client";

import { SearchCardGridProps } from "@/app/(routes)/search/components/SearchCardGrid";

import { Header } from "./Header";
import { Body } from "./Body";
import { Footer } from "./Footer";
import Link from "next/link";

export function GridCard({ result, onToggleFavourite }: SearchCardGridProps) {
  const location = result.landmark || result.location || "your city";

  return (
    <article
      className="w-full"
      role="article"
      aria-labelledby={`biz-title-${result.bizId}`}
      itemScope
      itemType="https://schema.org/LocalBusiness"
    >
      <Link href={`/${result.slugName}`} className="block">
        <div className="relative">
          <div className="grid-card hover:shadow-lg transition-shadow">
            <Header result={result} onToggleFavourite={onToggleFavourite} />

              <Body result={result} />

              <Footer result={result} />

            {/* Schema hidden fields */}
            <meta itemProp="url" content={`${typeof window !== 'undefined' ? window.location.origin : ''}/${result.slugName}`} />
            <meta itemProp="image" content={result.qlogo || result.banners?.[0] || ""} />
            <div itemProp="address" itemScope itemType="https://schema.org/PostalAddress">
             <meta itemProp="addressLocality" content={location} />
              <meta itemProp="addressRegion" content="Tamil Nadu" />
              <meta itemProp="addressCountry" content="IN" />
            </div>
            {result.phone && <meta itemProp="telephone" content={result.phone} />}
            {result.rating > 0 && (
              <div itemProp="aggregateRating" itemScope itemType="https://schema.org/AggregateRating">
                <meta itemProp="ratingValue" content={result.rating.toString()} />
                <meta itemProp="reviewCount" content={result.reviewCount?.toString() || "1"} />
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
