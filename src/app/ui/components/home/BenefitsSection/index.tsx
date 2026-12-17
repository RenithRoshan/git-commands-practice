"use client";

import iconMap, { storeUserAction } from "@/lib/utils/utils";
import { BenefitsSectionProps } from "./types";
import { IconFeature } from "../../shared/IconFeature";
import { UserActionCode } from "@/types/UserAction";
import { useState } from "react";

export default function BenefitsSection({
  title,
  subtitle,
  benefits,
  videoUrl,
}: BenefitsSectionProps) {
  const [videoSrc, setVideoSrc] = useState<string | null>(null);

  // Derive the autoplay URL once
  const autoplayUrl = videoUrl
    ? videoUrl + (videoUrl.includes("?") ? "&" : "?") + "autoplay=1"
    : null;

  const handleFirstClick = () => {
    storeUserAction(0, UserActionCode.MARKETING_VIDEO);
    setVideoSrc(autoplayUrl);
  };
  return (
    <section
      className={`home-section`}
      id={title}
      aria-labelledby="benefits-heading"
    >
      <div className="container mx-auto text-center">
        <div className="secHeading-wrap text-center">
          <h2 id="benefits-heading" className="sectionHeading">
            {title}
          </h2>
          <p>{subtitle}</p>
        </div>

        <div
          className={`grid ${videoUrl ? "md:grid-cols-2" : "md:grid-cols-1"} gap-12 items-center`}
        >
          {/* UI: 4-column grid layout on large screens for 4 benefit cards (Grow Your Business) */}
          <div
            className={`grid ${videoUrl ? "sm:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-4"} gap-8 mb-12`}
          >
            {benefits.map((item, index) => {
              const IconComponent = iconMap[item.icon];

              return (
                <IconFeature
                  key={index}
                  icon={
                    IconComponent ? (
                      <IconComponent
                        // UI: Added group-hover:text-white and transition to ensure visibility on card hover
                        className="h-8 w-8 text-primary group-hover:text-white transition-colors duration-300"
                        aria-hidden="true"
                      />
                    ) : (
                      <div className="h-8 w-8" />
                    )
                  }
                  title={item.title}
                  description={item.description}
                />
              );
            })}
          </div>

          {videoUrl && (
            <div className="relative w-full h-0 pb-[56.25%] rounded-2xl overflow-hidden shadow-lg mb-8">
              <iframe
                className="absolute top-0 left-0 w-full h-full"
                src={videoSrc ?? videoUrl}
                title="Video explaining benefits of listing your business on our local directory"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                loading="lazy"
              />
              {!videoSrc && (
                <div
                  className="absolute inset-0 z-10 cursor-pointer"
                  onClick={handleFirstClick}
                />
              )}
            </div>
          )}
        </div>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: "Key Benefits of Our Platform",
              itemListElement: benefits.map((benefit, i) => ({
                "@type": "ListItem",
                position: i + 1,
                item: {
                  "@type": "Service",
                  name: benefit.title,
                  description: benefit.description,
                },
              })),
            }),
          }}
        />
      </div>
    </section>
  );
}
