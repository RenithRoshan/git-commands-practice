import { BizInfo } from "@/types/BizInfo";
import React from "react";
import { ReelSection } from "./ReelSection";
import { ImagesSection } from "./ImagesSection";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import ProfileSectionCard from "@/app/(routes)/[slug]/ProfileSectionCard";

type Props = {
  id:string
  bizData: BizInfo;
};

export default function Gallery({id, bizData }: Props) {
  const hasImageContent = bizData.gallery.images.length > 0;
  const hasReelsContent = bizData.gallery.reels.length > 0;
  const hasAnyContent = hasImageContent || hasReelsContent;

  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;
  const businessName = bizData.name || bizData.ogTitle || "Business";

  if (!hasAnyContent) return null;

  return (
    <ProfileSectionCard
      id={id}
      customClass="scroll-mt-36"
      aria-labelledby="gallery-heading"
      itemScope
      itemType="https://schema.org/ImageGallery"
    >
      {" "}
      <div className="space-y-8 md:space-y-8">
        {hasImageContent && <ImagesSection bizData={bizData} />}
        <div className="border-t border-gray-100" />
        {hasReelsContent && <ReelSection bizData={bizData} />}

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ImageGallery",
              name: `Gallery of ${businessName} in ${city}`,
              description: `Photos and videos showcasing services at ${businessName} – verified local business on QTick`,
              url: typeof window !== "undefined" ? window.location.href : "",
              associatedMedia: [
                ...(bizData.gallery.images || []).map((img) => ({
                  "@type": "ImageObject",
                  url: img.url || img,
                  caption: `${businessName} – ${bizData.bizType || "business"} photo in ${city}`,
                  contentUrl: img.url || img,
                })),
                ...(bizData.gallery.reels || []).map((reel) => ({
                  "@type": "VideoObject",
                  url: reel.url,
                  thumbnailUrl: reel.thumbnail,
                  name: `${businessName} reel – ${bizData.bizType || "business"} video`,
                  description: `Video content from ${businessName} in ${city}`,
                  uploadDate: new Date().toISOString(),
                })),
              ],
            }),
          }}
        />
      </div>
    </ProfileSectionCard>
  );
}
