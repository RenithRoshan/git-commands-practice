"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  MapPin,
  MapPinOff,
  X,
  LocateFixed,
  ChevronDown,
  MapPinned,
} from "lucide-react";
import { CitySuggestion, useLocation } from "@/context/LocationContext";
import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { useRouter } from "next/navigation";
import { LoadSearchState } from "./LoadSearchState";
import { MapPickerDialog, PickedLocationProps } from "./MapPickerDialog";
import { storeUserAction } from "@/lib/utils/utils";
import { UserActionCode } from "@/types/UserAction";
import { useDebounce } from "../useDebounce";

export default function LocationSearch({
  className,
  isNavLocation,
}: {
  className: string;
  isNavLocation?: boolean;
}) {
  const {
    location,
    refetchLocation,
    setManualLocation,
    supportedCities,
    searchCities,
    isSearching,
  } = useLocation();

  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [hasManuallyCleared, setHasManuallyCleared] = useState(false);
  const [lastNonEmptyResults, setLastNonEmptyResults] = useState<
    CitySuggestion[]
  >([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const [openLocationDialog, setOpenLocationDialog] = useState(false);
  const [pickedLocation, setPickedLocation] = useState<
    PickedLocationProps | undefined
  >(undefined);
  const debouncedQuery = useDebounce(query, 500);

  useEffect(() => {
    if (!pickedLocation) return;

    console.log("pickedLocation =======> ", pickedLocation);

    if (!pickedLocation.city || !pickedLocation.area) return;

    const city = pickedLocation.city || pickedLocation.state || "Unknown";

    setManualLocation(city, city, {
      areaName: pickedLocation.area,
      cityName: pickedLocation.city,
      pinCode: pickedLocation.pincode,
      latitude: pickedLocation.lat,
      longitude: pickedLocation.lng,
    });
  }, [pickedLocation]);

  useEffect(() => {
    if ((location.area || location.city) && !hasManuallyCleared) {
      setQuery(`${location.area}, ${location.city}`);
    }
  }, [location.area, location.city, hasManuallyCleared]);

  useEffect(() => {
    if (hasManuallyCleared) {
      const q = debouncedQuery.trim();

      if (q.length >= 2) {
        storeUserAction(0, UserActionCode.LOCATION_SEARCH);
        searchCities(q);
      }
    }
  }, [debouncedQuery]);

  useEffect(() => {
    if (supportedCities.length > 0) {
      setLastNonEmptyResults(supportedCities);
    }
  }, [supportedCities]);

  useEffect(() => {
    if (!isSearching && hasManuallyCleared) setIsOpen(true);
  }, [isSearching, hasManuallyCleared]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        handleFallBack();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [location.area, hasManuallyCleared]);

  const handleFallBack = () => {
    setIsOpen(false);
    if (hasManuallyCleared) {
      setQuery(location.area || "");
      setHasManuallyCleared(false);
    }
  };

  const handlePickLocation = () => {
    setOpenLocationDialog(true);
  };

  const handleCitySelect = (city: CitySuggestion) => {
    const subtitle = city.subtitle || "";
    const [cityName = "", pinPart = ""] = subtitle
      .split("•")
      .map((s) => s.trim());
    const pinCode = pinPart || undefined;
    storeUserAction(0, UserActionCode.LOCATION_CHANGE);

    setManualLocation(city.key, city.display, {
      areaName: city.display,
      cityName: cityName || city.display,
      pinCode,
      latitude: city.lat,
      longitude: city.lng,
    });

    if (window.location.pathname === "/search") {
      const newParams = new URLSearchParams(window.location.search);
      newParams.set("loc", cityName || city.display);
      newParams.set("a", city.display);
      router.replace(`/search?${newParams.toString()}`, { scroll: false });
    }

    setQuery(city.display);
    setIsOpen(false);
    setHasManuallyCleared(false);
  };

  const handleUseMyLocation = async () => {
    const updatedLocation = await refetchLocation();

    if (window.location.pathname === "/search" && updatedLocation) {
      const params = new URLSearchParams(window.location.search);
      params.set("loc", updatedLocation.city);
      if (updatedLocation.area) {
        params.set("a", updatedLocation.area);
      } else {
        params.delete("a");
      }
      router.replace(`/search?${params.toString()}`, { scroll: false });
    }

    setIsOpen(false);
    setHasManuallyCleared(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    storeUserAction(0, UserActionCode.LOCATION_DROPDOWN);
    e.stopPropagation();
    setQuery("");
    setHasManuallyCleared(true);
    inputRef.current?.focus();
  };

  const hasQuery = query.trim().length > 0;
  const currentDisplay = location.area || location.city;
  const isPermissionBlocked =
    location.permission === "denied" || location.permission === "unavailable";

  const citiesToShow =
    supportedCities.length > 0 ? supportedCities : lastNonEmptyResults;

  return (
    <>
      <div className={`relative mx-auto ${className}`}>
        <form
          role="search"
          aria-label="Location selector for local business search"
        >
          <label htmlFor="location-search-input" className="sr-only">
            Search or select your city, area or pincode to find nearby services
            and businesses
          </label>

          <div className="relative group">
            <div className="absolute left-1.5 md:left-3 top-1/2 -translate-y-1/2">
              {location.loading ? (
                <div
                  className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin pointer-events-none"
                  aria-hidden="true"
                />
              ) : isPermissionBlocked ? (
                <button
                  type="button"
                  onClick={handleUseMyLocation}
                  className="p-1.5 hover:bg-red-50 rounded-full transition-all group relative btn-border-remove"
                  title={
                    location.permission === "denied"
                      ? "Location access denied. Click to retry."
                      : "Location detection not supported in this browser"
                  }
                  aria-label="Retry detect my current location"
                >
                  <MapPinOff
                    className="w-5 h-5 text-red-500 animate-pulse"
                    aria-hidden="true"
                  />
                </button>
              ) : location.error ? (
                <MapPinOff
                  className="w-5 h-5 text-gray-400 pointer-events-none"
                  aria-hidden="true"
                />
              ) : (
                <MapPin
                  className="w-5 h-5 text-gray-400 pointer-events-none"
                  aria-hidden="true"
                />
              )}
            </div>

            <input
              id="location-search-input"
              ref={inputRef}
              type="text"
              autoComplete="off"
              readOnly={!hasManuallyCleared}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setHasManuallyCleared(true);
              }}
              placeholder="Tiruppur, Coimbatore, Chennai, Erode, your city or area..."
              className={`w-full ${
                isPermissionBlocked ? "pl-10 md:pl-12" : "pl-8 md:pl-10"
              } font-medium pr-8 md:pr-14 rounded-lg border border-gray-300 bg-white outline-none placeholder:text-gray-400 placeholder:font-normal transition-opacity duration-0 ${
                isNavLocation ? "text-sm md:text-base py-2.5" : "text-base py-4"
              } ${
                hasManuallyCleared
                  ? "text-gray-900 focus:border-primary focus:ring-4 focus:ring-primary/10"
                  : "text-transparent"
              }`}
              aria-describedby="location-help-text"
            />

            {!hasManuallyCleared && location && (
              <div
                className={`absolute inset-y-0 left-8 md:left-10 ${
                  isNavLocation ? "right-10" : "right-8 md:right-10"
                } flex items-center select-none ${isPermissionBlocked && "ml-2"}`}
              >
                {isNavLocation ? (
                  <div className="flex flex-col w-full items-start overflow-ellipsis">
                    <div className="text-[13px] md:text-sm font-semibold text-gray-900 leading-tight line-clamp-1">
                      {location.area ?? location.city}
                    </div>

                    <p className="text-xs text-gray-500 leading-tight line-clamp-1">
                      {location.area && (
                        <span className="">{location.city}</span>
                      )}
                      {location.pinCode && <span>, {location.pinCode}</span>}
                    </p>
                  </div>
                ) : (
                  <LocationText location={location} />
                )}
              </div>
            )}

            {isSearching && (
              <div className="absolute bottom-0 left-0 right-0 h-[5px] overflow-hidden rounded-b-full">
                <div className="w-full h-full bg-primary-lighter animate-search-progress" />
              </div>
            )}

            <div className="absolute right-1 md:right-3 top-1/2 -translate-y-1/2 flex items-center">
              {hasQuery && !isOpen ? (
                <div className="flex gap-1">
                  {!isPermissionBlocked && (
                    <button
                      type="button"
                      onClick={handleUseMyLocation}
                      className={`${isNavLocation ? "hidden sm:block md:p-1" : "p-1"} hover:bg-gray-100 rounded-full transition btn-border-remove`}
                      aria-label="Detect and use my current location"
                    >
                      <LocateFixed
                        className={`w-5 h-5 text-gray-500 ${location.permission === "granted" ? "text-primary" : "hover:text-primary"}`}
                        aria-hidden="true"
                      />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleClear}
                    className="p-1 group-hover:bg-gray-100 rounded-full transition btn-border-remove"
                    aria-label="Clear location input"
                  >
                    <ChevronDown
                      className="w-5 h-5 text-gray-500 group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleFallBack}
                  className="p-1 group-hover:bg-gray-100 rounded-full transition btn-border-remove"
                  aria-label="Close location suggestions dropdown"
                >
                  <X
                    className="w-5 h-5 text-gray-400 group-hover:text-red-400"
                    aria-hidden="true"
                  />
                </button>
              )}
            </div>
          </div>

          <p id="location-help-text" className="sr-only">
            Type your city or area name to find local businesses, services and
            professionals near you
          </p>
        </form>

        {isOpen && (
          <>
            {isSearching ? (
              <LoadSearchState />
            ) : (
              <div
                ref={dropdownRef}
                className="absolute top-full mt-2 w-full bg-white rounded-lg shadow-2xl border border-gray-200 z-50 max-h-80 overflow-y-auto text-black"
                role="listbox"
                aria-label="City and area suggestions for location search"
              >
                <div
                  onClick={handleUseMyLocation}
                  className="relative flex items-center gap-3 px-2 md:px-4 py-3.5 hover:bg-gray-50 cursor-pointer border-b"
                  role="option"
                  aria-selected={false}
                >
                  <LocateFixed
                    className="w-5 h-5 text-primary"
                    aria-hidden="true"
                  />
                  <div className="text-sm md:text-base font-medium text-gray-900">
                    {location.loading
                      ? "Detecting your location..."
                      : "Use my current location"}
                  </div>
                  {/* {location.loading && (
                      <div className="absolute right-2 flex items-center justify-center">
                        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                      </div>
                    )} */}
                </div>
                <div
                  onClick={handlePickLocation}
                  className="flex items-center gap-3 px-2 md:px-4 py-3.5 hover:bg-gray-50 cursor-pointer border-b"
                >
                  <MapPinned className="w-5 h-5 text-primary" />
                  <div className="text-sm md:text-base font-medium text-gray-900">
                    {"Pick a location"}
                  </div>
                </div>

                {currentDisplay && !hasQuery && (
                  <>
                    <SectionTitle title="Current Location" />
                    <CityItem
                      city={{
                        id: "current",
                        display: currentDisplay,
                        key: "current",
                        subtitle: location.area ? location.city : undefined,
                      }}
                      isSelected={true}
                      onSelect={handleFallBack}
                    />
                    <div className="border-t border-gray-200" />
                  </>
                )}

                {citiesToShow.length > 0 && (
                  <>
                    <SectionTitle
                      title={hasQuery ? "Search Results" : "Popular Areas"}
                    />
                    {citiesToShow.map((city, index) => (
                      <CityItem
                        key={index}
                        city={city}
                        isSelected={location.city === city.key}
                        onSelect={handleCitySelect}
                      />
                    ))}
                  </>
                )}

                {hasQuery && citiesToShow.length === 0 && (
                  <div className="px-4 py-12 text-center text-gray-500">
                    No areas found for{" "}
                    <span className="font-medium">{`"${query}"`}</span>
                  </div>
                )}

                {!hasQuery && citiesToShow.length === 0 && !currentDisplay && (
                  <div className="px-4 py-8 text-center text-gray-500">
                    Start typing to search for cities and areas
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
      {openLocationDialog && (
        <MapPickerDialog
          open
          onClose={() => setOpenLocationDialog(false)}
          setPickedLocation={setPickedLocation}
          initialLocation={
            location.coords
              ? {
                  lat: location.coords.latitude,
                  lng: location.coords.longitude,
                }
              : null
          }
        />
      )}
    </>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <div className="flex items-start px-2 md:px-4 py-2 text-xs md:text-sm font-semibold text-gray-500 uppercase tracking-wider bg-gray-50 border-t first:border-t-0">
      {title}
    </div>
  );
}

function CityItem({
  city,
  isSelected,
  onSelect,
}: {
  city: CitySuggestion;
  isSelected: boolean;
  onSelect: (city: CitySuggestion) => void;
}) {
  const hasPincode = city.subtitle?.includes("•");

  return (
    <div
      onClick={() => onSelect(city)}
      className={`flex items-center gap-2 md:gap-3 px-2 md:px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100 last:border-0 ${
        isSelected ? "bg-blue-50" : ""
      }`}
      role="option"
      aria-selected={isSelected}
    >
      <MapPin
        className="w-4 h-5 text-gray-400 flex-shrink-0"
        aria-hidden="true"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-start font-medium text-gray-900 truncate text-xs md:text-sm">
          {city.display}
        </div>
        {city.subtitle && (
          <div className="text-gray-700 flex items-center gap-0.5 flex-wrap">
            <span className="text-xs md:text-sm">
              {city.subtitle.split("•")[0].trim()}
            </span>
            {hasPincode && (
              <>
                <span className="text-gray-300">•</span>
                <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded text-xs md:text-sm">
                  {city.subtitle.split("•")[1].trim()}
                </span>
              </>
            )}
          </div>
        )}
      </div>
      {isSelected && (
        <div className="ml-auto text-primary text-xs md:text-sm font-medium">
          Current
        </div>
      )}
    </div>
  );
}

export const LocationText = ({ location }) => {
  const [isPortrait, setPortrait] = useState<boolean>(false);
  const locationText = [
    location.area && `${location.area}, `,
    location.city && `${location.city}`,
    location.pinCode,
  ]
    .filter(Boolean)
    .join(" ");
  const isMobile = useMediaQuery(breakpoints.mobile);

  useEffect(() => {
    if (isMobile) {
      setPortrait(true);
    } else {
      setPortrait(false);
    }
  }, [isMobile]);

  return (
    <>
      {!isPortrait ? (
        <div className="min-w-0 cursor-pointer">
          <p className="text-sm font-medium text-black leading-normal line-clamp-3 transition-all duration-200">
            {locationText}
          </p>
        </div>
      ) : (
        <div className="flex flex-col w-full items-start min-w-0">
          <div className="text-sm font-semibold text-gray-900 leading-tight line-clamp-1 pb-1">
            {location.area ?? location.city}
          </div>

          <p className="text-xs text-gray-500 leading-tight line-clamp-1">
            {location.area && <span>{location.city}</span>}
            {location.pinCode && <span>, {location.pinCode}</span>}
          </p>
        </div>
      )}
    </>
  );
};
