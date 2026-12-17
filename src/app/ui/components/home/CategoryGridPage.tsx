"use client";
import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import Image from "next/image";
import { CategoriesItem } from "@/types/HomeViewModel";
import "swiper/css";
import "swiper/css/autoplay";
import Link from "next/link";
import { getBizTypeIcon, getBizTypeImage, getAllBusinessTypes } from "@/enums";
import { LucideIcon } from "lucide-react";
import { getBaseUrl, storeUserAction } from "@/lib/utils/utils";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import { UserActionCode } from "@/types/UserAction";

function ServiceCategoryCard({
  name,
  bizCount,
  enable,
  id,
  index,
  location,
}: any) {
  const IconComponent: LucideIcon = getBizTypeIcon(id);
  const BizTypeImageSrc: string = getBizTypeImage(id);

  const formattedCount =
    typeof bizCount === "number"
      ? bizCount <= 0
        ? "Listing Soon"
        : bizCount < 5
          ? `${bizCount} Listing${bizCount > 1 ? "s" : ""}`
          : bizCount < 10
            ? "5+ Listings"
            : bizCount < 100
              ? `${Math.floor(bizCount / 10) * 10}+ Listings`
              : bizCount < 1000
                ? `${Math.floor(bizCount / 100) * 100}+ Listings`
                : "1000+ Listings"
      : bizCount;

  return (
    <div className="moder-category group cursor-pointer">
      <div className="moder-categoryImage">
        <Image
          unoptimized
          src={BizTypeImageSrc}
          width={0}
          height={0}
          sizes="100vw"
          alt={`${name} in ${location} - ${formattedCount} listed`}
          priority={index < 6}
        />
        <div className="moder-categoryIcon">
          <IconComponent className="w-8 h-8" />
        </div>
      </div>
      <div className="moder-categoryContent text-center">
        <h3 className="whitespace-nowrap overflow-hidden text-ellipsis font-semibold">
          {/* font-semibold text-gray-800 text-sm md:text-base  */}
          {name}
        </h3>
        <Link
          onClick={() => storeUserAction(0, UserActionCode.HOT_CATEGORIES)}
          href={`/search?cat=${encodeURIComponent(name)}`}
          className="inline-block mt-2"
          title={`View all ${name} in ${location}`}
        >
          <span className="badge badge-xs rounded-full border-0 btn-shimmer">
            {formattedCount}
          </span>
        </Link>
      </div>
    </div>
  );
}

function CategoryGrid({
  bizTypes,
  location,
}: {
  bizTypes?: CategoriesItem[];
  location?: string;
}) {
  const bizTypeList = bizTypes || getAllBusinessTypes();

  return (
    <section
      className="home-section"
      id="category-grid-section"
      aria-labelledby="categories-heading"
    >
      <div className="container mx-auto px-4 pt-8">
        <div className="flex flex-wrap items-center justify-center ">
          <div className="secHeading-wrap w-full sm:w-11/12 lg:w-8/12 xl:w-7/12 text-center">
            <h2 id="categories-heading" className="sectionHeading">
              Hot & Trending <span className="text-primary">Categories</span>
            </h2>
            <p className="mt-3 ">
              Explore {bizTypeList.length}+ popular service categories with
              verified local providers
            </p>
          </div>
        </div>

        <Swiper
          slidesPerView={1}
          spaceBetween={30}
          modules={[Autoplay]}
          loop={true}
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          breakpoints={{
            640: { slidesPerView: 2 },
            770: { slidesPerView: 3 },
            1024: { slidesPerView: 4 },
            1280: { slidesPerView: 5 },
            1540: { slidesPerView: 6 },
          }}
          aria-label="Popular service categories carousel"
        >
          {bizTypeList.map((item, index) => (
            <SwiperSlide className="singleCategory" key={index}>
              <ServiceCategoryCard
                name={item.name}
                bizCount={item.bizCount}
                enable={item.enable}
                id={item.id}
                index={index}
              />
            </SwiperSlide>
          ))}
        </Swiper>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: `Popular Service Categories in ${location || DEFAULT_LOCATION.city}`,
              itemListElement: bizTypeList.map((item, i) => ({
                "@type": "ListItem",
                position: i + 1,
                item: {
                  "@type": "Service",
                  name: `${item.name} Services in ${location || DEFAULT_LOCATION.city}`,
                  url: `${getBaseUrl()}/search?cat=${encodeURIComponent(item.name)}`,
                },
              })),
            }),
          }}
        />
      </div>
    </section>
  );
}

export default CategoryGrid;
