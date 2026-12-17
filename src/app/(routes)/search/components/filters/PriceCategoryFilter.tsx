"use client"
import FilterBizContext from "@/context/FilterBizContext";
import React, { useContext, useEffect} from "react";


export default function PriceCategoryFilter(
  { categories,
    selectedPriceCategory,
    setSelectedPriceCategory,
  }) {  

  const filterBizService = useContext(FilterBizContext);
    
  const handlePriceCategoryChange = (category:string) => {
    setSelectedPriceCategory((prev)=>prev===category ? "" : category);
    filterBizService.updateFilterBizInfoPriceCategory(category)
  };
 
  return (
    <div className="w-full mb-6">

    <span className="filter-label">Price Category</span>

    <div className="filter-full-btn space-x-0.5 mt-2">
      {categories.map((category: string, i: number) => {
        const isChecked = selectedPriceCategory === category;

        return <label
        key={i}
        className={`filter-pannel-btn ux-hover-standard flex-auto text-center cursor-pointer ${
          isChecked ? "bg-primary text-white" : null
        }`}>
        <input
          type="checkbox"
          className="hidden"
          checked={isChecked}
          onChange={() => handlePriceCategoryChange(category)}
        />
        {category}
      </label>
      })}
    </div>
  </div>
  );
}
