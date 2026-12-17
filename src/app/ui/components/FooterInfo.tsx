"use client";
import React, { useEffect, useState } from "react";
import { BookMarkButton } from "./BusinessCard/Grid/Header/BookMarkButton";
import { LucideIcon } from "lucide-react";
import ShareButtonWithTooltip from "./ShareButtonWithTooltip";
import Image from "@/app/ui/components/FallbackImage";
import { UserActionCode } from "@/types/UserAction";

type FooterInfoProps = {
  name: string;
  categoryIcon: LucideIcon;
  category: string;
  slug: string;
  showFavIcon: boolean;
  favCount?: number;
  offerid?: number;
  favourite: boolean;
  onToggleFav: any;
  campId?: number;
  type: "offer" | "biz";
};

export default function FooterInfo({
  name,
  categoryIcon,
  category,
  slug,
  showFavIcon = true,
  favCount,
  offerid,
  favourite,
  onToggleFav,
  campId,
  type,
}: FooterInfoProps) {
  const [isSharing, setIsSharing] = useState(false);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/${slug}${campId ? `?cb=${campId}` : ""}`
      : "";

  return (
    <div
      className={`footer-info ${
        offerid ? "" : "px-4 py-3 bg-white border-t border-gray-100"
      }`}
      aria-label={`Business info: ${name} in ${category}`}
    >
      {/* Category Info (Left) */}
      <div className="row-VCenter">
        <div className="category-icon">
          {categoryIcon &&
            (typeof categoryIcon === "string" ? (
              <Image
                src={categoryIcon}
                alt={`${category} category icon`}
                className="w-4 h-4"
              />
            ) : (
              React.createElement(categoryIcon as React.ElementType, {
                className: "w-4 h-4 text-black",
                "aria-hidden": "true",
              })
            ))}
        </div>
        <span className="category-title line-clamp-1">{category}</span>
      </div>

      {/* Action Buttons (Right) */}
      <div className="flex items-center">
        {showFavIcon && (
          <BookMarkButton
            userAction={
              type == "offer"
                ? UserActionCode.OFFER_HLIKE
                : UserActionCode.BIZ_HLIKE
            }
            customContainerClass="mr-2"
            viewType="grid"
            absolute={false}
            slug={slug}
            offerId={offerid}
            favourite={favourite}
            onToggleFav={onToggleFav}
            textColor="text-gray-500"
          />
        )}
        <ShareButtonWithTooltip
          title={name}
          message={`Check out ${name}!`}
          shareUrl={shareUrl}
          isSharing={isSharing}
          userAction={
            type == "offer"
              ? UserActionCode.OFFER_HSHARE
              : UserActionCode.BIZ_HSHARE
          }
        />
      </div>
    </div>
  );
}
