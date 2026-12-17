"use client";

import AppColor from "@/lib/config/AppColors";
import { ImgContainer } from "../../ImgContainer";
import { Testimonial } from "./types";
import { useState } from "react";
import { storeUserAction } from "@/lib/utils/utils";
import { UserActionCode } from "@/types/UserAction";

interface TestimonialCardProps {
  id: number;
  testimonial: Testimonial;
}

export default function TestimonialCard({
  id,
  testimonial,
}: TestimonialCardProps) {
  const { name, businessName, designation, videoUrl, date, punchLine } =
    testimonial;

  const reviewerRole = `${name} • ${designation}`;
  const hasVideo = !!videoUrl;
  const hasPunchLine = !!punchLine;

  const [testimonialVideoSrc, setTestimonialVideoSrc] = useState(
    `${videoUrl}?autoplay=0&controls=1&modestbranding=1&rel=0&playsinline=1`,
  );

  const handleTestimonialClick = () => {
    storeUserAction(0, UserActionCode.H_TESTIMONIAL);
    setTestimonialVideoSrc(
      `${videoUrl}?autoplay=1&controls=1&modestbranding=1&rel=0&playsinline=1`,
    );
  };

  return (
    <div
      className=""
      itemScope
      itemType="https://schema.org/Review"
      aria-labelledby={`testimonial-title-${id}`}
    >
      <div
        className={`
          w-full bg-gray-100 rounded-xl p-5 sm:p-6 md:p-7 
          flex flex-col 
          hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300
          h-full
        `}
      >
        {hasPunchLine && (
          <p className="text-primary font-semibold text-lg italic mb-5 md:mb-7 border-l-4 border-primary pl-4 md:pl-5 py-1 leading-tight">
            {`"${punchLine}"`}
          </p>
        )}

        <div className="flex-grow mb-6 md:mb-8 w-full overflow-hidden rounded-lg border border-gray-200 shadow-sm bg-black/5">
          {hasVideo ? (
            <div className="relative w-full aspect-[16/9]">
              <iframe
                className="absolute inset-0 w-full h-full"
                src={testimonialVideoSrc}
                title={`Video testimonial from ${name} - ${businessName}`}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
              />
              {!testimonialVideoSrc.includes("autoplay=1") && (
                <div
                  className="absolute inset-0 z-10 cursor-pointer"
                  onClick={handleTestimonialClick}
                />
              )}
            </div>
          ) : (
            <div className="w-full aspect-[16/9] flex items-center justify-center bg-gray-200/70 text-gray-500 text-sm italic">
              Video coming soon
            </div>
          )}
        </div>

        <div className="flex flex-col items-center pt-4 border-t border-gray-200/60 mt-auto">
          <div className="text-center">
            <p
              className="font-semibold text-gray-900 text-base "
              itemProp="name"
            >
              {businessName}
            </p>
            <p
              className="text-sm md:text-base text-gray-600 mt-1"
              itemProp="jobTitle"
            >
              {reviewerRole}
            </p>
            {date && (
              <p className="text-xs text-gray-500 mt-2">
                {new Date(date).toLocaleDateString("en-IN", {
                  month: "short",
                  year: "numeric",
                })}
              </p>
            )}
          </div>

          {date && (
            <meta
              itemProp="datePublished"
              content={new Date(date).toISOString()}
            />
          )}
        </div>
      </div>
    </div>
  );
}
