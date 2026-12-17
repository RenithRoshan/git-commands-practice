import { ColorScheme } from "@/types/BizInfo";
import React from "react";
import { SearchBoxV2 } from "../SearchBox";
import AppColor from "@/lib/config/AppColors";
import { toTitleCase } from "@/lib/utils/helpers";

// export const SectionPrimaryTitle = ({
//   id,
//   text,
//   highlightText,
//   colorScheme,
//   showSearch = false,
//   handleChange,
//   searchPlaceHolder,
// }: {
//   id: string;
//   text: string;
//   highlightText: string;
//   colorScheme: ColorScheme;
//   showSearch?: boolean;
//   handleChange?: React.ChangeEventHandler<HTMLInputElement>;
//   searchPlaceHolder?: string;
// }) => {
//   const words = text.split(" ");
//   const regex = new RegExp(`(${highlightText})`, "gi");
//   const parts = text.split(regex);

//   return (
//     <header className="flex flex-col md:flex-row justify-between w-full">
//       <h2 
//         id={id}
//         className="py-[4px] md:py-[18px] text-xl md:text-2xl font-bold"
//         style={{ color: colorScheme?.onBackgroundColor || AppColor.grey_dark }}
//       >
//         {parts.map((part, index) =>
//           part.toLowerCase() === highlightText.toLowerCase() ? (
//             <strong
//               key={index}
//               className="section-header-primary-highlight"
//               style={{
//                 color: colorScheme?.primaryHighlightColor || AppColor.primary,
//               }}
//             >
//               {part}
//             </strong>
//           ) : (
//             <span key={index}>{part}</span>
//           )
//         )}
//       </h2>

//       {showSearch && (
//         <div className="mt-4 md:mt-0">
//           <SearchBoxV2
//             handleChange={handleChange}
//             placeholder={searchPlaceHolder || "Search within this section..."}
//           />
//         </div>
//       )}
//     </header>
//   );
// };

export const SectionPrimaryTitle = ({
  showSearch = false,
  primaryTitle,
}: {
  primaryTitle?:string
  showSearch?: boolean;
}) => {
  if (!primaryTitle) return null;

  return (
    <h2
      className="text-base md:text-lg font-semibold tracking-wide"
    >
      {primaryTitle.toUpperCase()}
    </h2>
  );
};