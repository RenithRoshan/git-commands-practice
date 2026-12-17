import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ALL_CATEGORIES, RatingFilter } from "@/enums";
import {
  createUrl,
  storeSearchId,
  getSearchId,
  getSearchIdKey,
} from "@/lib/utils/utils";
import { getStoredBizRoles } from "@/lib/utils/authUtils";
import { FilterBizProps } from "@/types/FilterBizProps";
import { useLocation } from "@/context/LocationContext";
import { SortOption } from "@/enums/SortOption";
import { BizSearchModel } from "@/types/BizSearchModel";
import { LimitOption } from "@/enums/LimitOptions";
import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";

// Module-level (not component state), so it survives a component
// unmount/remount — e.g. browser back navigation from a business profile
// page to the results list — within the same tab, without needing a full
// caching library. Keyed by everything that actually affects the API
// response; a request identical to one already cached skips the network
// call entirely instead of hitting the server (and writing a fresh
// bizSearch + matched-action doc) again for data that hasn't changed.
type SearchCacheEntry = { model: BizSearchModel; timestamp: number };
const searchResultsCache = new Map<string, SearchCacheEntry>();
const SEARCH_CACHE_TTL_MS = 3 * 60 * 1000;
const SEARCH_CACHE_MAX_ENTRIES = 20;

function getCachedSearch(key: string): BizSearchModel | undefined {
  const entry = searchResultsCache.get(key);
  if (!entry) return undefined;
  if (Date.now() - entry.timestamp > SEARCH_CACHE_TTL_MS) {
    searchResultsCache.delete(key);
    return undefined;
  }
  return entry.model;
}

function setCachedSearch(key: string, model: BizSearchModel): void {
  if (searchResultsCache.size >= SEARCH_CACHE_MAX_ENTRIES) {
    const oldestKey = searchResultsCache.keys().next().value;
    if (oldestKey !== undefined) searchResultsCache.delete(oldestKey);
  }
  searchResultsCache.set(key, { model, timestamp: Date.now() });
}

type SearchParams = {
  pageNo: number;
  query?: string;
  loc?: string;
  category?: string;
  filters?: FilterBizProps;
  sortBy?: SortOption;
  limitBy?: LimitOption;
  rating?: RatingFilter;
  area?: string;
};

