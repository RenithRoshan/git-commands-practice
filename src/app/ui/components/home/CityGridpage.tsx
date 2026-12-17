"use client";
import { exploreCities } from "@/lib/services/clientApi";
import { CityBusinessSummaryItem } from "@/types/HomeViewModel";
import Image from "next/image";
import { useEffect, useState, useCallback } from "react";
import { useLocation } from "@/context/LocationContext";
import { createUrl, storeUserAction } from "@/lib/utils/utils";
import { useRouter } from "next/navigation";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import { UserActionCode } from "@/types/UserAction";

function CityGrid() {
  const [cities, setCities] = useState<CityBusinessSummaryItem[]>([]);
  const { location: geoLocation, setManualLocation } = useLocation();

  const activeLocation = useCallback((): string => {
    if (
      geoLocation.city &&
      !geoLocation.loading &&
      !geoLocation.error &&
      geoLocation.city !== "Unknown City" &&
      !geoLocation.city.includes("Lat")
    ) {
      return geoLocation.city.trim();
    }
    return DEFAULT_LOCATION.city;
  }, [geoLocation.city, geoLocation.loading, geoLocation.error]);

  useEffect(() => {
    const loadCities = async () => {
      const data = await exploreCities(
        activeLocation(),
        geoLocation.area ?? "",
        geoLocation.coords?.latitude ?? 0.0,
        geoLocation.coords?.longitude ?? 0.0,
      );
      setCities(data);
    };

    loadCities();
  }, [geoLocation, activeLocation]);

  const router = useRouter();

  const handleSetCity = (cityName: string, areaName: string = "") => {
    console.log("Navigating to city:", cityName, "area:", areaName);

    const newParams = new URLSearchParams();
    if (cityName) newParams.set("loc", cityName);
    newParams.set("a", areaName ?? "");

    const url = createUrl("/search", newParams);
    router.push(url);
  };

  return (
    <section
      id="city-grid-section"
      aria-labelledby="cities-heading"
      className="home-section"
    >
      <div className="container">
        <div className="flex flex-wrap items-center justify-center">
          <div className="w-full md:w-11/12 lg:w-8/12 xl:w-7/12">
            <div className="secHeading-wrap text-center">
              <h2 id="cities-heading" className="sectionHeading">
                Explore <span className="text-primary">Cities</span> Around You
              </h2>
              <p>
                Find trusted local services & businesses in top cities and more
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {cities.map((item, index) => {
            const isSpanningItem = index === 0 || index === cities.length - 1;
            const spanClass = isSpanningItem ? "md:col-span-2" : "";
            const displayName = item.areaName ?? item.cityName;

            return (
              <div
                key={index}
                className={`${spanClass} cursor-pointer group`}
                onClick={() => {
                  storeUserAction(0, UserActionCode.EXPLORE_CITIES);
                  handleSetCity(item.cityName, item.areaName);
                }}
                role="button"
                tabIndex={0}
                aria-label={`Explore local services in ${displayName}`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSetCity(item.cityName, item.areaName);
                  }
                }}
              >
                <div className="relative h-[300px] rounded-xl shadow-sm overflow-hidden">
                  <Image
                    src={item.imageSrc}
                    alt={`Local businesses and services in ${displayName} – find plumbers, salons, restaurants near you`}
                    fill
                    className="object-cover rounded-xl transition-transform group-hover:scale-105"
                    priority={index < 4}
                  />

                  <div className="absolute bottom-0 left-0 p-4 w-full bg-gradient-to-t from-black/70 to-transparent">
                    <p className="text-white text-3xl font-bold mb-3 drop-shadow-lg">
                      {displayName}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {item.hotSpots.map((location, subIndex) => (
                        <LocationPill
                          key={subIndex}
                          name={location}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSetCity(item.cityName, location);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {cities.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: "Popular Cities for Local Services",
              itemListElement: cities.map((city, i) => ({
                "@type": "ListItem",
                position: i + 1,
                item: {
                  "@type": "Place",
                  name: city.areaName || city.cityName,
                  description: `Find trusted local services in ${city.areaName || city.cityName}`,
                  url:
                    typeof window !== "undefined"
                      ? `${window.location.origin}/search?loc=${encodeURIComponent(city.cityName)}${city.areaName ? `&a=${encodeURIComponent(city.areaName)}` : ""}`
                      : "",
                  image: city.imageSrc,
                  address: {
                    "@type": "PostalAddress",
                    addressLocality: city.areaName || city.cityName,
                    addressRegion: geoLocation.state || city.cityName,
                    addressCountry: geoLocation.country,
                  },
                },
              })),
            }),
          }}
        />
      )}
    </section>
  );
}

const LocationPill: React.FC<{
  name: string;
  onClick?: (e: React.MouseEvent) => void;
}> = ({ name, onClick }) => {
  return (
    <span
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(e);
      }}
      role="button"
      tabIndex={0}
      aria-label={`Search services in ${name}`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.(e as any);
        }
      }}
      className="bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-medium text-white border border-white/30 hover:text-primary hover:bg-white cursor-pointer transition-colors"
    >
      {name}
    </span>
  );
};

export default CityGrid;
