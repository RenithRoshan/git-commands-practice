"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import _ from "lodash";
import { LocationSource } from "@/enums/LocationSource";
import { delay } from "@/lib/utils/utils";

export interface CitySuggestion {
  id: string;
  display: string;
  key: string;
  subtitle?: string;
  lat?: number;
  lng?: number;
}

interface StoredLocation {
  latitude?: number;
  longitude?: number;
  cityName: string;
  areaName?: string;
  state?: string;
  pinCode?: string;
  country?: string;
  src: LocationSource;
}

interface LocationData {
  city: string;
  area?: string;
  state?: string;
  pinCode?: string;
  country?: string;
  coords?: { latitude: number; longitude: number };
  source: LocationSource;
  loading: boolean;
  error?: string;
  permission: "granted" | "denied" | "prompt" | "unavailable";
}

interface LocationContextType {
  location: LocationData;
  refetchLocation: () => Promise<LocationData | undefined>;
  setManualLocation: (
    cityKey: string,
    display: string,
    extra?: Partial<
      Pick<StoredLocation, "areaName" | "cityName" | "state" | "pinCode" | "latitude" | "longitude">
    >
  ) => void;
  supportedCities: CitySuggestion[];
  registerSupportedCities: (
    cities: Array<{ cityName: string; stateName?: string }>
  ) => void;
  searchCities: (query: string) => void;
  isSearching:boolean
}

const LocationContext = createContext<LocationContextType | undefined>(
  undefined
);
const STORAGE_KEY = "QT_DEFAULT_LOCATION";
const RECENT_STORAGE_KEY = "QT_RECENT_LOCATIONS";

const DEFAULT_CITY: StoredLocation = {
  cityName: "Chennai",
  areaName: undefined,
  state: "Tamil Nadu",
  pinCode: "",
  country:"IN",
  src: LocationSource.DEFAULT,
};

const PERMISSION_STORAGE_KEY = "QT_LOCATION_PERMISSION";

const INITIAL_LOCATION: LocationData = {
  city: "",
  area: undefined,
  state: undefined,
  pinCode: undefined,
  country: undefined,
  coords: undefined,
  source: LocationSource.DEFAULT,
  loading: true,
  permission: "prompt",
};

