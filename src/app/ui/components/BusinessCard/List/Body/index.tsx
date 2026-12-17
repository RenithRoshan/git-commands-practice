import { SearchCardGridProps } from "@/app/(routes)/search/components/SearchCardGrid";

import { BsFillLightningChargeFill } from "react-icons/bs";
import { Footer } from "../../Grid/Footer";
import { BookMarkButton } from "../../Grid/Header/BookMarkButton";
import { MapPin } from "lucide-react";
import { Avatar } from "../../Grid/Body/Avatar";
import { BizStatus } from "../../Common/BizStatus";
import { ShareButton } from "../../ShareButton";
import { UserActionCode } from "@/types/UserAction";

export function Body({ result, onToggleFavourite }: SearchCardGridProps) {
  return (
      <div className="flex flex-col justify-between gap-2 flex-1 min-w-0 w-full p-2 overflow-hidden">
        {/* top */}
        <div className="flex gap-2 w-full min-w-0">

          {/* avatar */}
          <div className="w-[72px] h-[72px] md:w-[64px] md:h-[64px] bg-gray-100 p-1 rounded-xl shrink-0">

            <Avatar
              result={result}
              customClass="w-full h-full"
              customImageClass="rounded-xl"
            />

          </div>

          {/* text */}
          <div className="flex flex-col flex-1 min-w-0 w-full">

            <div className="flex items-start justify-between gap-2 w-full min-w-0">

              <div className="flex-1 min-w-0">

                <p className="text-base font-medium line-clamp-1">
                  {result.name}
                </p>

                <div className="flex items-center gap-1 min-w-0">

                  <MapPin className="w-4 h-4 shrink-0 text-gray-500"/>

                  <p className="text-sm text-gray-600 line-clamp-1">
                    {result.landmark}
                  </p>

                </div>

              </div>

              {result.allowBooking && (

                <div className="hidden md:flex shrink-0 items-center gap-1 bg-gray-100 rounded-full px-2 py-1">

                  <span className="bg-red-400 text-white p-1 rounded-full flex items-center justify-center">

                    <BsFillLightningChargeFill className="h-3 w-3"/>

                  </span>

                  <span className="text-xs font-medium whitespace-nowrap">

                    Book Online

                  </span>

                </div>

              )}

            </div>

            {/* mobile actions */}
            <div className="md:hidden flex items-center justify-between w-full">

              <BizStatus status={result.status}/>

              <div className="flex items-center gap-2 shrink-0">

                <BookMarkButton
                  viewType="list"
                  slug={result.slugName}
                  onToggleFav={onToggleFavourite}
                  favourite={result.favourite}
                />

                  <ShareButton
                    userAction={UserActionCode.MATCH_SHARE}
                    strokeWidth={3}
                    iconClass="w-4 h-4 text-gray-500"
                    className="
                      bg-white/10 backdrop-blur-sm p-2 rounded-full
                      text-gray-600 border border-black/10
                      hover:text-primary hover:bg-gray-100
                      cursor-pointer"
                    title={result.name}
                    message={`Check out ${result.name}!`}
                    shareUrl={result.shareUrl}
                  />
                </div> 

            </div>

          </div>

        </div>
        {/* bottom */}
        <div className="flex flex-col gap-2 w-full min-w-0">

          <p className="text-sm text-gray-600 line-clamp-2">

            {result.description}

          </p>

          <Footer result={result} viewType="list"/>

        </div>
      </div>
  );
}
