'use client';

import AppImages from "@/lib/config/AppImages"; 
import { HeroSectionProps } from "./types";
import CommonSearchControl from "../../common/CommonSearchControl";
import LocationSearch from "../../common/LocationSearch";
import { useEffect, useRef } from "react";
import { useHeroVisibility } from "@/context/heroVisibilityStore";

function HeroSection({  
  sectionTitle = "Connecting You With Trusted Service Providers",
  sectionSubTitle = "Discover established local businesses across a wide range of service categories for your needs!",
  location= ""
}: HeroSectionProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const setHeroVisible = useHeroVisibility((s) => s.setHeroVisible);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setHeroVisible(entry.isIntersecting);
      },
      { threshold: 0.0 }
    );

    if (heroRef.current) observer.observe(heroRef.current);

    return () => observer.disconnect();
  }, [setHeroVisible]);

  const handleScroll = () => {
    const nextSection = document.getElementById("category-grid-section");
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const HeroImage = AppImages.homeHero;

  return (
    <>
      <section
        className="relative h-screen w-full row-center bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${HeroImage})` }}
        aria-labelledby="hero-main-heading"
      >
        <div className="absolute inset-0 bg-black/60" />

        <span className="sr-only">
          Trusted local business directory in {location} - Find verified service providers near you
        </span>

        <div className="relative z-10 text-center text-white px-4 mx-auto w-full max-w-7xl">
          <h1 
            id="hero-main-heading"
            className="text-2xl md:text-4xl lg:text-6xl font-bold mb-4 text-inherit"
          >
            {sectionTitle}
          </h1>
          <p className="text-sm md:text-xl mb-8 text-inherit max-w-4xl mx-auto">
            {sectionSubTitle}
          </p>

          <div className="pb-8" ref={heroRef}>
            <LocationSearch
              className="bg-white bg-opacity-20 rounded-lg shadow-lg p-3 w-full md:w-[500px]"
              //placeholder="Enter your area, city or locality"
            />
          </div>

          <CommonSearchControl
            className=""
            //placeholder="Search for services, salons, plumbers, electricians..."
          />
        </div>

        <button
          onClick={handleScroll}
          aria-label="Scroll down to explore categories"
          className="absolute bottom-0 md:bottom-2 left-1/2 -translate-x-1/2
           text-white animate-bounce opacity-70 hover:opacity-100 cursor-pointer btn-border-remove"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-8 h-8"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </svg>
        </button>
      </section>
    </>
  );
}

export default HeroSection;