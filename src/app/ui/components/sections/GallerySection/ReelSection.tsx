"use client";
import { BizInfo } from "@/types/BizInfo";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { storeUserAction } from "@/lib/utils/utils";
import { UserActionCode } from "@/types/UserAction";
import { SectionHeaderV2 } from "../../sectionHeader/SectionHeader";
import Modal from "./ImageViewer/Modal";
import { BizMediaProps } from "@/types/BizMediaProps";
import { getGridColumnCount } from "./ImagesSection";
import { VideoCard } from "./VideoCard";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import { ViewAllButton } from "../../shared/ViewAllButton";
import { getCurrentDateTime } from "@/lib/utils/helpers";

export const ReelSection = ({ bizData }: { bizData: BizInfo }) => {
  const router = useRouter();
  const [visibleCount, setVisibleCount] = useState(12);
  const [localReelsData, setReelsData] = useState(bizData.gallery.reels);
  const [showReelDialog, setShowReelDialog] = useState(false);
  const [selectedReelIndex, setSelectedReel] = useState<number>(0);

  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;
  const businessName = bizData.name || bizData.ogTitle || "Business";

   useEffect(() => {
      const sortedReels = [...bizData.gallery.reels].sort((a, b) => {
        return new Date(b.updatedOn??getCurrentDateTime).getTime() - new Date(a.updatedOn??getCurrentDateTime).getTime();
      });
  
      setReelsData(sortedReels);
    }, [bizData.gallery.reels]);

  useEffect(() => {
    const updateVisibleCount = () => {
      const cols = getGridColumnCount();
      const max = 15;
      const adjusted = Math.floor(max / cols) * cols;
      setVisibleCount(adjusted);
    };

    updateVisibleCount();
    window.addEventListener("resize", updateVisibleCount);
    return () => window.removeEventListener("resize", updateVisibleCount);
  }, []);

  const openReelDialogHandler = (reel: BizMediaProps, idx: number) => {
    setSelectedReel(idx);
    setShowReelDialog(true);
  };

  const closeReelDialogHandler = () => {
    setShowReelDialog(false);
    setSelectedReel(0);
  };

  const visibleReels = localReelsData.slice(0, visibleCount);
  const hasMore = visibleCount < localReelsData.length;
  const remainingCount = localReelsData.length - visibleCount;

  if (localReelsData.length === 0) return null;

  return (
    <section className="relative flex flex-col" aria-labelledby="reels-heading">
      <SectionHeaderV2
        primaryTitle="Reels"
        secondaryTitle={`Video Reels from ${businessName} in ${city}`}
      />

      <div className="flex flex-col gap-8">
        <div
          className="gallery-grid-template"
          role="list"
          aria-label="Business video reels"
        >
          {visibleReels.map((reel: BizMediaProps, index) => (
            <article
              key={index}
              className="default-radius overflow-hidden"
              role="listitem"
            >
              <VideoCard
                index={index}
                reel={reel}
                showPlayIcon={true}
                openModal={() => openReelDialogHandler(reel, index)}
              />
            </article>
          ))}
        </div>

        {hasMore && (
          <ViewAllButton
            buttonText={"View All"}
            userAction={UserActionCode.REELS_CC}
            customClass={"self-center"}
            ariaLabel={`View all ${remainingCount} additional reels of ${businessName}`}
            remainingCount={remainingCount}
            routePath={`${bizData.seoSchema.id}/reels`}
            colorScheme={bizData.business.profile.colorScheme}
            bizId={bizData.bizId}
          />
        )}
      </div>

      {showReelDialog && (
        <Modal
          bizId={bizData.bizId}
          media={bizData.gallery.reels}
          onClose={closeReelDialogHandler}
          itemIndex={selectedReelIndex}
        />
      )}

      {/* Hidden schema for reels (helps Google show video carousel) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "VideoGallery",
            name: `Reels from ${businessName} in ${city}`,
            description: `Video content showcasing services at ${businessName} – verified local business on QTick`,
            url: typeof window !== "undefined" ? window.location.href : "",
            associatedMedia: (bizData.gallery.reels || []).map((reel) => ({
              "@type": "VideoObject",
              name: `${businessName} reel`,
              description: reel.alt || `Video from ${businessName}`,
              thumbnailUrl: reel.thumbnail,
              contentUrl: reel.url,
              uploadDate: new Date().toISOString(),
            })),
          }),
        }}
      />
    </section>
  );
};
