import { SearchCardGridProps } from "@/app/(routes)/search/components/SearchCardGrid";

import RatingBadge from "../../../rating-badge";

export function RatingInfo({ result }: SearchCardGridProps) {
  return (
    <div 
      className="flex items-center gap-1 lg:gap-2"
      itemProp="aggregateRating" 
      itemScope 
      itemType="https://schema.org/AggregateRating"
    >
      {result.rating > 0 && <RatingBadge rating={result.rating.toFixed(1)} />}
      {result.reviewCount > 0 ? (
        <>
          <span className="text-sm text-black">
            {`${result.reviewCount} Reviews`}
          </span>
          <meta itemProp="ratingValue" content={result.rating.toString()} />
          <meta itemProp="reviewCount" content={result.reviewCount.toString()} />
          <meta itemProp="bestRating" content="5" />
          <meta itemProp="worstRating" content="1" />
        </>
      ) : (
        <span className="text-sm font-semibold text-white py-1 px-2 bg-primary rounded-md">
          New
        </span>
      )}
    </div>
  );
}