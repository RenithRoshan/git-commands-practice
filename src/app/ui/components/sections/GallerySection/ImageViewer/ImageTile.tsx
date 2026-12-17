'use client';

import { storeUserAction } from "@/lib/utils/utils";
import { BizMediaProps } from "@/types/BizMediaProps";
import { UserActionCode } from "@/types/UserAction";
import Image from "@/app/ui/components/FallbackImage";
import { Play } from "lucide-react";
import { shimmer, toBase64 } from "@/lib/utils/shimmer";
import { useState } from "react";

const ImageTile = ({
  image,
  index,
  openModal,
  isReelThumbNail = false,
  imageTileClass,
  city,
  bizId,
  masonry = false,
}: {
  image: BizMediaProps;
  index: number;
  openModal?: () => void;
  isReelThumbNail?: boolean;
  imageTileClass?: string;
  city?: string;
  bizId: number;
  masonry?: boolean;
}) => {
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  if (!image) return null;

  const handleClick = () => {
    if (openModal) {
      openModal();     
    }
  };

  const businessName = "Business";

  const displayTags =
    image.tags?.length <= 2
      ? image.tags
      : [image.tags[0], image.tags[1], `+${image.tags.length - 2}`];

  const imgSrc = isReelThumbNail ? image.thumbnail : image.url;

  const altText = image.alt
    ? image.alt
    : `${businessName} – ${
        image.tags?.[0] || "gallery"
      } photo in ${city} on QTick`;

  return (
    <article
      key={index}
      onClick={handleClick}
      className={`group relative cursor-zoom-in overflow-hidden default-radius bg-gray-100 ${
        masonry ? "" : "aspect-square"
      } ${imageTileClass ?? ""}`}
      role="button"
      tabIndex={0}
      aria-label={`View larger version of gallery image ${index + 1}`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      itemScope
      itemType="https://schema.org/ImageObject"
    >
      <div className="relative">
        <Image
          loading="eager"
          decoding="sync"
          src={imgSrc}
          alt={altText}
          className={
            masonry
              ? "w-full h-auto object-cover transform brightness-90 transition will-change-auto group-hover:scale-[1.03] hover:brightness-110 rounded-sm"
              : imageTileClass ??
                "w-full h-full object-cover transform brightness-90 transition will-change-auto group-hover:scale-[1.03] hover:brightness-110 rounded-sm"
          }
          width={720}
          height={480}
          quality={95}
          itemProp="contentUrl"
          placeholder="blur"
          blurDataURL={
            image.preview ||
            image.thumbnail ||
            `data:image/svg+xml;base64,${toBase64(shimmer(720, 480))}`
          }
          onLoadingComplete={() => setIsImageLoaded(true)}
        />

        {!isImageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/10">
            <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>

      {/* Tags Overlay */}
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

      {/* Hover Overlay */}
      <div
        className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition"
        aria-hidden="true"
      />
    </article>
  );
};

export default ImageTile;