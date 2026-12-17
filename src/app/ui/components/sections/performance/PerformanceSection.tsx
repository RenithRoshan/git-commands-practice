"use client";
import { BizInfo } from "@/types/BizInfo";
import React, { useState } from "react";
import { ChevronDown, Star } from "lucide-react";
import { Heart } from "lucide-react";
import { UserIcon, OfferIcon } from "../../icons/Icons";
import { CircleBackgroundIcon } from "@/lib/utils/CircleBackgroundIcon";
import { useBizData } from "@/context/BizProviderContext";
import Menu from "@mui/material/Menu";
import { RatingClient } from "../ReviewsSection/RatingClient";
import AppColor from "@/lib/config/AppColors";
import ProfileSectionCard from "@/app/(routes)/[slug]/ProfileSectionCard";

interface PerformanceSectionProps {
  id: string;
  bizData: BizInfo;
}

export default function PerformanceSection({
  id,
  bizData,
}: PerformanceSectionProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const bizDataService = useBizData();

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const onBgColor = bizData.business.profile.colorScheme.onPrimaryBg;
  const bgColor = bizData.business.profile.colorScheme.primaryBgLight;
  const borderColor = bizData.business.profile.colorScheme.primaryBgLightest;
  const valueLightText = bizData.business.profile.colorScheme.primaryLight;

  const { business } = bizData;
  const {
    ratingValue = 0,
    ratingCount = 0,
    description = "Description not available.",
    custType = "Customer Type",
    numberOfCustomers = 0,
    totalTimeServed = 0,
    priceCat = "",
    jobType = "Job Type",
    itemType = "Item Type ",
    agentType = "Agent Type ",
    bizTypeId = "",
    numberOfServices = 0,
  } = business;

  const currency = bizData?.business?.priceCat ?? "₹";

  const bizLikedCount =
    (bizDataService.bizInfo ?? bizData).analytics?.favCount ?? 0;

  const stats = [
    {
      visibility: ratingValue > 0,
      clickable: ratingValue > 0,
      icon: (
        <Star className="w-8 h-8 fill-current" style={{ color: onBgColor }} />
      ),
      value: ratingValue > 0 ? ratingValue.toFixed(1) : "New",
      valueColor: ratingValue > 0 ? onBgColor : valueLightText,
      label: ratingValue > 0 ? `${ratingCount} Ratings` : "To Be Rated",
      ariaLabel:
        ratingValue > 0
          ? `${ratingValue.toFixed(1)} stars from ${ratingCount} ratings`
          : "New business – awaiting ratings",
    },
    {
      visibility: numberOfCustomers > 0,
      icon: <UserIcon iconColor={onBgColor} />,
      value: numberOfCustomers,
      valueColor: onBgColor,
      label: custType,
      ariaLabel: `${numberOfCustomers} ${custType}`,
    },
    {
      visibility: true,
      icon: <OfferIcon iconColor={onBgColor} />,
      value: currency,
      valueColor: onBgColor,
      label: "Price Range",
      ariaLabel: `Price range: ${currency}`,
    },
    {
      visibility: true,
      icon: (
        <Heart className="w-8 h-8 fill-current" style={{ color: onBgColor }} />
      ),
      value: bizLikedCount,
      valueColor: onBgColor,
      label: "Likes",
      ariaLabel: `${bizLikedCount} people liked this business`,
    },
  ];

  const visibleStats = stats.filter((item) => item.visibility);

  return (
    <ProfileSectionCard id={id}>
      <div
        className={`grid grid-cols-2 
               md:grid-cols-[repeat(auto-fit,minmax(0,1fr))] 
               gap-4 default-radius ${visibleStats.length > 2 ? "sm:gap-6" : "sm:gap-[60px] sm:px-[60px]"}`}
        role="region"
        aria-label="Business performance statistics"
      >
        {visibleStats.map((item, i) => (
          <div
            key={i}
            onClick={item.clickable ? handleOpen : undefined}
            className={`btn-border-remove px-2 py-3 md:p-4 gap-2
          group relative flex flex-row items-center justify-center
          default-radius transition border-[0.1px]
          ${item.clickable ? "hover:shadow-md" : ""}
        `}
            style={{ backgroundColor: bgColor, borderColor: borderColor }}
            role={`${item.clickable ? "button" : undefined}`}
            tabIndex={item.clickable ? 0 : -1}
            aria-label={item.ariaLabel}
            onKeyDown={(e) => {
              if (item.clickable && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                handleOpen(e as any);
              }
            }}
          >
            <CircleBackgroundIcon
              colorScheme={bizData.business.profile.colorScheme}
              svgIcon={item.icon}
            />

            <div className="flex flex-col gap-0.5">
              <div className="flex items-center justify-center gap-1">
                <span
                  className="font-extrabold text-[16px] md:text-[20px] truncate leading-none"
                  title={String(item.value)}
                  style={{ color: item.valueColor }}
                >
                  {item.value}
                </span>
                {item.clickable && (
                  <ChevronDown className="w-3 h-3 md:w-4 md:h-4 shrink-0 transition-all duration-300 group-hover:drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]" style={{color: onBgColor}}/>
                )}
              </div>
              <span
                className="text-[12px] md:text-[14px] leading-none py-1"
                style={{color: onBgColor}}
                title={item.label}
              >
                {item.label}
              </span>
            </div>
          </div>
        ))}

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleClose}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
          transformOrigin={{ vertical: "top", horizontal: "center" }}
          aria-label="Detailed ratings breakdown"
        >
          <RatingClient bizData={bizData!} isDetailedView={false} />
        </Menu>
      </div>
    </ProfileSectionCard>
  );
}
