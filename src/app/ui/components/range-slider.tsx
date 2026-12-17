'use client';
import React, { useState } from "react";
import Slider from "rc-slider";
import "../../../../node_modules/rc-slider/assets/index.css";

type RangeSliderProps = {
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
};

export default function RangeSlider({
  min = 1,
  max = 100,
  step = 1,
  defaultValue = 100,
  onChange,
}: RangeSliderProps) {
  const [defValue, setDefaultValue] = useState<number>(defaultValue);

  const handleRangeChange = (values: number) => {
    if (Array.isArray(values)) {
      setDefaultValue(values[1]);
      onChange?.(values[1]);
    } else {
      setDefaultValue(values);
      onChange?.(values);
    }
  };

  return (
    <div className="searchBar-single-wrap px-2">
      <Slider
        range
        min={min}
        max={max}
        step={step}
        value={[1, defValue]}
        onChange={handleRangeChange}
        allowCross={false}
      />
    </div>
  );
}
