import { SearchCardGridProps } from "@/app/(routes)/search/components/SearchCardGrid";
import { MapPin } from "lucide-react";
import Link from "next/link";
import { DistanceIcon } from "../../../icons/Icons";
import { BizStatus } from "../../Common/BizStatus";
import { Avatar } from "./Avatar";

interface Props {
  result: SearchCardGridProps["result"];
  viewType?: "list" | "grid";
}

export function Info({ result, viewType }: Props) {
  const location = result.landmark || result.location || "your city";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-row gap-1">

        {viewType !== "grid" && (
          <div className="w-auto">
            <Avatar result={result} customClass="w-[44px] h-[44px]" />
          </div>
        )}
      
        <div className="h-auto w-full flex flex-col gap-1">

          <div className="flex flex-row justify-between items-center gap-2">
            <h4 className="text-base font-medium">
              <div className="inline-flex items-center gap-1 text-lg text-black hover:text-primary">
                {result.name}
              </div>
            </h4>

            {viewType === "grid" && <BizStatus status={result.status} />}
          </div>

          <div className="flex justify-between items-center gap-3">
            <div className="flex items-center gap-1 min-w-0">
              <MapPin className="w-4 h-4 text-black shrink-0" />
              <p className="text-base text-black truncate first-letter:uppercase">
                {result.landmark}
              </p>
            </div>

            {viewType === "grid" && result.distance > 0 && (
              <div className="flex items-center gap-1 shrink-0">
                <DistanceIcon iconColor="" size="24px" />
                <p className="text-sm font-medium text-black">
                  {`${result.distance.toFixed(result.distance < 10 ? 1 : 0)} km`}
                </p>
              </div>
            )}
          </div>

          <p className="text-sm text-black line-clamp-1 first-letter:uppercase">
            {result.description}
          </p>

        </div>
      </div>
    </div>

  );
}
