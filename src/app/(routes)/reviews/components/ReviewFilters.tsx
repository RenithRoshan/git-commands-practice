"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useEffect } from "react";
import { Search, MapPin, ListFilter, ArrowDownUp } from "lucide-react";
import { useDebounce } from "use-debounce";

/**
 * REVIEW FILTERS COMPONENT
 * ------------------------
 * Handles business search, category filtering, and location targeted navigation.
 * Uses hierarchical semantic routing (e.g. /reviews/location/chennai) instead 
 * of standard query parameters for better SEO indexing.
 * 
 * @param initialCat - Current category extracted from the URL slug
 * @param initialLoc - Current location extracted from the URL slug
 */
export function ReviewFilters({ initialCat = "", initialLoc = "" }: { initialCat?: string, initialLoc?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [debouncedSearch] = useDebounce(search, 500);

  const createQueryString = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      
      // Strip legacy semantic segments if they exist to prevent duplication
      params.delete("cat");
      params.delete("loc");

      Object.entries(updates).forEach(([key, val]) => {
        if (valueStr(val)) params.set(key, val as string);
        else params.delete(key);
      });

      if (!updates.hasOwnProperty("page")) params.set("page", "1");
      return params.toString();
    },
    [searchParams]
  );
  
  function valueStr(val: string | null) { return val && val.trim() !== ""; }

  /**
   * SEMANTIC ROUTE BUILDER
   * ----------------------
   * Constructs the physical URL path based on the selected filters.
   * Format: /reviews/location/[city]/service/[category]
   * Falls back to standard query strings for search (?q=) and sorting (?sort=).
   */
  const buildSemanticRoute = useCallback((newCat: string, newLoc: string, queryUpdates: Record<string, string | null> = {}) => {
    let path = "/reviews";
    
    // Append location segment if selected
    if (valueStr(newLoc)) path += `/location/${newLoc.replace(/\s+/g, '-').toLowerCase()}`;
    // Append service segment if selected
    if (valueStr(newCat)) path += `/service/${newCat.replace(/\s+/g, '-').toLowerCase()}`;
    
    const searchString = createQueryString(queryUpdates);
    return `${path}${searchString ? `?${searchString}` : ''}`;
  }, [createQueryString]);

  // Debounced Text Search execution
  useEffect(() => {
    if (debouncedSearch !== (searchParams.get("q") || "")) {
      router.push(buildSemanticRoute(initialCat, initialLoc, { q: debouncedSearch }), { scroll: false });
    }
  }, [debouncedSearch, router, buildSemanticRoute, initialCat, initialLoc, searchParams]);

  const handleSelect = (name: "cat" | "loc" | "sort", value: string) => {
    let targetCat = initialCat;
    let targetLoc = initialLoc;
    const updates: Record<string, string | null> = {};

    if (name === "cat") targetCat = value;
    else if (name === "loc") targetLoc = value;
    else if (name === "sort") updates.sort = value;

    router.push(buildSemanticRoute(targetCat, targetLoc, updates), { scroll: false });
  };

  /**
   * STICKY STATE HELPERS
   * --------------------
   * Since semantic segments are lowercase and hyphenated in the URL, 
   * these helpers normalize the strings to ensure the <select> dropdowns 
   * show the correct "Active" option on page load.
   */
  const matchCat = (val: string) => val ? val.toLowerCase() : "";
  const catIs = (test: string) => matchCat(initialCat) === test.toLowerCase();
  
  const matchLoc = (val: string) => val ? val.toLowerCase() : "";
  const locIs = (test: string) => matchLoc(initialLoc) === test.toLowerCase();

  return (
    <div className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col md:flex-row gap-4 items-center w-full mb-8 z-10 relative">
      <div className="relative w-full md:w-1/3 group">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors">
          <Search className="h-5 w-5 text-gray-400 group-focus-within:text-primary" />
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search businesses..."
          className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-gray-50 hover:bg-white transition-all text-sm font-medium"
        />
      </div>

      <div className="relative w-full md:w-1/5 group">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors">
          <ListFilter className="h-5 w-5 text-gray-400 group-focus-within:text-primary" />
        </div>
        <select 
          value={
            catIs("Beauty Parlour") ? "Beauty Parlour" :
            catIs("Cafe & Restaurant") ? "Cafe & Restaurant" :
            catIs("Dental") ? "Dental" :
            catIs("Gaming Zone") ? "Gaming Zone" :
            catIs("Hospital") ? "Hospital" :
            catIs("Simple Queue") ? "Simple Queue" : ""
          } 
          onChange={(e) => handleSelect("cat", e.target.value)}
          className="block w-full pl-11 pr-10 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-gray-50 hover:bg-white transition-all text-sm font-medium appearance-none cursor-pointer"
        >
          <option value="">All Categories</option>
          <option value="Beauty Parlour">Beauty Parlours</option>
          <option value="Cafe & Restaurant">Cafe & Restaurants</option>
          <option value="Dental">Dental Care</option>
          <option value="Gaming Zone">Gaming Zones</option>
          <option value="Hospital">Hospitals & Clinics</option>
          <option value="Simple Queue">Simple Queues</option>
        </select>
      </div>

      <div className="relative w-full md:w-1/5 group">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors">
          <MapPin className="h-5 w-5 text-gray-400 group-focus-within:text-primary" />
        </div>
        <select 
          value={
            locIs("Chennai") ? "Chennai" :
            locIs("Bangalore") ? "Bangalore" :
            locIs("Coimbatore") ? "Coimbatore" :
            locIs("Mumbai") ? "Mumbai" :
            locIs("Delhi") ? "Delhi" :
            locIs("Selur") ? "Selur" :
            locIs("Thoothukudi") ? "Thoothukudi" : ""
          } 
          onChange={(e) => handleSelect("loc", e.target.value)}
          className="block w-full pl-11 pr-10 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-gray-50 hover:bg-white transition-all text-sm font-medium appearance-none cursor-pointer"
        >
          <option value="">All Locations</option>
          <option value="Chennai">Chennai</option>
          <option value="Bangalore">Bangalore</option>
          <option value="Coimbatore">Coimbatore</option>
          <option value="Selur">Selur</option>
          <option value="Thoothukudi">Thoothukudi</option>
          <option value="Mumbai">Mumbai</option>
          <option value="Delhi">Delhi</option>
        </select>
      </div>

      <div className="relative w-full md:w-1/4 md:ml-auto">
        <div className="flex items-center gap-3 w-full justify-end group">
          <ArrowDownUp className="h-4 w-4 text-gray-400 hidden lg:block group-focus-within:text-primary" />
          <select 
            value={searchParams.get("sort") || "most"} 
            onChange={(e) => handleSelect("sort", e.target.value)}
            className="block w-full md:w-auto pl-4 pr-10 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white hover:bg-gray-50 transition-all text-sm font-bold shadow-sm appearance-none cursor-pointer text-gray-800"
          >
            <option value="most">Sort: Most Reviewed</option>
            <option value="highest">Sort: Highest Rated</option>
            <option value="recent">Sort: Recently Reviewed</option>
          </select>
        </div>
      </div>
    </div>
  );
}