export const LocationProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [location, setLocation] = useState<LocationData>({
    ...INITIAL_LOCATION,
    loading: true,
  });
  const [supportedCities, setSupportedCities] = useState<CitySuggestion[]>([]);
  const [recentCities, setRecentCities] = useState<CitySuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const savePermissionState = (status: LocationData["permission"]) => {
    try {
      localStorage.setItem(PERMISSION_STORAGE_KEY, status);
    } catch (e) {
      console.error("Failed to save permission state", e);
    }
  };

  const loadPermissionState = (): LocationData["permission"] => {
    try {
      const stored = localStorage.getItem(PERMISSION_STORAGE_KEY);
      if (
        stored === "granted" ||
        stored === "denied" ||
        stored === "prompt" ||
        stored === "unavailable"
      ) {
        return stored;
      }
    } catch {}
    return "prompt";
  };

  const saveToStorage = (data: StoredLocation) => {
    console.log("Saving location to localStorage:", data);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error("Failed to save location to storage", e);
    }
  };

  const applyLocation = (stored: StoredLocation) => {
    console.log("Applying location:", stored);
    const coords =
      stored.latitude != null && stored.longitude != null
        ? { latitude: stored.latitude, longitude: stored.longitude }
        : undefined;

    const loc: LocationData = {
      city: stored.cityName,
      area: stored.areaName,
      state: stored.state,
      pinCode: stored.pinCode,
      country: stored.country,
      coords,
      source: stored.src,
      loading: false,
      permission: loadPermissionState()
    };
    setLocation(loc);
  };

  const getLocationDataFromStored = (
    stored: StoredLocation
  ): Partial<LocationData> => {
    const coords =
      stored.latitude != null && stored.longitude != null
        ? { latitude: stored.latitude, longitude: stored.longitude }
        : undefined;

    return {
      city: stored.cityName,
      area: stored.areaName,
      state: stored.state,
      pinCode: stored.pinCode,
      country:stored.country,
      coords,
      source: stored.src,
      loading: false,
    };
  };

  const reverseGeocodeAndValidate = async (
    latitude: number,
    longitude: number
  ): Promise<LocationData | undefined> => {
    try {
      console.log("Calling /api/location/detect for reverse geocoding");      
      const detectRes = await fetch(
        `/api/location/detect?lat=${latitude}&lng=${longitude}`,
        {
          cache: "no-store",
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );

      await delay(1200);

      if (!detectRes.ok) {
        throw new Error(`Reverse geocoding failed: ${detectRes.status}`);
      }

      const osmData = await detectRes.json();
      console.log("Reverse geocoding response:", osmData);

      const detectedCity = osmData.city || "Chennai";
      const detectedArea = osmData.locality || osmData.area || "Unknown Area";
      const detectedState = osmData.state || "Tamil Nadu";
      const detectedPincode = osmData.postcode;
      const detectedCountry = osmData.country_code || "IN";

      console.log("Detected location:", {
        detectedCity,
        detectedArea,
        detectedState,
        detectedPincode,
        detectedCountry,
        formattedAddress: osmData.formatted_address,
      });

      console.log("Calling /api/location/validate");
      const validateRes = await fetch("/api/location/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude,
          longitude,
          cityName: detectedCity,
          areaName: detectedArea,
          state: detectedState,
          pinCode: detectedPincode ? parseInt(detectedPincode, 10) : undefined,
          country: detectedCountry,
          src: LocationSource.REVERSE_GEO,
          osmData,
        }),
      });

      await delay(1200); // Added to test Loading UI

      if (!validateRes.ok) {
        const errorText = await validateRes.text();
        console.warn("Validation failed:", validateRes.status, errorText);
        fallbackToDefault();

        return undefined;
      }

      const validated = await validateRes.json();
      console.log("Location validated successfully:", JSON.stringify(validated));

      const stored: StoredLocation = {
        latitude,
        longitude,
        cityName: validated.city || detectedCity,
        areaName: validated.area || detectedArea,
        state: validated.state || detectedState,
        pinCode: validated.pinCode?.toString() || detectedPincode,
        country: validated.country || detectedCountry,
        src: LocationSource.REVERSE_GEO,
      };

      const loc: LocationData = {
        city: stored.cityName,
        area: stored.areaName,
        state: stored.state,
        pinCode: stored.pinCode,
        country: stored.country,
        coords: { latitude, longitude },
        source: LocationSource.REVERSE_GEO,
        loading: false,
        permission: "granted",
      };

      applyLocation(stored);
      saveToStorage(stored);
      addToRecent(stored);

      return loc;
    } catch (err: any) {
      console.error("Error in reverseGeocodeAndValidate:", err);
      fallbackToDefault();
      return undefined;
    }
  };

  const fallbackToDefault = () => {
    console.warn("Falling back to default city (Chennai)");
    applyLocation(DEFAULT_CITY);
    saveToStorage(DEFAULT_CITY);
  };

  const detectCurrentLocation = (): Promise<LocationData> => {
    console.log("detectCurrentLocation() triggered");

    return new Promise(async (resolve) => {
      if (!navigator.geolocation) {
        console.warn("Geolocation not supported by browser");

        const fallback = {
          ...location,
          ...getLocationDataFromStored(DEFAULT_CITY),
          loading: false,
          permission: "unavailable",
        } as LocationData;

        setLocation(fallback);
        savePermissionState("unavailable");
        resolve(fallback);
        return;
      }

      try {
        const permissionResult = await navigator.permissions?.query({
          name: "geolocation",
        });

        const permission = permissionResult?.state ?? "prompt";
        savePermissionState(permission);

        setLocation((prev) => ({
          ...prev,
          permission,
          loading: true,
          error: undefined,
        }));

        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const { latitude, longitude } = pos.coords;
            console.log("Geolocation success:", { latitude, longitude });

            savePermissionState("granted");

            const loc = await reverseGeocodeAndValidate(
              latitude,
              longitude
            );

            if (loc) {
              resolve(loc);
            } else {
              const fallback = {
                ...location,
                ...getLocationDataFromStored(DEFAULT_CITY),
                loading: false,
              } as LocationData;

              resolve(fallback);
            }
          },
          (err) => {
            console.warn("Geolocation failed:", err.message);

            const permission =
              err.code === err.PERMISSION_DENIED ? "denied" : "prompt";

            savePermissionState(permission);

            const fallback = {
              ...location,
              ...getLocationDataFromStored(DEFAULT_CITY),
              loading: false,
              permission,
            } as LocationData;

            setLocation(fallback);
            resolve(fallback);
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 300000 }
        );
      } catch (err) {
        console.error("Permission check failed:", err);

        const fallback = {
          ...location,
          ...getLocationDataFromStored(DEFAULT_CITY),
          loading: false,
        } as LocationData;

        setLocation(fallback);
        resolve(fallback);
      }
    });
  };

  const refetchLocation = async (): Promise<LocationData> => {
    return await detectCurrentLocation();
  };

  const setManualLocation = (
    cityKey: string,
    display: string,
    extra?: Partial<Pick<StoredLocation, "areaName" | "cityName" | "state" | "pinCode" | "country" | "latitude" | "longitude">>
  ) => {
    console.log("setManualLocation:", { cityKey, display, extra });
    const stored: StoredLocation = {
      cityName: extra?.cityName?.trim() || "",
      areaName: extra?.areaName?.trim(),
      state: extra?.state?.trim(),
      pinCode: extra?.pinCode?.trim(),
      country: extra?.country?.trim(),
      latitude: extra?.latitude,
      longitude:extra?.longitude,
      src: LocationSource.QTICK,
    };

    applyLocation(stored);
    saveToStorage(stored);
    addToRecent(stored);
  };

  const addToRecent = (stored: StoredLocation) => {
    const display = stored.areaName || stored.cityName;
    const key = display.toLowerCase().trim().replace(/\s+/g, "");

    if (recentCities.some((c) => c.key === key)) return;

    const newRecent: CitySuggestion = {
      id: `recent-${Date.now()}`,
      display,
      key,
      subtitle: stored.areaName
        ? `${stored.cityName} • ${stored.pinCode || ""}`
        : stored.state,
      lat: stored.latitude,
      lng: stored.longitude,
    };

    console.log("Added to recent searches:", newRecent);
    setRecentCities((prev) =>
      [newRecent, ...prev.filter((c) => c.key !== key)].slice(0, 10)
    );
  };

  const registerSupportedCities = useCallback(
    (cities: Array<{ cityName: string; stateName?: string }>) => {
      console.log(
        "registerSupportedCities called with",
        cities.length,
        "cities"
      );
      if (!Array.isArray(cities) || cities.length === 0) return;

      const newCities = cities
        .filter((c) => c?.cityName?.trim())
        .map((c, i) => ({
          id: `reg-${i}`,
          display: c.cityName.trim(),
          key: c.cityName.toLowerCase().trim().replace(/\s+/g, ""),
          subtitle: c.stateName?.trim(),
        }));

      setRecentCities((prev) => {
        const map = new Map(prev.map((c) => [c.key, c]));
        newCities.forEach((c) => map.set(c.key, c));
        const merged = Array.from(map.values());
        console.log("Registered + merged popular cities:", merged.length);
        return merged.sort((a, b) => a.display.localeCompare(b.display));
      });
    },
    []
  );

  const searchCities = useCallback(
    _.debounce(async (query: string) => {
      const q = query.trim();
      console.log("searchCities query:", q);

      if (!q) {
        console.log("Empty query → showing recent/popular");
        setSupportedCities(recentCities);
        return;
      }

      const filteredRecent = recentCities.filter(
        (c) =>
          c.display.toLowerCase().includes(q.toLowerCase()) ||
          (c.subtitle || "").toLowerCase().includes(q.toLowerCase())
      );
      console.log("Filtered recent matches:", filteredRecent.length);

      setIsSearching(true)

      try {
        const res = await fetch("/api/location/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ location: q }),
        });
        //await delay(1200);
        if (!res.ok) {
          console.warn("Search API failed:", res.status);
          setSupportedCities(filteredRecent);
          return;
        }

        const data = await res.json();
        console.log("Search API returned:", data.length, "results");

        const serverSuggestions = data
          .filter((item: any) => item.city && item.area)
          .map((item: any, i: number) => ({
            id: `search-${i}`,
            display: item.area.trim(),
            key: `${item.area.toLowerCase().replace(/\s+/g, "")}-${
              item.pinCode
            }`,
            subtitle: `${item.city}${item.pinCode ? ` • ${item.pinCode}` : ""}`,
            lat: item.latitude,
            lng: item.longitude,
          }));

        const final = [
          ...filteredRecent,
          ...serverSuggestions.filter(
            (s: any) => !filteredRecent.some((r) => r.display === s.display && r.subtitle === s.subtitle)
          ),
        ];

        console.log("Final suggestions shown:", final.length);
        setSupportedCities(final);
      } catch (err) {
        console.error("Search failed:", err);
        setSupportedCities(filteredRecent);
      }finally{
        setIsSearching(false)
      }
    }, 400),
    [recentCities]
  );

  useEffect(() => {
    console.log("LocationProvider mounted");

    const permission = loadPermissionState();
    setLocation((prev) => ({ ...prev, permission }));

    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed: StoredLocation = JSON.parse(raw);
        if (parsed.cityName) {
          applyLocation(parsed);
          return;
        }
      } catch (e) {
        console.error("Failed to parse stored location", e);
      }
    }

    fallbackToDefault();
  }, []);

  useEffect(() => {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        console.log("Loaded recent searches:", parsed.length);
        setRecentCities(parsed);
      } catch {}
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentCities));
    } catch {}
  }, [recentCities]);

  return (
    <LocationContext.Provider
      value={{
        location,
        refetchLocation,
        setManualLocation,
        supportedCities,
        registerSupportedCities,
        searchCities,
        isSearching
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = (): LocationContextType => {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error("useLocation must be used within LocationProvider");
  return ctx;
};
