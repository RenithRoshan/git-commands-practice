'use client';
import { storeUserAction } from "@/lib/utils/utils";
import { BizMediaProps } from "@/types/BizMediaProps";
import { UserActionCode } from "@/types/UserAction";
import { Play, Pause } from "lucide-react";
import { useRef, useState } from "react";

export function VideoCard({
  index,
  reel,
  openModal,
  showPlayIcon = true,
}: {
  index: number;
  reel: BizMediaProps;
  openModal?: () => void;
  showPlayIcon?: boolean;
}) {
  const handleClick = () => {
    if (openModal) openModal();
  };

  const city = "Chennai"; 
  const businessName = "Business"; 

  const displayTags =
    reel?.tags?.length > 0
      ? reel.tags.slice(0, 2).concat(
          reel.tags.length > 2 ? [`+${reel.tags.length - 2}`] : []
        )
      : [];

  const altText = reel.alt 
    ? reel.alt 
    : `${businessName} – ${reel.tags?.[0] || "reel"} video in ${city} on QTick`;

  return (
    <article
      key={index}
      onClick={handleClick}
      className="group relative w-full aspect-[9/14] default-radius overflow-hidden bg-gray-100 cursor-pointer shadow-sm hover:shadow-md transition-all duration-300"
      role="button"
      tabIndex={0}
      aria-label={`Play reel ${index + 1} – ${reel.tags?.join(", ") || "business video"}`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      itemScope
      itemType="https://schema.org/VideoObject"
    >
      <video
        className="w-full h-full object-cover transform brightness-90 transition duration-300 group-hover:scale-[1.03] group-hover:brightness-110"
        poster={reel.thumbnail}
        preload="metadata"
        loop
        playsInline
        muted
        itemProp="thumbnailUrl"
      >
        {reel.url ? <source src={reel.url} type="video/mp4" /> : null}
        Your browser does not support the video tag.
      </video>

      {showPlayIcon && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <Play
            className="w-14 h-14 text-white bg-black/40 rounded-full p-3 backdrop-blur-sm transition-all duration-300 group-hover:scale-110"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Tags */}
      {displayTags?.length > 0 && (
        <div className="absolute bottom-2 left-2 flex flex-wrap gap-1">
          {displayTags.map((tag, i) =>
            tag ? (
              <span
                key={i}
                className="feature-badge text-xs"
                itemProp="keywords"
              >
                #{tag}
              </span>
            ) : null,
          )}
        </div>
      )}
    </article>
  );
};