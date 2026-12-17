import { ColorScheme } from "@/types/BizInfo";
import React from "react";
import AppColor from "../config/AppColors";

export type ImageProps = {
  colorScheme: ColorScheme;
  svgIcon: any;
  showBg?: boolean;
};

export const CircleBackgroundIcon = ({
  colorScheme,
  svgIcon,
  showBg = false
}: ImageProps) => {
  return (
    <div className={`flex ${showBg && "items-center justify-center w-12 h-12"} rounded-full`}
      style={{
        backgroundColor: showBg ? colorScheme?.primaryLight : "transparent",
      }}>
      <div className={`flex items-center justify-center w-6 h-6 md:w-8 md:h-8`}>{svgIcon}</div>
    </div>
  );
};
