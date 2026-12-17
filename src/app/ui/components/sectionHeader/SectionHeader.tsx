"use client";
import React from "react";
import { ColorScheme } from "@/types/BizInfo";
import { SearchBoxV2 } from "../SearchBox";
import { SectionSecontaryTitle } from "./SectionSecondaryTitle";
import { SectionPrimaryTitle } from "./SectionPrimaryTitle";

// export const SectionHeader = ({
//   id,
//   primaryTitle,
//   secondaryTitle,
//   highlightWord,
//   colorScheme,
//   showSearch = false,
//   handleChange,
//   searchPlaceHolder,
// }: {
//   id: string;
//   primaryTitle: string;
//   secondaryTitle: string;
//   highlightWord: string;
//   colorScheme: ColorScheme;
//   showSearch?: boolean;
//   handleChange?: React.ChangeEventHandler<HTMLInputElement>;
//   searchPlaceHolder?: string;
// }) => {
//   return (
//     <div className="flex flex-col">
//       <SectionSecondayTitle title={secondaryTitle} />
//       <SectionPrimaryTitle
//         id={id}
//         text={primaryTitle}
//         colorScheme={colorScheme}
//         highlightText={highlightWord}
//         showSearch={showSearch}
//         handleChange={handleChange}
//         searchPlaceHolder={searchPlaceHolder}
//       />
//     </div>
//   );
// };

export const SectionHeaderV2 = ({
  primaryTitle,
  secondaryTitle,
  showSearch = false,
  handleChange,
  searchPlaceHolder,
}: {
  primaryTitle: string;
  secondaryTitle?: string;
  showSearch?: boolean;
  handleChange?: React.ChangeEventHandler<HTMLInputElement>;
  searchPlaceHolder?: string;
}) => {
  const hasSubtitle = !!secondaryTitle;
  const hasTitle = !!primaryTitle || !!secondaryTitle;

  return (
    <header
      className="flex flex-col md:flex-row md:justify-between md:items-center gap-4"
    >
      {/* Left side */}
      {hasTitle && (
        <div
          className={`flex flex-col justify-start 
        ${hasSubtitle ? "gap-0.5 pb-4" : "pb-2"}`}
        >
          <SectionPrimaryTitle primaryTitle={primaryTitle} />

          {hasSubtitle && (
            <div className="responsive text-start">
              <SectionSecontaryTitle
                text={secondaryTitle}
                showSearch={showSearch}
              />
            </div>
          )}
        </div>
      )}

      {/* Search */}
      {showSearch && (
        <div className="w-full md:w-auto md:min-w-[300px] pb-2">
          <SearchBoxV2
            handleChange={handleChange}
            placeholder={searchPlaceHolder || "Search within this business..."}
          />
        </div>
      )}
    </header>
  );
};
