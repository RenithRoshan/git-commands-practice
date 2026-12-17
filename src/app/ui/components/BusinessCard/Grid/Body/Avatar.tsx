import { SearchCardGridProps } from "@/app/(routes)/search/components/SearchCardGrid";
import AppImages from "@/lib/config/AppImages";
import Image from "@/app/ui/components/FallbackImage";
export function Avatar({ result, customClass, customImageClass }: SearchCardGridProps) {
  const location = result.landmark || result.location || "your city";
  const category = result.bizType || "business";

  return (
    <div className={`top-[-28px] left-[15px] ${customClass}`}>
      <div className="block h-full w-full">
        <Image
          src={result.qlogo || AppImages.noBizLogo}
          width={0}
          height={0}
          sizes="100vw"
          style={{ width: "100%", height: "100%" }}
          className={`w-full h-auto object-fill ${customImageClass}`}
          alt={`${result.name} profile photo – ${category} owner in ${location}`}
          priority
        />
      </div>
    </div>
  );
}
