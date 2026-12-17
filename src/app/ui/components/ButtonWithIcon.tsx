'use client';
import AppColor from "@/lib/config/AppColors";
import React from "react";

interface ButtonProps {
  className: string;
  icon: any;
  colorScheme: any;
  hideLable?:boolean
  label: string;
  labelColor: string | undefined;
  onClick: ()=>void;
  isEnable?:boolean
}

export const ButtonWithIcon = ({
  className,
  label,
  labelColor='',
  hideLable=true,
  icon,
  colorScheme,
  onClick,
  isEnable=true,
}: ButtonProps) => {
  return (
    <button
      className={className}
      style={{
        backgroundColor:isEnable ? `${colorScheme?.primaryColor??AppColor.primary}` : "bg-gray-200",
        color: `${colorScheme?.backgroundColor??AppColor.white}`,
        borderColor: AppColor.grey_lightest,
      }}
      onClick={onClick}
    >
      {icon}
      {hideLable ?
      <span className="hidden lg:block text-nowrap pl-4"
        style={{ 
          color: labelColor.length>0?`${labelColor}`:`${colorScheme?.backgroundColor??AppColor.white}`,
        }}> {label}
      </span> :
      <span className="text-[14px] md:text-[14px] lg:text-[14px]"
        style={{ 
          color: labelColor??`${colorScheme?.backgroundColor??AppColor.white}`,
        }}> {label}
      </span>}
    </button>
  );
};
