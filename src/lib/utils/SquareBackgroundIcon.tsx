import { ColorScheme } from "@/types/BizInfo";
import React from "react";
import AppColor from "../config/AppColors";

export type ImageProps = {
  colorScheme: ColorScheme;
  svgIcon: any;
  showBg?: boolean;
};

export const SquareBackgroundIcon = ({
  colorScheme,
  svgIcon,
  showBg = false
}: ImageProps) => {
  return (
    <div className="flex items-center justify-center w-10 h-10 rounded-[6px]"
      style={{
        backgroundColor: showBg ? colorScheme?.primaryBgLight : "transparent",
      }}>
      <div className="flex items-center justify-center text-primary w-8 h-8">{svgIcon}</div>
    </div>
  );
};
