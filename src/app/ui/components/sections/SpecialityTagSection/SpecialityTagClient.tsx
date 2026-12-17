'use client';
import AppColor from "@/lib/config/AppColors";
import { ColorScheme, BizInfo } from "@/types/BizInfo";

export default function SpecialityTagsClient({
  bizData,
  bgColor,
}: {
  bizData: BizInfo;
  bgColor: any
}) {
    return (
    <div className="w-full">
      {bizData.business.specialityTags.length > 0 && (
        <ul className="flex flex-wrap justify-start gap-2 overflow-x-auto scrollbar-hide touch-pan-x overscroll-x-contain">
          {bizData.business.specialityTags.map((tag, i) =>
            tag ? (
              <li key={i} className="feature-badge text-[8px] md:text-xs py-[2px] bg-[var(--bg-color)] tracking-[0.12em] md:py-1 text-inherit shrink-0 whitespace-nowrap"
              style={{"--bg-color": bgColor} as React.CSSProperties}>
                {tag}
              </li>
            ) : null,
          )}
        </ul>
      )}
    </div>
  );

  return (
    <ul className="flex flex-wrap justify-start">
       {/* overflow-scroll scrollbar-width:none */}
       {bizData.business.specialityTags.length > 0 && (
        <div className="flex flex-wrap gap-2 font-semibold">
          {bizData.business.specialityTags.map((tag, i) =>
            tag ? (
              <span
                key={i}
                className="feature-badge"
              >
                {tag}
              </span>
            ) : null
          )}
        </div>
      )}
      {/* {bizData.business.specialityTags.map((tag, index) => (
        <li
          key={index}
          className="opacity-60 w-fit  mx-1 mb-2 rounded-md text-wrap font-semibold m-2 px-3 py-1"//tagCardBackground
          style={{
            color: `${AppColor.black}`,
            // borderColor: `${borderColor}`,
            backgroundColor: `${AppColor.white}`,
          }}
        >
          {tag}
        </li>
      ))} */}
    </ul>
  );
}
