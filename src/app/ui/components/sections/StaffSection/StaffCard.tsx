import React from "react";
import Image from "@/app/ui/components/FallbackImage";
import { AgentProps, ColorScheme } from "@/types/BizInfo";
import Card from "@mui/material/Card";
import AppColor from "@/lib/config/AppColors";
import { RatingCard } from "../../ratingComponents/RatingCard";
import { reduceOpacity, toTitleCase } from "@/lib/utils/helpers";
import { ImgContainer } from "../../ImgContainer";

interface StaffCardProps {
  agentType: string;
  agent: AgentProps;
  colorScheme: ColorScheme;
  businessName?: string;  
  city: string;         
}

export const StaffCard = ({
  agentType,
  agent,
  colorScheme,
  businessName = "Business",  
  city ,          
}: StaffCardProps) => {
  const textColor = colorScheme.onPrimaryBg;
  const cardBgColor = colorScheme.primaryBgVeryLight;
  const backgroundColor = colorScheme.primaryBgLightest;
  const imgTextColor = colorScheme.onPrimaryBg;

  const agentName = agent.name;
  const nameFirstLetter: string =
    agentName.length > 0 ? agentName.substring(0, 2).toUpperCase() : "";

  return (
    <article
      className="flex flex-col items-center gap-3 py-4 mr-4 rounded-2xl"
      style={{ backgroundColor: cardBgColor }}
      role="article"
      aria-labelledby={`staff-name-${agent.name?.replace(/\s+/g, '-') || 'staff'}`}
      itemScope
      itemType="https://schema.org/Person"
    >
      {/* Avatar */}
      {agent.image?.length > 0 ? (
        <div className="relative">
          <ImgContainer
            className="overflow-hidden rounded-2xl h-[88px] w-[88px] ring-2 ring-offset-2 ring-white"
            imgClassName="h-full w-full object-cover"
            src={agent.image}
            alt={`${agent.name} – ${agentType} at ${businessName} in ${city}`}
            color={`${imgTextColor}`}
            borderColor={cardBgColor}
            backgroundColor={backgroundColor}
            placeHolderStr={nameFirstLetter}
          />
        </div>
      ) : (
        <div
          className="h-[88px] w-[88px] rounded-2xl ring-2 ring-offset-2 ring-white 
          flex items-center justify-center text-3xl font-bold"
          aria-hidden="true"
          style={{
            backgroundColor: backgroundColor,
            color: imgTextColor,
          }}
        >
          {agent.name?.charAt(0) || "?"}
        </div>
      )}

      <div className="flex flex-col items-center text-center gap-0.5">
        <h3
          id={`staff-name-${agent.name?.replace(/\s+/g, '-') || 'staff'}`}
          className="staff-header text-base font-medium"
          style={{ color: textColor }}
          itemProp="name"
        >
          {toTitleCase(agent.name || "Staff Member")}
        </h3>
        <p 
          className="staff-sub-header text-sm"
          itemProp="jobTitle"
        >
          {agentType}
        </p>
      </div>

      <div className="flex flex-row">
        <RatingCard rating={agent.ratingValue} colorScheme={colorScheme} />
      </div>

      <meta itemProp="worksFor" content={businessName} />
      <meta itemProp="addressLocality" content={city} />
    </article>
  );
};