import AppColor from "@/lib/config/AppColors";
import { ColorScheme } from "@/types/BizInfo";
import React from "react";
import { Star } from "lucide-react";

export const RatingCard = ({ rating, colorScheme }: { rating: number; colorScheme: ColorScheme }) => {
  const displayRating = rating > 0 ? rating.toFixed(1) : "New";

  return (
    <div 
      className="flex flex-row items-center gap-1"
      role="img"
      aria-label={`Rating: ${displayRating} out of 5 stars`}
    >
      <div
        className="flex items-center rounded-md py-0.5 px-1.5"
        style={{
          background: `${colorScheme.primary}`,
          color: `${colorScheme.onPrimary}`,
        }}
      >
        <Star 
          className="w-3 h-3 mr-1 fill-current" 
          aria-hidden="true" 
        />
        <span className="text-xs font-bold">
          {displayRating}
        </span>
      </div>
    </div>
  );
};