'use client';
import { Slider } from "@mui/material";
import React, { useState } from "react";

export default function CustomRangeSlider({ minValue, maxValue }) {
  const [range, setRange] = useState<number[]>([minValue, maxValue]);

  const handleRangeChange = (
    event: Event,
    newValue: number | number[],
    activeThumb: number
  ) => {
    if (Array.isArray(newValue)) {
      setRange(newValue);
    }
  };

  const [minRange, maxRange] = range;

  return (
    <div className="w-full">
      <div className="mt-2">
        <Slider
          value={range}
          onChange={handleRangeChange}
          valueLabelDisplay="off"
          min={minValue}
          max={maxValue}
          disableSwap
          //   sx={{
          //     color: "#6366F1",
          //     height: 6,
          //     "& .MuiSlider-thumb": {
          //       height: 20,
          //       width: 20,
          //       backgroundColor: "#fff",
          //       border: "2px solid currentColor",
          //       "&:hover": {
          //         boxShadow: "0 0 0 8px rgba(99,102,241,0.16)",
          //       },
          //     },
          //     "& .MuiSlider-track": {
          //       border: "none",
          //     },
          //     "& .MuiSlider-rail": {
          //       opacity: 0.6,
          //       backgroundColor: "#d1d5db",
          //     },
          //   }}
        />
      </div>

      <div className="flex justify-between items-center px-1">
        <span className="text-sm font-medium text-gray-700">
          Min: <span className="font-bold text-gray-600">{minRange}</span>
        </span>
        <span className="text-sm font-medium text-gray-700">
          Max: <span className="font-bold text-gray-600">{maxRange}</span>
        </span>
      </div>
    </div>
  );
}
