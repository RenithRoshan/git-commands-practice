"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { ReviewUsText } from "./Rate&ReviewUsText";
import { StarRating } from "./StarRatingUI";

export interface ReviewVmMinimal {
  hasReview: boolean;
  bizInfo: {
    name: string;
    logo?: string;
  };
  overallRating?: number;
}
interface FloatingReviewProps {
  reviewData?: ReviewVmMinimal | null;
  reviewPagePath: string;
  forceVisible?: boolean;
  pointsValue?: number | null;
}

export default function FloatingReview({
  reviewData,
  reviewPagePath,
  forceVisible = false,
  pointsValue = null,
}: FloatingReviewProps) {
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(forceVisible);
  const [hasBeenClosed, setHasBeenClosed] = useState(false);

  const shouldShow = (!reviewData?.hasReview || forceVisible) && !hasBeenClosed;

  useEffect(() => {
    if (!shouldShow || forceVisible) return;

    return () => {};
  }, [shouldShow, forceVisible]);

  if (!shouldShow) return null;

  return (
    <>
      {isVisible && (
        <div
          className="
            sticky p-4 bottom-0 z-50
            w-full max-w-xl mx-auto
            pb-3 sm:pb-4
            pointer-events-auto
            font-sans text-base font-normal not-italic normal-case tracking-normal leading-normal
           
           
          "
        >
          <div
            className="
              relative flex flex-col items-center text-center
              bg-gradient-to-b from-amber-50 to-white
              border border-amber-200/70
              rounded-2xl 
              overflow-hidden
              px-5 pt-5 pb-4 gap-3
            "
          >
             
            <ReviewUsText earnPoints={pointsValue} className="text-sm md:text-base px-4" />
            <div className="bg-white rounded-full px-4 py-2 shadow-sm border border-amber-100">
              <StarRating reviewPagePath={reviewPagePath} starSize={32} />
            </div>
            <p className="text-[11px] text-gray-400">Tap a star to rate</p>
          </div>
        </div>
      )}
    </>
  );
}
