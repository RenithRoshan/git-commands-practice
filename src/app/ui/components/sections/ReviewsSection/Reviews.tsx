import { ReviewProps, BizInfo } from "@/types/BizInfo";
import { ReviewsClient } from "./ReviewsClient";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import ProfileSectionCard from "@/app/(routes)/[slug]/ProfileSectionCard";
import Head from "next/head";


export default function Reviews({id, bizData }: { id:string, bizData: BizInfo }) {
  const reviews: ReviewProps[] = bizData.reviews || [];
  const hasReviews = reviews.length > 0;

  const city = bizData.business.city || bizData.business.addressLocality || DEFAULT_LOCATION.city;
  const businessName = bizData.name || bizData.ogTitle || "Business";
  const category = bizData.bizType || "Business";

  if (!hasReviews) return null;

  return (
    <>
      <Head>
        <title>{`Ratings & Reviews – ${businessName} in ${city} | QTick`}</title>
        <meta
          name="description"
          content={`Read verified customer reviews & ratings for ${businessName} – ${category} in ${city}. See what people say about services, experience & quality.`}
        />
      </Head>

      <ProfileSectionCard
        id={id}
        customClass="scroll-mt-36"
        primaryTitle="OUR REVIEWS"
        secondaryTitle={`Ratings & Reviews of ${businessName} in ${city}`}
        aria-labelledby="review-header"
        itemScope
        itemType="https://schema.org/Review"
      >
        {" "}
        <ReviewsClient
          bizData={bizData}
          reviews={reviews}
          colorScheme={bizData.business.profile.colorScheme}
        />
      </ProfileSectionCard>
    </>
  );
}
