import { ColorScheme, ReviewProps } from "@/types/BizInfo";
import React from "react";
import Rating from "@mui/material/Rating";
import { LeafyGreen, SettingsIcon, Star, Tag } from "lucide-react";
import { DDMM } from "@/lib/utils/utils";
import { ServiceSetting } from "../../icons/Icons";
import Image from "@/app/ui/components/FallbackImage";
import AppImages from "@/lib/config/AppImages";
import AppColor from "@/lib/config/AppColors";



export const OurReviewCard = ({bizData, review, colorScheme}) => {
  const getColorSchemeGradient = (colorScheme: ColorScheme) => {
    return {
      from: colorScheme.primaryBg || colorScheme.primary,
      to: colorScheme.primary
    };
  };

  const ratingColors = getColorSchemeGradient(colorScheme); 

  return (
    <div
      className="flex flex-col justify-between md:p-4
          border border-opacity-50 bg-clip-border
           hover:border-opacity-100 ease-in-out
          min-h-[160px] md:min-h-[190px]
          bg-white default-radius p-4 border-l-4
          shadow-md hover:shadow-xl transition-all duration-300"
      style={{ borderColor: colorScheme.primaryLight }}
    >
      <div className="flex flex-col">
        <div className="flex items-start gap-4 mb-2">
          <div
            className="w-9 h-9 rounded-full 
                flex items-center justify-center font-bold text-base flex-shrink-0"
            style={{
              backgroundImage: `linear-gradient(to bottom right, ${ratingColors.from}, ${ratingColors.to})`,
              color: colorScheme.onPrimary
            }}
          >
            {review.ratingValue.toFixed(1)}
          </div>
          <div className="flex-grow">
            <div className="flex justify-between items-center mt-1">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= review.ratingValue
                        ? "fill-amber-400 text-amber-400"
                        : "fill-gray-200 text-gray-200"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-gray-500">
                {DDMM(review.datePublished)}
              </span>
            </div>
          </div>
        </div>

        {review.reviewBody && (
          <p className="text-gray-600 text-sm leading-relaxed line-clamp-2 italic">
            {`"${review.reviewBody}"`}
          </p>
        )}
      </div>

      <div className="flex flex-col">
        <div className="marquee mb-2">
          <div className={`${(review.items?.length ?? 0) > 1 ? 'marquee-content': null} `}>
            {(review.items ?? []).map((service, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-2 mr-1 px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-md"
              >
                <ServiceSetting iconColor={colorScheme.primaryLight} />
                {service}
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-start gap-2">
          {review.avatar && ( 
            <Image
              src={review.avatar || AppImages.user_icon}
              alt={review.name}
              width={64}
              height={64}
              className="h-5 w-5 object-cover rounded-full"
            />
          )} 
          <span className="staff-sub-header text-sm">
            {review.name}
          </span>
        </div>
      </div>
    </div>
  );
};
