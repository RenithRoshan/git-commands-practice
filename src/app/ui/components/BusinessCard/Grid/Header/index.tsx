import { SearchCardGridProps } from "@/app/(routes)/search/components/SearchCardGrid";
import { BannerImage } from "./BannerImage";
import { Badges } from "./Badges";
import { BookMarkButton } from "./BookMarkButton";
import { ShareButton } from "../../ShareButton";
import { BsFillLightningChargeFill } from "react-icons/bs";
import { UserActionCode } from "@/types/UserAction";

export function Header({ result, onToggleFavourite }: SearchCardGridProps) {
  return (
    <div
      className="
        relative
        block
        min-h-[240px]
        rounded-t-[0.6rem]
        bg-white
        dark:bg-gray-800
        overflow-hidden
        z-0
      "
    >
      <div className="w-full h-full z-0">
        <Badges result={result} />
        <div className="absolute right-0 text-white z-[2] mr-3 mt-3">
          {result.allowBooking && (
            <div
              className="flex flex-row bg-black/10 backdrop-blur-sm border border-white/50 text-white text-xs font-semibold px-2 py-1 
              rounded-md hover:text-primary hover:bg-white btn-shimmer justify-start items-center gap-2"
            >
              <span className="rounded-full bg-red-600 text-light p-[2px]">
                <BsFillLightningChargeFill className="h-3 w-3" />
              </span>
              <span className="text-xs font-semibold pr-2">Book Online</span>
            </div>
          )}
        </div>
        <div className="overlay-gradient" />
        <BannerImage result={result} />
      </div>

      {/* Top Actions */}
      <div className="top-2 right-2 flex gap-2 z-10">
        <BookMarkButton
          userAction={UserActionCode.MATCH_LIKE}
          customButtonClass="border border-white/20"
          viewType="grid"
          customContainerClass="mr-1"
          slug={result.slugName}
          textColor="text-white"
          onToggleFav={onToggleFavourite}
          favourite={result.favourite}
        />
      </div>

      <ShareButton
        userAction={UserActionCode.MATCH_SHARE}
        strokeWidth={3}
        iconClass="w-4 h-4"
        title={result.name}
        message={`Check out ${result.name}!`}
        shareUrl={result.shareUrl}
        className="absolute group right-4 bottom-4 
        bg-white/30 backdrop-blur-sm p-2 rounded-full
        border border-white/30 text-white
        cursor-pointer
        z-10"
      />
    </div>
  );
}
