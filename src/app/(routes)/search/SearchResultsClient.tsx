"use client";
import CommonSearchControl from "@/app/ui/components/common/CommonSearchControl";
import ResultsSection from "./components/ResultsSection";
import { useSearchLogic } from "./controller/useSearchLogic";
import Image from "@/app/ui/components/FallbackImage";
import { useEffect } from "react";
import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { useAuth } from "@/context/AuthContext";

export default function SearchResultsClient({
  initialQuery = "",
  initialCategory = "",
  initialView = "grid",
  initialLocation = "",
  hideHeader = false,
}: {
  initialQuery?: string;
  initialCategory?: string;
  initialView?: "grid" | "list";
  initialLocation?: string;
  hideHeader?: boolean;
}) {
  const search = useSearchLogic({
    initialQuery,
    initialCategory,
    initialView,
    initialLocation,
  });
  const isMobile = useMediaQuery(breakpoints.mobile);

  const { setBizId } = useAuth();

  useEffect(() => {
    setBizId(0);
  }, []);

  useEffect(() => {
    if (hideHeader) return;
    window.scrollTo({
      top: window.innerHeight * (isMobile ? 0.5 : 0.25),
      behavior: "smooth",
    });
  }, [isMobile, hideHeader]);

  return (
    <div className="search-result-screen bg-gray-50">
      {!hideHeader && (
        <section
          className="search-result-header relative min-h-[400px]"
          aria-labelledby="search-hero-heading"
        >
          <Image
            src="https://images.unsplash.com/photo-1563461660947-507ef49e9c47?ixlib=rb-4.1.0&auto=format&fit=crop&q=80&w=1600"
            alt={`Search local businesses in ${initialLocation || ""} – salons, plumbers, services near me on QTick`}
            fill
            priority
            unoptimized
            className="object-cover brightness-75"
          />

          <div className="relative z-10 container mx-auto px-4 py-16 mt-16">
            <div className="">
              <h1
                id="search-hero-heading"
                className="text-3xl md:text-5xl font-bold text-white mb-4"
              >
                {`Find Trusted Businesses in ${initialLocation || "Your City"}`}
              </h1>
              <p className="text-base md:text-lg text-gray-100 max-w-xl">
                {initialQuery || initialCategory
                  ? `Discover verified ${initialCategory || initialQuery.toLowerCase()} near you with reviews, offers & contact details.`
                  : "Explore top-rated salons, plumbers, electricians, event planners & more across your area."}
              </p>
            </div>
          </div>
          <CommonSearchControl
            className="absolute -bottom-36 md:-bottom-8 left-1/2 -translate-x-1/2 w-full mx-auto max-w-[1200px] z-10"
            enableRouting={false}
            context={search.query}
            setContext={search.setQuery}
            category={search.bizCategory}
            setCategory={search.setBizCategory}
            onSubmitOverride={search.handleSearch}
            showCategoryDropDown={true}
          />
        </section>
      )}

      {hideHeader && (
        <div className="w-full">
          <CommonSearchControl
            className="w-full mx-auto"
            enableRouting={false}
            context={search.query}
            setContext={search.setQuery}
            category={search.bizCategory}
            setCategory={search.setBizCategory}
            onSubmitOverride={search.handleSearch}
            showCategoryDropDown={true}
          />
        </div>
      )}

      <section className="search-screen">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:gap-0">
            {/* Filters placeholder */}
            {/* <FiltersSection {...search} /> */}

            <ResultsSection {...search} />
          </div>
        </div>
      </section>
    </div>
  );
}
