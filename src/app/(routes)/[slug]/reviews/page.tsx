import { ReviewProps, BizInfo } from "@/types/BizInfo";
import { cache } from "react";
import { getCurrentDateTime } from "@/lib/utils/helpers";
import ApiService from "@/lib/services/ApiService";
import AllReviewsClient from "./AllReviewsClient";
import { PaginationProps } from "@/types/PaginationProps";
import { viewAllReviews } from "@/lib/services/clientApi";
import { ViewAllReviewProps } from "@/types/ViewAllReviews";
import { generateReviewSchema } from "@/lib/utils/schema";

async function fetchData(slug: string): Promise<BizInfo> {
  console.log(
    `Reviews -${getCurrentDateTime()}- GET: /web/v2/queue/${slug} -> [slug] = ${slug}`
  );

  try {
    const bizData: BizInfo = await ApiService.getBizProfile(slug);
    return bizData;
  } catch (error) {
    console.error("Failed to fetch business profile data", error);
    throw new Error("Failed to fetch business data");
  }
}

const getData = cache(fetchData);


const BizProfileReviews = async ({
  params,
}: {
  params: Promise<{ slug: string }>;
}) => {
  try {
    const { slug } = await params;
    const bizData: BizInfo = await getData(slug);
    const title = "Reviews";
    const schemaData = generateReviewSchema(bizData);

    const reviews = bizData.reviews || [];
    const avgRating = reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.ratingValue, 0) / reviews.length).toFixed(1)
      : null;

    return (
      <>
        {schemaData && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
          />
        )}
        
        {/* 
          SEO Review Authority Signal:
          - Visually hidden from users using Tailwind's 'sr-only'.
          - Guaranteed to be parsed by Googlebot during the SSR Server render.
          - Proves to search engines via the raw HTML tree that QTick is the 
            authoritative platform hosting these reviews by explicitly binding 
            the <a> anchor, rating, and QTick brand name together. 
        */}
        {avgRating && reviews.length > 0 && (
          <div className="sr-only">
            <a href={`/${bizData.slug}/reviews`}>
              ⭐ {avgRating} ({reviews.length} Reviews on QTick)
            </a>
          </div>
        )}

        <AllReviewsClient bizData={bizData} />
      </>
    );
  } catch (error) {
    return (
      <div className="text-center py-4 flex items-center justify-center min-h-screen">
        <p>Failed to load business Reviews. Please try again later.</p>
      </div>
    );
  }
};

export default BizProfileReviews;
