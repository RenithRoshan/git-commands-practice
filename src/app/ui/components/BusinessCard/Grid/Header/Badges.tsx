import { SearchCardGridProps } from "@/app/(routes)/search/components/SearchCardGrid";

import { BsStars } from "react-icons/bs";
import { BizStatus } from "../../Common/BizStatus";
import { Featured } from "../../Common/Featured";

export function Badges({ result }: SearchCardGridProps) {
  return (
    <div className="absolute left-0 top-0 ml-3 mt-3 z-[2] flex gap-2">
      <span className="price-badge"> {result.currency}</span>
      {/* {result.isFeatured && <Featured />} */}
    </div>
  );
}
