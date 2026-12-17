'use client';

import React from "react";
import Image from "next/image";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";

const logoImg = [
  "/brand/logo-1.png",
  "/brand/logo-2.png",
  "/brand/logo-3.png",
  "/brand/logo-4.png",
  "/brand/logo-5.png",
  "/brand/logo-6.png",
  "/brand/logo-1.png",
];

export default function BrandImage() {
  return (
    <div className="">
      <div className="">
        <Swiper
          slidesPerView={6}
          spaceBetween={20}
          modules={[Autoplay]}
          loop={true}
          autoplay={{ delay: 2000, disableOnInteraction: false }}
          breakpoints={{
            320: { slidesPerView: 2 },
            640: { slidesPerView: 3 },
            1024: { slidesPerView: 6 },
          }}
        >
          {logoImg.map((item, index) => (
            <SwiperSlide className="" key={index}>
              <Image
                src={item}
                width={0}
                height={0}
                sizes="100vw"
                style={{ width: "50%", height: "auto" }}
                className="mx-auto"
                alt="brand"
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
}
