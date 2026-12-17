import { SearchCardGridProps } from "@/app/(routes)/search/components/SearchCardGrid";

import { Rating } from "@mui/material";
import { RatingInfo } from "./RatingInfo";
import { BizTypeSection } from "../../../common/BizTypeSection";
import Link from "next/link";
import { BsStars } from "react-icons/bs";
import { DistanceIcon } from "../../../icons/Icons";

interface Props {
  result: SearchCardGridProps["result"];
  viewType?: "list" | "grid";
}

export function Footer({ result, viewType }: Props) {
    return (
    <div className={`grid-footer border-t-[1px] border-gray-200 
    flex items-center justify-between w-full gap-2 ${viewType === "list" ? "": "px-2"}`}>
        <BizTypeSection
          id={result.bizTypeId}
          name={result.bizType}
          listCount="66"
        />
        {viewType === "list" && result.distance > 0 && (
          <div className="flex items-center gap-1 shrink-0">
            <DistanceIcon iconColor="" size="24px" />
            <p className="text-sm font-medium text-black">
              {`${result.distance.toFixed(result.distance < 10 ? 1 : 0)} km`}
            </p>
          </div>
        )}
        <div className="flex-shrink-0">
          <RatingInfo result={result} />
        </div>
      </div>
  ); 
}
