import AppColor from "@/lib/config/AppColors";
import { MoveRight } from "lucide-react";
import React from "react";

export const BranchNavigateArrow = ({ colorScheme }) => {
  return (
    <>
      <div className="flex flex-row">
        <div
          className="flex items-center rounded-full h-[24px] border-[1px] px-2.5 transition duration-500 hover:scale-110  hover:bg-gray-200 hover:shadow-xl"
          style={{
            backgroundColor: `${colorScheme.background}`,
            borderColor: `${colorScheme.primary}`,
          }}
        >
          <MoveRight style={{ color: colorScheme.onBackground }} />
        </div>
      </div>
    </>
  );
};
