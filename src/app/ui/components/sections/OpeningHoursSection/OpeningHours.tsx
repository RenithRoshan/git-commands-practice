"use client";
import React from "react";
import { BizInfo, OpeningHoursProps } from "@/types/BizInfo";
import { getBizOperStatus, MasterQStatus } from "@/enums";
import { BizStatus } from "../../BusinessCard/Common/BizStatus";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import ProfileSectionCard from "@/app/(routes)/[slug]/ProfileSectionCard";

export default function OpeningHours({ bizData }: { bizData: BizInfo }) {
  const openingHours: OpeningHoursProps[] =
    bizData?.openingHours?.length > 0
      ? bizData.openingHours
      : [
          { day: "Monday", startTime: "8:00 AM", endTime: "10:00 PM" },
          { day: "Tuesday", startTime: "8:00 AM", endTime: "10:00 PM" },
          { day: "Wednesday", startTime: "8:00 AM", endTime: "10:00 PM" },
          { day: "Thursday", startTime: "8:00 AM", endTime: "10:00 PM" },
          { day: "Friday", startTime: "8:00 AM", endTime: "10:00 PM" },
          { day: "Saturday", startTime: "8:00 AM", endTime: "10:00 PM" },
          { day: "Sunday", startTime: "8:00 AM", endTime: "10:00 PM" },
        ];

  const countryCode = String(bizData.business.addressCountry ?? "");
  const lastOpenStr = String(bizData.business.lastOpen ?? "");
  const workDays = Number(bizData.business.workDays ?? 0);
  const openTime = String(bizData.business.openTime ?? "");
  const closeTime = String(bizData.business.closeTime ?? "");
  let status = String(bizData.business.status ?? MasterQStatus.Closed);

  status = getBizOperStatus(
    status,
    countryCode,
    workDays,
    openTime,
    closeTime,
    lastOpenStr,
  );

  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;
  const businessName = bizData.name || bizData.ogTitle || "Business";

  return (
    <>
      {" "}
      <ProfileSectionCard
        id="openingHours"
        aria-labelledby="opening-hours-heading"
        itemScope
        itemType="https://schema.org/LocalBusiness"
      >
        {" "}
        <>
          {" "}
          <h2 id="opening-hours-heading" className="sr-only">
            Opening Hours for {businessName} in {city}
          </h2>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold">Opening Hours</h3>
            <BizStatus status={status} />
          </div>
          <hr className="h-0.5 bg-gray-200 border-0 my-2" />
          <ul
            className="divide-y divide-gray-100"
            role="list"
            aria-label="Weekly opening hours schedule"
          >
            {openingHours.map((item, index) => (
              <li
                key={index}
                className="flex items-start justify-between gap-2 py-3 transition-colors"
                itemScope
                itemType="https://schema.org/OpeningHoursSpecification"
              >
                <span className="text-xs font-medium items-start text-left" itemProp="dayOfWeek">
                  {item.day}
                </span>
                <span
                  className="text-xs font-normal items-end text-right tracking-wide"
                  itemProp="opens"
                >
                  {item.endTime
                    ? `${item.startTime} - ${item.endTime}`
                    : "Closed"}
                </span>

                {/* Hidden schema fields */}
                <meta itemProp="opens" content={item.startTime} />
                <meta itemProp="closes" content={item.endTime || "Closed"} />
              </li>
            ))}
          </ul>
        </>{" "}
      </ProfileSectionCard>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            "@id": typeof window !== "undefined" ? window.location.href : "",
            name: businessName,
            address: {
              "@type": "PostalAddress",
              streetAddress: bizData.business.streetAddress || "",
              addressLocality: city,
              addressRegion: bizData.business.state,
              postalCode: bizData.business.postalCode,
              addressCountry: bizData.business.addressCountry,
            },
            openingHoursSpecification: openingHours.map((h) => ({
              "@type": "OpeningHoursSpecification",
              dayOfWeek: h.day,
              opens: h.startTime,
              closes: h.endTime || "Closed",
            })),
          }),
        }}
      />
    </>
  );
}
