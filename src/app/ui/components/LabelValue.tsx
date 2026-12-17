import React from 'react';
import { ColorScheme } from "@/types/BizInfo";

interface LabelValueProps {
  label: string;
  value: number;
  colorScheme: ColorScheme;
}

export const LabelValue = ({ label, value, colorScheme }: LabelValueProps) => {
  return (
    <div className="flex flex-col items-center text-center gap-1 w-full">
      <span
        className="font-extrabold text-lg md:text-xl truncate"
        style={{ color: colorScheme.onPrimaryBg }}
        title={String(value)}
      >
        {value.toLocaleString()}
      </span>
      <span
        className="text-xs md:text-sm leading-tight line-clamp-2"
        style={{ color: colorScheme.onPrimaryBg }}
        title={label}
      >
        {label}
      </span>
    </div>
  );
};
