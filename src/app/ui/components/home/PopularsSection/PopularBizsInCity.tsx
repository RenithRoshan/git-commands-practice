"use client";
import React, { useCallback, useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import Image from "@/app/ui/components/FallbackImage";
import { MapPin, BadgeCheck, BadgeIndianRupee, LucideIcon } from "lucide-react";
import { getBizTypeIcon } from "@/enums";
import { Featured } from "../../BusinessCard/Common/Featured";
import { BizStatus } from "../../BusinessCard/Common/BizStatus";
import AppImages from "@/lib/config/AppImages";
import FooterInfo from "../../FooterInfo";
import { ExplorePopular, ExplorePopularProps } from "@/types/HomeViewModel";
import RatingBadge from "../../rating-badge";
import LoadingPopularState from "./LoadingPopularState";
import "swiper/css";
import "swiper/css/autoplay";
import Link from "next/link";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import { storeUserAction } from "@/lib/utils/utils";
import { UserActionCode } from "@/types/UserAction";
import { BizCardModel } from "@/types/BizCardModel";

type PopularBizCardProps = {
  imageSrc: string;
  avatarSrc: string;
  name: string;
  //icon: string;
  location: string;
  phone: string;
  priceRange: string;
  isVerified: boolean;
  status: string;
  isFeatured: boolean;
  category: string;
  categoryIcon: LucideIcon;
  slug: string;
  rating: number;
  favourite: boolean;
  favCount: number;
  onToggleFav: () => void;
  index: number;
};

function PopularBizCard({
  imageSrc,
  avatarSrc,
  name,
  location,
  phone,
  priceRange,
  isVerified,
  status,
  isFeatured,
  category,
  categoryIcon,
  slug,
  rating,
  favourite,
  favCount,
  onToggleFav,
  index,
}: PopularBizCardProps) {
  return (
    <Link
      href={`/${slug}`}
      onClick={() => storeUserAction(0, UserActionCode.BIZ_HVISIT)}
    >
      <div className="popular-city-card">
        <div className="top-section">
          <Image
            src={imageSrc || AppImages.noBizLogo}
            alt={`${name} – ${category} business in ${location}`}
            fill
            className="object-cover rounded-xl"
            priority={index < 3}
          />

          <div className="image-gradient"></div>

          <div className="badge-section">
            <div className="row-VCenter gap-2">
              <BizStatus status={status} />
              {priceRange && <span className="price-badge">{priceRange}</span>}
              {isFeatured && <Featured />}
            </div>

            {rating !== 0 && <RatingBadge rating={rating.toFixed(1)} />}
          </div>

          <div className="absolute bottom-0 left-4 right-4">
            <div className="flex items-center gap-3 mb-4">
              <Image
                src={avatarSrc}
                alt={`${name} logo – ${category} in ${location}`}
                width={48}
                height={48}
                className="w-12 h-12 rounded-full border-4 border-white/40 shadow-lg bg-gray-100"
                priority={index < 3}
              />
              <div className="flex-1">
                <p className="text-lg font-semibold text-white flex items-center drop-shadow-lg mb-0.5">
                  {name}
                  {isVerified && (
                    <BadgeCheck className="w-5 h-5 text-white ml-2 fill-green-500" />
                  )}
                </p>

                <p className="text-white text-sm font-semibold flex items-start mb-1 line-clamp-1 whitespace-pre-wrap">
                  <MapPin className="w-4 h-4 text-white" />
                  {" " + location}
                </p>
              </div>
            </div>
          </div>
        </div>

        <FooterInfo
          type="biz"
          favCount={favCount}
          name={name}
          categoryIcon={categoryIcon}
          category={category}
          slug={slug}
          showFavIcon={true}
          favourite={favourite}
          onToggleFav={onToggleFav}
        />
      </div>
    </Link>
  );
}

function PopularBizsInCity({
  isLoading,
  popularList,
  location,
  sectionTitle = "Popular Listings In",
  sectionSubTitle = "Explore Hot & Popular Business Listings",
}: ExplorePopularProps) {
  const [localPopularList, setPopularList] =
    useState<BizCardModel[]>(popularList);

  useEffect(() => {
    setPopularList(popularList);
  }, [popularList]);

  const toggleFavourite = useCallback((slug: string) => {
    setPopularList((prev) =>
      prev.map((popular) =>
        popular.slugName === slug ? popular.toggleFavourite() : popular,
      ),
    );
  }, []);

  return (
    <section id="popular-city-grid-section" className="home-section">
      <div className="container">
        <div className="flex flex-wrap items-center justify-center">
          <div className="w-full md:w-11/12 lg:w-4/5 xl:w-7/12">
            <div className="secHeading-wrap text-center">
              <h2 className="sectionHeading">
                {sectionTitle}{" "}
                <span className="text-primary">
                  {location || DEFAULT_LOCATION.city}
                </span>
              </h2>
              <p>{sectionSubTitle}</p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <LoadingPopularState />
        ) : (
          <>
            {localPopularList.length > 0 ? (
              <Swiper
                slidesPerView={1}
                spaceBetween={30}
                modules={[Autoplay]}
                loop={true}
                autoplay={{ delay: 5000, disableOnInteraction: false }}
                breakpoints={{
                  770: { slidesPerView: 2 },
                  1280: { slidesPerView: 3 },
                  1540: { slidesPerView: 4 },
                }}
                className="p-0 m-0"
              >
                {localPopularList.map((item, index) => (
                  <SwiperSlide key={item.slugName} className="mb-4 mt-2">
                    <PopularBizCard
                      imageSrc={
                        item.profileImages.length > 0
                          ? item.profileImages[0]
                          : item.banners.length > 0
                            ? item.banners[0]
                            : AppImages.noBizLogo
                      }
                      avatarSrc={
                        item.qlogo.length > 0 ? item.qlogo : AppImages.noBizLogo
                      }
                      name={item.name}
                      location={item.landmark}
                      phone={item.phone}
                      priceRange={item.priceCat}
                      isVerified={true}
                      status={item.status}
                      isFeatured={true}
                      category={item.bizType}
                      categoryIcon={
                        getBizTypeIcon(item.bizTypeId) || BadgeIndianRupee
                      }
                      slug={item.slugName}
                      rating={item.rating}
                      favourite={item.favourite}
                      onToggleFav={() => toggleFavourite(item.slugName)}
                      favCount={item.favCount}
                      index={index}
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <span className="flex justify-center text-sm text-gray-400">
                {`No popular data available in ${location}`}
              </span>
            )}
          </>
        )}
      </div>

      {!isLoading && localPopularList.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: `Popular Businesses in ${location || DEFAULT_LOCATION.city}`,
              itemListElement: localPopularList.map((item, i) => ({
                "@type": "ListItem",
                position: i + 1,
                item: {
                  "@type": "LocalBusiness",
                  name: item.name,
                  url:
                    typeof window !== "undefined"
                      ? `${window.location.origin}/${item.slugName}`
                      : `/${item.slugName}`,
                  image: item.banners?.[0] || item.qlogo || "",
                  address: {
                    "@type": "PostalAddress",
                    addressLocality:
                      location || item.landmark || DEFAULT_LOCATION.city,
                  },
                  telephone: item.phone || "",
                  priceRange: item.priceCat || "$$",
                  aggregateRating:
                    item.rating > 0
                      ? {
                          "@type": "AggregateRating",
                          ratingValue: item.rating,
                          reviewCount: item.reviewCount,
                        }
                      : undefined,
                },
              })),
            }),
          }}
        />
      )}
    </section>
  );
}

export default PopularBizsInCity;
