"use client"  
import FilterBizContext from "@/context/FilterBizContext";
import { RatingFilter } from "@/enums"; 
import { useContext, useEffect } from "react";

export default function RatingFilterGroup({ selectedRating, setSelectedRating }) {
  
  const filterBizService = useContext(FilterBizContext);
  
  const handleRatingsChange = (rating: any) => {
    setSelectedRating(rating);
    filterBizService.updateFilterBizInfoRating(rating);
  };
 
  useEffect(() => {
    if (selectedRating === undefined) {
      setSelectedRating(RatingFilter.ALL);
    }
  }, [selectedRating, setSelectedRating]);

  return (
    <div className="flex flex-row mb-6">
      {Object.entries(RatingFilter)
        .filter(([key]) => isNaN(Number(key)))
        .map(([key, value]) => {
          const isAll = value === RatingFilter.ALL;
          const isFour = value === RatingFilter.FOUR_PLUS;
          const id = isAll ? 'All' : `${value}`;
          const isChecked = selectedRating === value as RatingFilter;

          return (
            <div key={key} className="filterFlex">
              <input
                type="checkbox"
                className="btn-check hidden"
                name="ratingsfilter"
                id={id}
                checked={isChecked}
                onChange={() => handleRatingsChange(value as RatingFilter)}
              />
              <label
                className={`filter-pannel-btn ux-hover-standard text-center`}
                htmlFor={id}> 
                <span className="font-semibold text-sm">{isAll? `\u2605 ${"All"}` : `\u2605 ${value} ${"\u002B"}` }</span>
              </label>
            </div>
          );
        })}
    </div>
  );
}

