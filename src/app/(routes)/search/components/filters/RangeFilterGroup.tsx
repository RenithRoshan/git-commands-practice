"use client"
import RangeSlider from "@/app/ui/components/range-slider";
import FilterBizContext from "@/context/FilterBizContext";
import { useEffect, useState, useContext } from "react";

type RangeFilterGroupProps = {
  title: string,
  defaultValue: number,
  onChange: (range: number) => void;
};

export default function RangeFilterGroup({ title, defaultValue, onChange}: RangeFilterGroupProps) {
  const [range, setRange] = useState<number>(defaultValue);  
  
  const filterBizService = useContext(FilterBizContext);

  const handleOnChangeDistance = (distance: number) => {
    setRange(distance)
    onChange(distance)
    filterBizService.updateFilterBizInfoDistance(distance)
  };
  useEffect(() => {
    setRange(defaultValue);
    onChange(defaultValue)
    }, [defaultValue, setRange]);
   
  return (
    <div className="mb-6 w-full">
  {/* Title centered */}
  <div className="flex justify-start items-center gap-2">
    <span className="filter-label">{title}</span>
    <span className="bg-gray-100 px-2 py-1 filter-label font-bold rounded">
      {range}
    </span>
    <span className="filter-label">KM</span>
  </div>

  {/* Range slider */}
  <RangeSlider
    defaultValue={defaultValue}
    onChange={(v)=> handleOnChangeDistance(v)}
  />
</div>
    
  );
}
