"use client";
import { useState } from "react";
import { VideoCard } from "@/app/ui/components/sections/GallerySection/VideoCard";
import { UserActionCode } from "@/types/UserAction";
import { storeUserAction } from "@/lib/utils/utils";
import Modal from "@/app/ui/components/sections/GallerySection/ImageViewer/Modal";
import { BizMediaProps } from "@/types/BizMediaProps";

export function BizReelsClient({
  bizId,
  reels,
}: {
  bizId: number;
  reels: BizMediaProps[];
}) {
  const [showReelDialog, setShowReelDialog] = useState(false);
  const [selectedReelIndex, setSelectedReel] = useState<number>(0);

  const openReelDialogHandler = (img: BizMediaProps, idx: number) => {
    setSelectedReel(idx);
    setShowReelDialog(true);
  };

  const closeReelDialoglHandler = () => {
    setShowReelDialog(false);
    setSelectedReel(0);
  };

  return (
    <div className="pb-1 px-4">
      <div className="my-8 gap-4 md:gap-8 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 max-w-full">
        {reels.length > 0 &&
          reels.map((reel, index) => (
            <div key={index} className="overflow-hidden rounded-lg">
              <VideoCard
                key={index}
                index={index}
                reel={reel}
                openModal={() => openReelDialogHandler(reel, index)}
              />
            </div>
          ))}
      </div>

      {/* Example modal */}
      {showReelDialog && (
        <Modal
          bizId={bizId}
          media={reels}
          onClose={() => {
            closeReelDialoglHandler();
          }}
          itemIndex={selectedReelIndex}
        />
      )}
    </div>
  );
}
