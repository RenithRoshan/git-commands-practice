"use client";
import { AgentProps, BizInfo } from "@/types/BizInfo";
import { CarouselSlide } from "../../CarouselSlide";
import { StaffCard } from "./StaffCard";
import {
  CustomLeftArrow,
  CustomRightArrow,
} from "../../shared/CarouselCustomArrows";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import ProfileSectionCard from "@/app/(routes)/[slug]/ProfileSectionCard";

export default function BizStaff({
  id,
  bizData,
}: {
  id: string;
  bizData: BizInfo;
}) {
  const agents = bizData.agents || [];
  const hasAgents = agents.length > 0;

  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;
  const businessName = bizData.name || bizData.ogTitle || "Business";
  const category = bizData.bizType || "Business Services";

  if (!hasAgents) return null;

  return (
    <>
      <ProfileSectionCard
        id={id}
        aria-labelledby="staffs-heading"
        itemScope
        itemType="https://schema.org/Organization"
        primaryTitle="OUR TEAM"
        secondaryTitle={`Expert Staff at ${businessName} in ${city}`}
      >
        {" "}
        <article
          className="gd-carousel-wrapper"
          aria-label={`Team members and staff of ${businessName} in ${city}`}
        >
          <CarouselSlide
            showDots={true}
            showArrows={false}
            autoPlay={false}
            centerModes={false}
            className="p-0 m-0"
            desktopItems={5}
            mobileItems={2}
            itemClassName="mb-8"
          >
            {agents.map((item: AgentProps, index: number) => (
              <StaffCard
                key={index}
                agentType={bizData.business.agentType}
                agent={item}
                colorScheme={bizData.business.profile.colorScheme}
                businessName={businessName}
                city={city}
              />
            ))}
          </CarouselSlide>
        </article>
      </ProfileSectionCard>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            "@id": typeof window !== "undefined" ? window.location.href : "",
            name: businessName,
            employee: agents.map((agent: AgentProps) => ({
              "@type": "Person",
              name: agent.name,
              jobTitle: bizData.business.agentType || "Staff Member",
              image: agent.image || "",
              worksFor: {
                "@type": "LocalBusiness",
                name: businessName,
                address: {
                  "@type": "PostalAddress",
                  streetAddress: bizData.business.streetAddress || "",
                  addressLocality: city,
                  addressRegion: bizData.business.state,
                  postalCode: bizData.business.postalCode,
                  addressCountry: bizData.business.addressCountry,
                },
              },
            })),
          }),
        }}
      />
    </>
  );
}