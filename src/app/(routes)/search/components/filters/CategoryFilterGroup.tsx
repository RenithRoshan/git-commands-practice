"use client";
import FilterBizContext from "@/context/FilterBizContext";
import React, { useContext, useEffect } from "react";

export default function CategoryFilterGroup({
  categories,
  selectedBizType,
  setSelectedBizType,
}) {
  const filterBizService = useContext(FilterBizContext);

  const handleCategoryChange = (bizType: string) => {
    // const newSelectedCategories = selectedCategories.includes(bizType)
    //   ? selectedCategories.filter(cat => cat !== bizType)
    //   : [...selectedCategories, bizType];

    setSelectedBizType((prev) => (prev === bizType ? "" : bizType));

    filterBizService.updateFilterBizInfoCategory(bizType);
  };

  return (
    <div className="w-full mb-6">
      <span className="filter-label">Categories</span>
      <div className="filter-full-btn space-x-0.5 space-y-1 mt-2">
        {categories.map((bizType) => {
          const isSelected = selectedBizType === bizType;
          return (
            <label
              key={bizType}
              className={`filter-pannel-btn ux-hover-standard flex-auto text-center cursor-pointer ${
                isSelected ? "bg-primary text-white" : null
              }`}
            >
              <input
                type="checkbox"
                className="hidden"
                checked={isSelected}
                onChange={() => handleCategoryChange(bizType)}
              />
              {bizType}
            </label>
          );
        })}
      </div>
    </div>
  );
}
