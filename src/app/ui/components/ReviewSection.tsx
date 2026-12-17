"use client";
import { ArrowRight, Edit2, Star } from "lucide-react";
import Link from "next/link";
import { computeReviewVmFromBill } from "@/lib/utils/computeReviewVm";
import { BillData } from "@/types/BillDataVM";
import { cn } from "@/lib/utils/utils";

interface ReviewSectionProps {
  bill: BillData;
}

export function ReviewSection({ bill }: ReviewSectionProps) {
  const rating = bill.review?.overalRating ?? 0;
  const hasReview = rating > 0 || !!bill.review?.comment;

  const filled = Math.floor(rating);
  const half = rating % 1 >= 0.5;

  const reviewVm = computeReviewVmFromBill(bill);
  const hasReply = !!bill.review?.reply;

  return (
    <section className="w-full flex justify-center px-4 ">
      <div
        className="
          w-full
          max-w-[500px]
          bg-white
          shadow-2xl
          rounded-2xl
          p-5 sm:p-6
        "
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="text-base sm:text-lg font-semibold tracking-tight">
            Your Review
          </h3>

          <Link
            href={{
              pathname: "/review",
              query: { vm: JSON.stringify(reviewVm) },
            }}
            className={cn(
              "text-sm font-medium text-indigo-600 hover:text-indigo-700",
              "flex items-center gap-1.5 transition-colors",
              "hover:underline active:text-indigo-800",
            )}
          >
            {hasReview ? "Edit review" : "Write a review"}
            {hasReview ? (
              <Edit2 className="h-4 w-4" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
          </Link>
        </div>

        {hasReview ? (
          <div className="space-y-4">

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                {Array(5)
                  .fill(0)
                  .map((_, i) => {
                    const isFilled = i < filled;
                    const isHalf = i === filled && half;

                    return (
                      <Star
                        key={i}
                        className={cn(
                          "h-5 w-5 sm:h-6 sm:w-6 transition-colors",
                          isFilled || isHalf
                            ? "fill-amber-400 text-amber-400"
                            : "text-gray-200 stroke-gray-300",
                        )}
                        strokeWidth={isFilled || isHalf ? 0 : 1.5}
                      />
                    );
                  })}
              </div>

              <span className="text-lg sm:text-xl font-bold text-gray-800">
                {rating.toFixed(1)}
              </span>
            </div>


            {bill.review.comment && (
              <blockquote className="text-gray-700 text-sm sm:text-[15px] leading-relaxed italic border-l-4 border-gray-300 pl-4">
                {bill.review.comment}
              </blockquote>
            )}


            {hasReply && (
              <div className="text-xs sm:text-sm text-gray-600 bg-gray-50 rounded-lg px-4 py-3">
                <span className="font-medium text-gray-800">
                  Business reply:
                </span>{" "}
                {bill.review.reply}
              </div>
            )}
          </div>
        ) : (
          <div className="py-6 text-center text-gray-500 text-sm">
            You haven&apos;t left a review for this bill yet.
          </div>
        )}
      </div>
    </section>
  );
}
