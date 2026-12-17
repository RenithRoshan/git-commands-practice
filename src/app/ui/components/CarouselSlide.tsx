'use client';
import React from "react";
import Carousel from "react-multi-carousel";
import { ResponsiveType } from "react-multi-carousel/lib/types";
import "react-multi-carousel/lib/styles.css";
import { useMediaQuery, useTheme } from "@mui/material";

type CarouselSlideProps = {
  showDots?: boolean;
  children: React.ReactNode;           
  responsive?: ResponsiveType;
  showArrows?: boolean;
  infinite?: boolean;
  centerModes?: boolean;
  className?: string;
  itemClassName?: string;
  autoPlaySpeed?: number;
  autoPlay?: boolean;
  customLeftArrow?: React.ReactElement | null;
  customRightArrow?: React.ReactElement | null;
  desktopItems?: number;
  mobileItems?: number;
};

export const CarouselSlide = ({
  showDots = false,
  children,                                 
  autoPlay = true,
  infinite = true,
  className = "",
  itemClassName = "",
  showArrows = false,
  centerModes = false,
  autoPlaySpeed = 3000,
  mobileItems = 1,
  desktopItems = 1,
  customLeftArrow,
  customRightArrow,
  responsive: customResponsive,
}: CarouselSlideProps) => {
  const defaultResponsive: ResponsiveType = {
    superLargeDesktop: {
      breakpoint: { max: 4000, min: 1600 },
      items: desktopItems,
    },
    LargeDesktop: {
      breakpoint: { max: 1600, min: 1280 },
      items: Math.max(desktopItems - 1, 1),
    },
    desktop: {
      breakpoint: { max: 1280, min: 960 },
      items: Math.max(desktopItems - 1, 1),
    },
    tablet: {
      breakpoint: { max: 960, min: 640 },
      items: Math.max(desktopItems - 2, 1),
    },
    mobile: {
      breakpoint: { max: 640, min: 0 },
      items: mobileItems,
    },
  };

  return (
    <section aria-label="Carousel Section" className={`${className}`}>
      <Carousel
        className="z-0"
        autoPlaySpeed={autoPlaySpeed}
        ssr={true}
        minimumTouchDrag={80}
        infinite={infinite}
        autoPlay={autoPlay}
        draggable={true}
        arrows={showArrows}
        centerMode={centerModes}
        responsive={customResponsive || defaultResponsive}
        showDots={showDots}
        itemClass={`${itemClassName}`}
        customLeftArrow={customLeftArrow}
        customRightArrow={customRightArrow}
        renderDotsOutside={false}
      >
        {children}              
      </Carousel>
    </section>
  );
};