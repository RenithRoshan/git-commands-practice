import { QnaProps, BizInfo } from "@/types/BizInfo";
import FQASClient from "./FQAClient";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import ProfileSectionCard from "@/app/(routes)/[slug]/ProfileSectionCard";

export default function FQASection({
  id,
  bizData,
}: {
  id:string,
  bizData: BizInfo;
}) {
  const qna = bizData?.qna ?? [];
  const hasFaqs = qna.length > 0;

  const city = bizData.business.city || bizData.business.addressLocality || DEFAULT_LOCATION.city;
  const businessName = bizData.name || bizData.ogTitle || "Business";
  const category = bizData.bizType || "Business Services";

  if (!hasFaqs) return null;

  return (
    <>
      <ProfileSectionCard
        id={id}
        customClass="scroll-mt-36"
        primaryTitle="OUR FAQs"
        secondaryTitle={`Frequently Asked Questions about ${businessName} in ${city}`}
      >
        {" "}
        <FQASClient
          bizId={bizData.bizId}
          qna={qna}
          colorScheme={bizData.business.profile.colorScheme}
        />
      </ProfileSectionCard>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: qna.map((item: QnaProps) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: item.answer || "",
              },
            })),
          }),
        }}
      />
    </>
  );
}