export function useSearchLogic({
  initialQuery = "",
  initialCategory = "",
  initialView = "grid" as "grid" | "list",
  initialLocation = "",
}: {
  initialQuery?: string;
  initialCategory?: string;
  initialView?: "grid" | "list";
  initialLocation?: string;
} = {}) {
  const isMobile = useMediaQuery(breakpoints.mobile);

  const router = useRouter();
  const searchParams = useSearchParams();
  const isInitialMount = useRef(true);
  const isUpdatingURL = useRef(false);
  const { location: geoLocation } = useLocation();
  const prevSearchParamsRef = useRef<{
    q: string;
    loc: string;
    cat: string;
    area: string;
    sort: SortOption;
    pageLimit: LimitOption;
    rating: RatingFilter;
  }>({
    q: "",
    loc: "",
    cat: "",
    area: "",
    sort: SortOption.RELEVANCE,
    pageLimit: LimitOption.TWENTY,
    rating: RatingFilter.ALL,
  });

  const [query, setQuery] = useState(initialQuery);
  const [bizCategory, setBizCategory] = useState(initialCategory);
  const [viewType, setViewType] = useState<"grid" | "list">(initialView);
  const [initialLocationQuery, setInitialLocation] = useState<
    string | undefined
  >(initialLocation);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<BizSearchModel>();
  const [filteredResults, setFilteredResults] = useState<BizSearchModel>();
  const [chipResults, setChipResults] = useState<(string | number)[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [sort, setSort] = useState<SortOption>(SortOption.RELEVANCE);
  const [pageLimit, setPageLimit] = useState<LimitOption>(LimitOption.FIFTEEN);
  const [ratingValue, setRatingValue] = useState<RatingFilter>(
    RatingFilter.ALL,
  );
  const [filters, setFilters] = useState<FilterBizProps>({
    // rating: RatingFilter.ALL,
    bizType: "",
    query: "",
    serviceType: [],
    priceCategory: "",
    distance: 0,
  });
  const [page, setPage] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  //Pagination useEffect
  // useEffect(() => {
  //   if (isInitialMount.current) return;
  //   // if (initialLocationQuery) return;
  //   // if (page === 0) return;
  //   console.log("Page changed:", page);
  //   if (!loading)
  //     search({
  //       query: query,
  //       loc: activeLocation(),
  //       category: bizCategory,
  //       filters: filters,
  //       sortBy: sort,
  //       limitBy: pageLimit,
  //       rating: ratingValue,
  //       pageNo: page,
  //     });
  // }, [page]);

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

    return "Chennai";
  }, [
    geoLocation.city,
    geoLocation.loading,
    geoLocation.error,
    geoLocation.area ?? "",
  ]);

  const search = useCallback(
    async ({
      pageNo: pageNo = 0,
      query: q = query,
      // Location Priority: URL Parameter > Initial Context (from dynamic slug) > Geo-Location > Chennai Fallback
      loc = searchParams?.get("loc")?.trim() ||
        initialLocationQuery ||
        activeLocation(),
      category: cat = bizCategory,
      filters: appliedFilters = filters,
      sortBy = sort,
      limitBy = pageLimit,
      rating = ratingValue,
      area,
    }: SearchParams) => {
      let selectedCategory = cat.trim() || "";
      if (bizCategory && bizCategory != ALL_CATEGORIES) {
        selectedCategory = bizCategory;
      }

      const category =
        selectedCategory != ALL_CATEGORIES ? selectedCategory : "";

      const searchCity = loc || activeLocation();
      if (!searchCity) return;

      const searchArea =
        area !== undefined ? area : (searchParams?.get("a")?.trim() ?? "");

      const isSearchCityMatchingGeoCity = searchCity === geoLocation?.city;
      const lat = isSearchCityMatchingGeoCity
        ? (geoLocation.coords?.latitude ?? 0)
        : 0;
      const long = isSearchCityMatchingGeoCity
        ? (geoLocation.coords?.longitude ?? 0)
        : 0;
      const state = isSearchCityMatchingGeoCity
        ? (geoLocation.state ?? "")
        : "";

      const searchIdKey = `${q?.trim() || ""}|${searchCity}|${searchArea}|${category}`;

      const existingSearchId = getSearchIdKey() === searchIdKey ? getSearchId() : undefined;

      const requestCacheKey = JSON.stringify({
        name: q?.trim() || "",
        city: searchCity,
        area: searchArea,
        category,
        rating: Number(rating),
        serviceType: appliedFilters.serviceType || [],
        priceCat: appliedFilters.priceCategory || "",
        distance: appliedFilters.distance || undefined,
        sortBy,
        latitude: lat,
        longitude: long,
        state,
        page: pageNo,
        limit: Number(limitBy),
      });

      const cachedModel = getCachedSearch(requestCacheKey);
      if (cachedModel) {
        // Identical request already served recently (e.g. a remount from
        // browser back navigation) — restore it synchronously instead of
        // hitting the API again.
        setResults(cachedModel);
        setFilteredResults(cachedModel);
        setError(null);

        if (cachedModel.data.length > 0 && getSearchIdKey() !== searchIdKey) {
          storeSearchId(cachedModel.data[0].searchId, searchIdKey);
        }

        return;
      }

      setLoading(true);
      setError(null);

      console.log(
        "Performing search with params:",
        JSON.stringify({
          q,
          loc: searchCity,
          area: searchArea,
          category,
          filters: appliedFilters,
          sortBy,
          limitBy,
          rating,
          pageNo,
          latitude: lat,
          longitude: long,
        }),
      );

      try {
        if (abortRef.current && !abortRef.current.signal.aborted) {
          abortRef.current.abort();
        }

        const controller = new AbortController();
        abortRef.current = controller;

        const res = await fetch("/api/biz/search", {
          method: "POST",
          signal: controller.signal,
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: q?.trim() || "",
            city: searchCity,
            area: searchArea,
            category: category,
            rating: Number(rating),
            serviceType: appliedFilters.serviceType || [],
            priceCat: appliedFilters.priceCategory || "",
            distance: appliedFilters.distance || undefined,
            sortBy,
            latitude: lat,
            longitude: long,
            state: state,
            page: pageNo,
            limit: Number(limitBy),
            bizRoles: getStoredBizRoles(),
            searchId: existingSearchId || "",
          }),
        });

        if (!res.ok) throw new Error("Failed to fetch results");

        const json = await res.json();
        const model = BizSearchModel.fromJson(json);

        setResults(model);
        setFilteredResults(model);
        setCachedSearch(requestCacheKey, model);

        if (model.data.length > 0 && getSearchIdKey() !== searchIdKey) {
          // Same query as last time (e.g. a remount from browser back
          // navigation to the results list) → keep the existing searchId
          // instead of overwriting it with the fresh one the server just
          // generated, so a search "session" survives bouncing back and
          // forth into business pages.
          storeSearchId(model.data[0].searchId, searchIdKey);
        }
      } catch (err: any) {
        if (err.name === "AbortError") {
          // Silently ignore aborted requests
          console.log("Previous request aborted");
          return;
        }
        console.error("Search failed:", err);
        setError("Unable to load results. Please try again.");
        setResults(BizSearchModel.empty());
        setFilteredResults(BizSearchModel.empty());
      } finally {
        setLoading(false);
      }
    },
    [
      query,
      bizCategory,
      filters,
      sort,
      pageLimit,
      ratingValue,
      activeLocation,
      page,
      initialLocationQuery,
    ],
  );

  useEffect(() => {
    if (isUpdatingURL.current) {
      isUpdatingURL.current = false;
      return;
    }

    console.log("Search Params changed:", searchParams?.toString());

    const currentParams = {
      q: searchParams?.get("q")?.trim() || "",
      // Maintain context for dynamic city pages via initialLocationQuery
      loc:
        searchParams?.get("loc")?.trim() ||
        initialLocationQuery ||
        geoLocation.city ||
        "",
      cat: searchParams?.get("cat")?.trim() || "",
      area: searchParams?.get("a")?.trim() ?? geoLocation.area ?? "",
      sort: sort,
      pageLimit: pageLimit,
      rating: ratingValue,
    };

    const prevParams = prevSearchParamsRef.current;

    const urlParamsChanged =
      currentParams.q !== prevParams.q ||
      currentParams.loc !== prevParams.loc ||
      currentParams.cat !== prevParams.cat ||
      currentParams.area !== prevParams.area;

    const sortOrFilterChanged =
      currentParams.sort !== prevParams.sort ||
      currentParams.pageLimit !== prevParams.pageLimit ||
      currentParams.rating !== prevParams.rating;

    console.log("Comparison:", {
      urlParamsChanged,
      sortOrFilterChanged,
      current: currentParams,
      previous: prevParams,
    });

    if (urlParamsChanged) {
      if (searchParams?.has("q")) setQuery(currentParams.q);
      if (searchParams?.has("cat")) setBizCategory(currentParams.cat);
      setPage(0);
      // Only clear initialLocation if a new location is explicitly provided in the URL
      if (searchParams?.has("loc")) setInitialLocation(undefined);
    }

    if (
      !isInitialMount.current ||
      currentParams.q ||
      currentParams.loc ||
      currentParams.cat ||
      initialCategory ||
      initialQuery
    ) {
      if (urlParamsChanged || isInitialMount.current) {
        setPage(0);
        search({
          query: currentParams.q || query,
          loc: currentParams.loc || initialLocationQuery,
          category: currentParams.cat || bizCategory,
          pageNo: 0,
          area: currentParams.area,
        });
      } else if (sortOrFilterChanged) {
        setPage(0);
        search({
          loc: currentParams.loc || initialLocationQuery,
          category: currentParams.cat || bizCategory,
          filters: filters,
          sortBy: currentParams.sort,
          limitBy: currentParams.pageLimit,
          rating: currentParams.rating,
          pageNo: 0,
          area: currentParams.area,
        });
      }
    }

    prevSearchParamsRef.current = currentParams;
    isInitialMount.current = false;
  }, [
    searchParams,
    sort,
    pageLimit,
    ratingValue,
    geoLocation.city,
    geoLocation.area,
  ]);

  const handleFiltersApplied = (appliedFilters: FilterBizProps) => {
    setFilters(appliedFilters);
    setBizCategory(appliedFilters.bizType || "");
    const chips = [
      ...(appliedFilters.bizType ? [appliedFilters.bizType] : []),
      ...appliedFilters.serviceType,
      ...(appliedFilters.priceCategory ? [appliedFilters.priceCategory] : []),
      ...(appliedFilters.distance > 0 ? [`${appliedFilters.distance} km`] : []),
    ];

    setPage(0);
    setChipResults(chips);
    search({
      query: query,
      loc: activeLocation(),
      category: appliedFilters.bizType || bizCategory,
      filters: appliedFilters,
      sortBy: sort,
      limitBy: pageLimit,
      rating: ratingValue,
      pageNo: 0,
    });
  };

  const resetFilter = () => {
    const resetFilters: FilterBizProps = {
      // rating: RatingFilter.ALL,
      bizType: "",
      query: "",
      bizCategory: "",
      serviceType: [],
      priceCategory: "",
      distance: 0,
    };

    setFilters(resetFilters);
    setChipResults([]);
    setFilteredResults(results);
    setPage(0);
    search({
      query: query,
      loc: activeLocation(),
      category: bizCategory,
      filters: resetFilters,
      sortBy: sort,
      limitBy: pageLimit,
      rating: ratingValue,
      pageNo: 0,
    });
  };

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    setPage(0);
    const trimmed = query.trim();
    setQuery(trimmed);

    const params = new URLSearchParams(window.location.search);
    if (trimmed) {
      params.set("q", trimmed);
    } else {
      params.delete("q");
    }
    isUpdatingURL.current = true;
    router.replace(createUrl(window.location.pathname, params));

    search({
      query: trimmed,
      loc: searchParams?.get("loc")?.trim() || activeLocation(),
      pageNo: 0,
      area: searchParams?.get("a")?.trim(),
    });
  };

  const getCurrentPageUrl = () => {
    const params = new URLSearchParams(window.location.search);
    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  };

  const getNextPageUrl = () => {
    if (!results?.pagination?.hasNext) return null;
    const params = new URLSearchParams(window.location.search);
    params.set("page", (page + 1).toString());
    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  };

  const getPrevPageUrl = () => {
    if (page <= 0) return null;
    const params = new URLSearchParams(window.location.search);
    params.set("page", (page - 1).toString());
    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  };

  return {
    query,
    setQuery,
    location: activeLocation(),
    viewType,
    setViewType,
    setInitialLocation,
    bizCategory,
    setBizCategory,
    loading,
    error,
    results,
    filteredResults,
    chipResults,
    sort,
    setSort,
    pageLimit,
    setPageLimit,
    ratingValue,
    setRatingValue,
    page,
    setPage,
    handleSearch,
    handleFiltersApplied,
    resetFilter,
    search,
    getCurrentPageUrl,
    getNextPageUrl,
    getPrevPageUrl,
    totalResults: results?.pagination?.totalItems || 0,
  };
}
