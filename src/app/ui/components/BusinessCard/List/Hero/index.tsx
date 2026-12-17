import { SearchCardGridProps } from "@/app/(routes)/search/components/SearchCardGrid";

import { BizStatus } from "../../Common/BizStatus";
import { BannerImage, BizLogo } from "../../Grid/Header/BannerImage";
import { Badges } from "../../Grid/Header/Badges";
import { BookMarkButton } from "../../Grid/Header/BookMarkButton";
import { ShareButton } from "../../ShareButton";
import { UserActionCode } from "@/types/UserAction";

export function Hero({
  result,
  customImageClass,
  onToggleFavourite,
  customClass,
}: SearchCardGridProps) {
  return (
    <div
      className={`relative min-h-[230px] my-2 mr-2 rounded-xl bg-white dark:bg-gray-800 w-full md:w-1/3 overflow-hidden ${customClass}`}
    >
      <BizStatus
        status={result.status}
        className="absolute right-0 top-0 mr-3 mt-3 z-[2]"
      />
      <Badges result={result} />

      <div className="absolute right-0 bottom-0 flex items-center justify-center">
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
        <ShareButton
          userAction={UserActionCode.MATCH_SHARE}
          strokeWidth={3}
          iconClass={"w-4 h-4 text-white"}
          className="absolute group right-4 bottom-4 
          bg-white/30 backdrop-blur-sm p-2 rounded-full
            border border-white/30 text-white/90 
            cursor-pointer
            z-10"
          title={result.name}
          message={`Check out ${result.name}!`}
          shareUrl={result.shareUrl}
        />
      </div>

      <BannerImage result={result} customClass={customImageClass} />
    </div>
  );
}
