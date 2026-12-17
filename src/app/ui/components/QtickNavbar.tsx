"use client";

import { useLocation } from "@/context/LocationContext";
import { HomeViewModel } from "@/types/HomeViewModel";
import { BizInfo } from "@/types/BizInfo";
import QTickLogo from "./icons/qtick_logo";
import WelcomeGuest from "./layout/navbar/WelcomeGuest";
import { useEffect, useState, useMemo } from "react";
import LocationSearch from "./common/LocationSearch";
import { motion } from "framer-motion";
import { useHeroVisibility } from "@/context/heroVisibilityStore";
import { usePathname } from "next/navigation";

const QtickNavBarHeader = ({
  showSearch,
}: {
  showSearch: boolean;
}) => {
  const isHeroVisible = useHeroVisibility((s) => s.isHeroVisible);
  const setHeroVisible = useHeroVisibility((s) => s.setHeroVisible);

  // Route listener
  const pathname = usePathname();
  useEffect(() => {
    setHeroVisible(pathname === "/");
  }, [pathname]);

  useEffect(() => {
    async function loadHomeData() {
      try {
        const res = await fetch("/api/home", { cache: "no-store" });
        if (!res.ok) return;
        const data: HomeViewModel = await res.json();

        const apiCities = (data.cityBusinessSummary ?? []).map((city) => ({
          value: city.cityName.toLowerCase().trim(),
          label: city.cityName.trim(),
        }));

      } catch (err) {
        console.error("Home data fetch failure:", err);
      }
    }
    loadHomeData();
  }, []);

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-white shadow-sm" role="banner">
      <nav 
        className="w-full mx-auto flex items-center justify-between pl-2 pr-1 md:px-8 py-1.5"
        aria-label="Main site navigation"
      >
        <div className="flex flex-row items-center space-x-2 md:space-x-5">
          <QTickLogo />

          {!isHeroVisible && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
            >
              <LocationSearch 
                className={"w-auto max-w-[200px] sm:w-[350px] sm:max-w-2xl md:px-4"} 
                isNavLocation={true}
                aria-label="Search for businesses by location"
              />
            </motion.div>
          )}
        </div>

        <div className="pl-2">
          <WelcomeGuest />
        </div>
      </nav>
    </header>
  );
};

export default QtickNavBarHeader;