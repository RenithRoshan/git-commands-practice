"use client";

import AppImages from "@/lib/config/AppImages";
import Image from "next/image";
import Link from "next/link";
import React from "react";

interface QTickLogoProps {
  showLogoText?: boolean;
}

const siteName =  "QTick";
const subtitle =  "Biz Profile";

const QTickLogo: React.FC<QTickLogoProps> = ({ showLogoText = true }) => {
  return (
    <Link
      href="/"
      aria-label={`Go to ${siteName} homepage`}
      className="flex flex-row items-center justify-center gap-1 md:gap-3 transition-all duration-200 hover:opacity-80 active:opacity-60"
    >
      <div className="relative flex-shrink-0 w-10 h-10 md:w-12 md:h-12 lg:w-13 lg:h-13">
        <Image
          src={AppImages.qtick_logo}
          alt={`${siteName} logo`}
          fill
          className="object-contain"
          priority
          sizes="(max-width: 768px) 44px, (max-width: 1024px) 52px, 56px"
        />
      </div>

      {showLogoText && (
        <div className="flex flex-col justify-center">
          <span className="font-sans font-bold text-[20px] md:text-[24px] lg:text-[30px] tracking-wide text-black leading-none md:leading-custom">
            {siteName}
          </span>
          <span className="font-sans text-[12px] md:text-[14px] lg:text-[16px] text-primary tracking-normal sm:tracking-wider opacity-90 truncate">
            {subtitle}
          </span>
        </div>
      )}
    </Link>
  );
};

export default QTickLogo;