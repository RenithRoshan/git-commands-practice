"use client";
import SearchToolbar from "./components/SearchToolbar";
import SearchEmptyState from "./components/SearchEmptyState";
import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import SearchLoadingState from "./components/SearchLoadingState";
import { BusinessCard } from "@/app/ui/components/BusinessCard";
import CustomCategoryChip from "@/app/ui/components/CustomCategoryChip";
import { BizSearchModel } from "@/types/BizSearchModel";
import { ResponsivePagination } from "@/app/ui/components/shared/ResponsivePagination";
import { useInfiniteScroll } from "@/app/ui/components/shared/UseInfiniteScroll";
import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { LocationMatchPriority } from "@/enums/LocationMatchPriority";
import { MapPin, Building2, Map, Sparkles } from "lucide-react";
import { Seperator } from "@/app/ui/components/shared/Seperator";

interface Props {
  results: BizSearchModel;
  loading: boolean;
  query: string;
  viewType: "list" | "grid";
  onViewChange: (view: "list" | "grid") => void;
  chipResults: string[];
  onSortChange: (value: string) => void;
  pageLimit: string;
  onLimitChange: (limit: string) => void;
  onRatingChange: (rating: string) => void;
  page: number;
  setPage: any;
  search: any;
}

export const SearchResults = ({
  results,
  loading,
  query,
  viewType,
  onViewChange,
  chipResults,
  onSortChange,
  onLimitChange,
  onRatingChange,
  page,
  setPage,
  search,
}: Props) => {
  const [filterChip, setFilterChip] = useState<string[]>([]);
  const [localBizCardModel, setBizCardModel] = useState<BizSearchModel>(
    BizSearchModel.empty(),
  );

  useEffect(() => {
    setFilterChip(chipResults);
  }, [chipResults]);

  useEffect(() => {
    if (!results) return;

    const isFirstPage = page === 0;

    if (isFirstPage) {
      setBizCardModel(
        new BizSearchModel(results.data ?? [], results.pagination),
      );
    } else {
      setBizCardModel((prev) => {
        const incoming = results.data ?? [];
        const existingIds = new Set(prev.data.map((item) => item.bizId));

        const uniqueIncoming = incoming.filter(
          (item) => !existingIds.has(item.bizId),
        );

        return new BizSearchModel(
          [...prev.data, ...uniqueIncoming],
          results.pagination,
        );
      });
    }
  }, [results]);

  const toggleFavourite = useCallback((slug: string) => {
    setBizCardModel(
      (prev) =>
        new BizSearchModel(
          prev.data.map((biz) =>
            biz.slugName === slug ? biz.toggleFavourite() : biz,
          ),
          prev.pagination,
        ),
    );
  }, []);

  const isListView = viewType === "list";

  const handleRemove = useCallback((filterToRemove: string) => {
    setFilterChip((prev) => prev.filter((f) => f !== filterToRemove));
  }, []);

  const handleClear = useCallback(() => {
    setFilterChip([]);
  }, []);

  const { sentinelRef } = useInfiniteScroll({
    loading,
    hasNextPage: localBizCardModel.pagination.hasNext,
    onLoadMore: () => {
      const nextPage = page + 1;
      setPage(nextPage);

      search({
        pageNo: nextPage,
      });
    },
  });

  const groupedResults = useMemo(() => {
    const groups = {
      areaAndCity: [] as BizSearchModel["data"],
      cityOnly: [] as BizSearchModel["data"],
      stateOnly: [] as BizSearchModel["data"],
      other: [] as BizSearchModel["data"],
    };

    localBizCardModel.data.forEach((biz) => {
      switch (biz.locPriority) {
        case LocationMatchPriority.AREA_AND_CITY:
          groups.areaAndCity.push(biz);
          break;
        case LocationMatchPriority.CITY_ONLY:
          groups.cityOnly.push(biz);
          break;
        case LocationMatchPriority.STATE_ONLY:
          groups.stateOnly.push(biz);
          break;
        default:
          groups.other.push(biz);
      }
    });

    return groups;
  }, [localBizCardModel.data]);

  useEffect(() => {
    if (loading) return;

    const existingScript = document.getElementById("dynamic-schema-script");
    if (existingScript) {
      existingScript.remove();
    }

    if (localBizCardModel.isEmpty || localBizCardModel.data.length < 3) {
      const noindex = document.createElement("meta");
      noindex.name = "robots";
      noindex.content = "noindex";
      document.head.appendChild(noindex);
      return;
    }

    const schema = {
      "@context": "https://schema.org",
      "@type": "SearchResultsPage",
      name: `Search: ${query || "Businesses"} in QTick Biz Profile`,
      description: `Found ${localBizCardModel.data.length} businesses matching your search on QTick`,
      url: window.location.href,
      searchResults: {
        "@type": "ItemList",
        numberOfItems: localBizCardModel.data.length,
        itemListElement: localBizCardModel.data.map((biz, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "LocalBusiness",
            name: biz.name,
            url: `${window.location.origin}/${biz.slugName}`,
            image: biz.qlogo || biz.banners?.[0] || "",
            address: {
              "@type": "PostalAddress",
              streetAddress: biz.landmark || "",
              addressLocality: biz.location || "Your City",
              addressRegion: "Tamil Nadu",
              addressCountry: "IN",
            },
            telephone: biz.phone || "",
            aggregateRating:
              biz.rating > 0
                ? {
                    "@type": "AggregateRating",
                    ratingValue: biz.rating,
                    reviewCount: biz.reviewCount || 1,
                  }
                : undefined,
          },
        })),
      },
    };

    const script = document.createElement("script");
    script.id = "dynamic-schema-script";
    script.type = "application/ld+json";
    script.text = JSON.stringify(schema);
    document.head.appendChild(script);

    return () => {
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, [localBizCardModel, query, loading]);

  const getSectionIcon = (groupKey: string) => {
    const iconMap = {
      areaAndCity: <MapPin className="w-6 h-6" />,
      cityOnly: <Building2 className="w-6 h-6" />,
      stateOnly: <Map className="w-6 h-6" />,
      other: <Sparkles className="w-6 h-6" />,
    };
    return iconMap[groupKey as keyof typeof iconMap];
  };

  const getSectionColor = (groupKey: string) => {
    const colorMap = {
      areaAndCity: "bg-primary-lightest/50 text-primary",
      cityOnly: "bg-purple-100 text-purple-600",
      stateOnly: "bg-orange-100 text-orange-600",
      other: "bg-green-100 text-green-600",
    };
    return colorMap[groupKey as keyof typeof colorMap];
  };

  return (
    <section className="search-results">
      <CustomCategoryChip
        activeFilters={filterChip}
        onRemoveFilter={handleRemove}
        onClearAll={handleClear}
      />

      <SearchToolbar
        viewType={viewType}
        onViewChange={onViewChange}
        onSortChange={onSortChange}
        onLimitChange={onLimitChange}
        onRatingChange={onRatingChange}
      />

      {loading && page == 0 ? (
        <SearchLoadingState viewType={viewType} count={4} />
      ) : localBizCardModel.isEmpty ? (
        <SearchEmptyState query={query} />
      ) : (
        <div className="flex flex-col gap-8">
          {Object.entries(groupedResults).map(([groupKey, items], index) => {
            if (items.length === 0) return null;

            const titleMap: Record<string, string> = {
              areaAndCity: "Around Your Area",
              cityOnly: "More in Your City",
              stateOnly: "More Across Your State",
              other: "Explore More Businesses",
            };

            const isNotFirst =
              index > 0 &&
              Object.entries(groupedResults)
                .slice(0, index)
                .some(([_, prevItems]) => prevItems.length > 0);

            return (
              <div key={groupKey} className="group-section">
                {isNotFirst && <Seperator />}

                {/* Section Header */}
                <div className="flex justify-start items-center w-full gap-4 mb-4">
                  <div
                    className={`p-3 rounded-lg ${getSectionColor(groupKey)}`}
                  >
                    {getSectionIcon(groupKey)}
                  </div>
                  <div className="flex flex-col md:flex-row md:justify-between items-start md:gap-3 w-full">
                    <h2 className="text-2xl font-bold text-gray-900">
                      {titleMap[groupKey]}
                    </h2>
                    <p className="text-sm text-gray-700 font-medium">
                      {items.length} {items.length === 1 ? "result" : "results"}
                    </p>
                  </div>
                </div>

                {/* Business Cards */}
                <ul
                  className={`${
                    isListView
                      ? "search-list-grid"
                      : "search-grid"
                  } w-full`}
                >
                  {items.map((biz) => (
                    <li
                      key={biz.bizId}
                      className={`w-full ${!isListView && "md:max-w-md"}`}
                    >
                      <BusinessCard
                        result={biz}
                        viewType={viewType}
                        onToggleFavourite={toggleFavourite}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}

          {localBizCardModel?.pagination && (
            <ResponsivePagination
              pagination={localBizCardModel.pagination}
              onPageChange={setPage}
              loading={loading}
              sentinelRef={sentinelRef}
            />
          )}
        </div>
      )}
    </section>
  );
};
