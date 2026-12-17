"use client";

import { Testimonial, TestimonialsProps } from "./types";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import TestimonialCard from "./TestimonialCard";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import testimonials from "../../../../../../public/data/testimonials_mock.json";

export default function TestimonialsSection({
  sectionTitle = "What Our Business Owners Say",
  sectionSubtitle = "Real stories from local businesses thriving with QTick",
}: TestimonialsProps) {
  return (
    <section className="home-section" aria-labelledby="testimonials-heading">
      <div className="container">
        <div className="secHeading-wrap text-center">
          <h2 id="testimonials-heading" className="sectionHeading">
            {sectionTitle}
          </h2>
          <p>{sectionSubtitle}</p>
        </div>

        <div className="relative">
          {testimonials.length > 0 ? (
            <Swiper
              slidesPerView={1}
              spaceBetween={30}
              modules={[Pagination]}
              autoplay={false}
              loop={true}
              pagination={{ clickable: true }}
              breakpoints={{
                770: { slidesPerView: 2 },
                1280: { slidesPerView: 3 },
                1540: { slidesPerView: 4 },
              }}
              className="p-0 m-0 testimonials-swiper"
              role="region"
              aria-label="Customer testimonials carousel"
            >
              {testimonials.map((t, i) => (
                <SwiperSlide
                  key={i}
                  className="mb-4 mt-2"
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`Testimonial ${i + 1} of ${testimonials.length}`}
                >
                  <TestimonialCard id={i} testimonial={t} />
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
            <p className="text-center text-gray-500">
              No testimonials available yet.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
