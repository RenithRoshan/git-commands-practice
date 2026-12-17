"use client";
import { ReviewVm } from "@/types/ReviewVm";
import { useRouter } from "next/navigation";
import { CheckCheck, Star } from "lucide-react";
import { useCallback } from "react";

interface ReviewDisplayProps {
  review: ReviewVm;
  type: "BK" | "BI";
}

export default function ExistingReview({ review, type }: ReviewDisplayProps) {
  const router = useRouter();

  const unAuth = review.reviewStatus === "UA" && review.bizInfo.urlHash;

  const handleAuthorize = useCallback(() => {
    if (review.bizInfo.urlHash) {
      router.push(`/review?h=${review.bizInfo.urlHash}&t=${type}`);
    }
  }, [router, review.bizInfo.urlHash, type]);

  return (
   <div className="mx-auto w-full rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-gray-700 text-sm font-semibold mb-4">
        {unAuth
          ? "Thanks, your rating is not authorized yet!"
          : "Thank you for your review!"}
      </p>

      <ReviewStars
        filledStars={review.filledStars}
        hasHalfStar={review.hasHalfStar}
      />

    {review.comments && (
  <p className="mb-4 text-[15.2px] font-medium leading-relaxed text-gray-800 break-words">
    {review.comments}
  </p>
)}

      {unAuth && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleAuthorize}
            className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm font-semibold text-primary shadow-sm hover:bg-gray-100/60 focus:outline-none btn-border-remove"
          >
            <CheckCheck className="w-5 h-5 text-gray-800" strokeWidth={2.5} />
            Authorize
          </button>
        </div>
      )}
      {review.reply && (
        <div className="mt-8 rounded-lg border-l-4 border-blue-600 bg-slate-50 p-5">
          <div className="mb-2 text-sm font-semibold text-blue-800">
            Reply from {review.bizInfo.name}:
          </div>
          <div className="text-gray-700 leading-relaxed">{review.reply}</div>
        </div>
      )}
    </div>
  );
}

function ReviewStars({ filledStars, hasHalfStar, size = 24 }) {
  return (
    <div className="flex gap-1 mb-2">
      {Array.from({ length: 5 }).map((_, i) => {
        const isFilled = i < filledStars;
        const isHalf = i === filledStars && hasHalfStar;

        return (
          <div key={i} className="relative">
            {/* Empty star */}
            <Star
              size={size}
              strokeWidth={1.4}
              className="text-gray-300 fill-gray-100"
            />

            {/* Full star */}
            {isFilled && (
              <Star
                size={size}
                strokeWidth={1.4}
                className="absolute inset-0 text-amber-400 fill-amber-400"
              />
            )}

            {/* Half star */}
            {isHalf && (
              <div className="absolute inset-0 w-1/2 overflow-hidden">
                <Star
                  size={size}
                  strokeWidth={1.4}
                  className="text-amber-400 fill-amber-400"
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
