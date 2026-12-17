"use client";

import CustomSortDropdown from "@/app/ui/components/CustomDropdownChip";
import { List, Grid, ArrowDownUp, Menu, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { BsList, BsUiRadiosGrid } from "react-icons/bs";
import { ViewButton } from "./ViewButton";
import { SortOption } from "@/enums/SortOption";
import { LimitOption } from "@/enums/LimitOptions";
import { RatingFilter } from "@/enums/RatingFilter";
import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";

interface SearchToolbarProps {
  viewType: "list" | "grid";
  onViewChange: (view: "list" | "grid") => void;
  onSortChange?: (sort: string) => void;
  onLimitChange?: (limit: string) => void;
  onRatingChange?: (rating: string) => void;
}

export default function SearchToolbar({
  viewType,
  onViewChange,
  onSortChange,
  onLimitChange,
  onRatingChange,
}: SearchToolbarProps) {
   const [selectedSort, setSelectedSort] = useState(SortOption.RELEVANCE);
  const [selectedLimit, setSelectedLimit] = useState(LimitOption.FIFTEEN);
  const [selectedRating, setSelectedRating] = useState<RatingFilter>(
    RatingFilter.ALL,
  );
    const isMobile = useMediaQuery(breakpoints.mobile);
  

  const handleSortChange = (sort: SortOption) => {
    setSelectedSort(sort);
    onSortChange?.(sort);
  };

  const handleLimitChange = (limit: LimitOption) => {
    setSelectedLimit(limit);
    onLimitChange?.(limit);
  };

  const handleSelectedRating = (rating: RatingFilter) => {
    setSelectedRating(rating);
    onRatingChange?.(rating);
  };

  const sortOptions = [
    { value: SortOption.RELEVANCE, label: "Relevance" },
    { value: SortOption.HIGHEST_RATED, label: "Top Rated" },
    { value: SortOption.MOST_LIKED, label: "Most Liked" },
    { value: SortOption.NEAREST, label: "Nearest" },
  ];

  const limitOptions = [
    { value: LimitOption.FIFTEEN, label: "15" },
    { value: LimitOption.THIRTY, label: "30" },
    { value: LimitOption.SIXTY, label: "60" },
  ];

  const RatingOptions = [
    { value: RatingFilter.ALL, label: "All" },
    { value: RatingFilter.TWO_PLUS, label: "2+" },
    { value: RatingFilter.THREE_PLUS, label: "3+" },
    { value: RatingFilter.FOUR_PLUS, label: "4+" },
  ];

  // useEffect(() => {
  //   if (isMobile && viewType !== "list") {
  //     onViewChange("list");
  //   }
  // }, [isMobile, viewType]);

  return (
    <div className="flex items-center justify-between mb-4">
      {/* <div className="w-full sm:w-1/2 lg:w-5/12 bg-red-50"> */}
      <ul className="flex items-center justify-start text-sm gap-2 rounded-md">
        <ViewButton
          type="list"
          active={viewType === "list"}
          onClick={() => onViewChange("list")}
        >
          <BsList />
          <span className="hidden md:block">List</span>
        </ViewButton>

        <ViewButton
          type="grid"
          active={viewType === "grid"}
          onClick={() => onViewChange("grid")}
        >
          <BsUiRadiosGrid />
          <span className="hidden md:flex">Grid</span>
        </ViewButton>
        {!isMobile && (
          <CustomSortDropdown
            icon={<Menu className="w-4 h-4 mr-1.5" />}
            className="min-w-4"
            selectedSort={selectedLimit}
            handleSortChange={handleLimitChange}
            data={limitOptions}
          />
        )}
      </ul>
      {/* </div> */}
      <div className="flex gap-2">
        <CustomSortDropdown
          icon={<Star className="w-4 h-4 mr-1.5 fill-primary" />}
          data={RatingOptions}
          selectedSort={selectedRating}
          handleSortChange={handleSelectedRating}
        />
        <CustomSortDropdown
          icon={<ArrowDownUp className="w-5 h-5 md:w-4 md:h-4 mr-1 md:mr-1.5" />}
          className=""
          showLabel={!isMobile}
          selectedSort={selectedSort}
          handleSortChange={handleSortChange}
          data={sortOptions}
        />
      </div>
    </div>
  );

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3 px-4">
      {/* View Toggle Buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => onViewChange("list")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            viewType === "list"
              ? "bg-primary text-white"
              : "bg-primaryLightest text-primaryDark hover:bg-primaryLightest/80"
          }`}
        >
          <List size={16} /> List
        </button>

        <button
          onClick={() => onViewChange("grid")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            viewType === "grid"
              ? "bg-primary text-white"
              : "bg-primaryLightest text-primaryDark hover:bg-primaryLightest/80"
          }`}
        >
          <Grid size={16} /> Grid
        </button>
      </div>
      <CustomSortDropdown
        selectedSort={selectedSort}
        handleSortChange={handleSortChange}
        data={sortOptions}
      />
    </div>
  );
}
