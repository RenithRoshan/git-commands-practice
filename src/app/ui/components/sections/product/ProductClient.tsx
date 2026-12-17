"use client";
import { CarouselSlide } from "@/app/ui/components/CarouselSlide";
import { ColorScheme, ProductProps, BizInfo } from "@/types/BizInfo";
import { useEffect, useState } from "react";
import React from "react";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import { ViewAllButton } from "../../shared/ViewAllButton";
import { OurProductCard } from "./ProductCard";
import {
  CustomLeftArrow,
  CustomRightArrow,
} from "../../shared/CarouselCustomArrows";
import { ProductCardSkeleton } from "./LoadingProductCard";
import { UserActionCode } from "@/types/UserAction";

export function ProductClient({
  bizData,
  colorScheme,
  products,
  loading,
  error,
}: {
  bizData: BizInfo;
  colorScheme: ColorScheme;
  products: any;
  loading: boolean;
  error: any;
}) {
  const businessName = bizData.name || bizData.ogTitle || "Business";
  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;

  const remainingCount = products.length;

  return (
    <>
      <article
        className="gd-carousel-wrapper"
        aria-label={`Products for ${businessName} in ${city}`}
      >
        {/* Skeleton Loader */}
        {loading && <ProductCardSkeleton itemCount={4} />}

        {/* Error State */}
        {!loading && error && (
          <div className="text-center py-10 text-red-500 text-sm">{error}</div>
        )}

        {/* Product Carousel */}
        {!loading && !error && (
          <CarouselSlide
            infinite={false}
            showDots={false}
            showArrows={products.length > 1}
            autoPlay={false}
            centerModes={false}
            customLeftArrow={<CustomLeftArrow />}
            customRightArrow={<CustomRightArrow />}
            desktopItems={4}
            itemClassName="pr-2"
          >
            {products.map((item: ProductProps, index: number) => (
              <>
                <OurProductCard
                  key={index}
                  product={item}
                  bizData={bizData}
                  colorScheme={colorScheme}
                />
              </>
            ))}
          </CarouselSlide>
        )}
      </article>
      {!loading && !error && (
        <div className="flex flex-row justify-center">
          <ViewAllButton
            customClass="mt-8"
            buttonText={"View All"}
            userAction={UserActionCode.PRODUCT_CC}
            ariaLabel={`View all ${remainingCount} products for ${businessName}`}
            remainingCount={remainingCount}
            routePath={`/${bizData.slug}/products`}
            colorScheme={colorScheme}
            bizId={bizData.bizId}
          />
        </div>
      )}
    </>
  );
}
