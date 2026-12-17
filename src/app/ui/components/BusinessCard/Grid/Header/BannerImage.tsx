import AppImages from "@/lib/config/AppImages";
import { SearchCardGridProps } from "@/app/(routes)/search/components/SearchCardGrid";

import Image from "@/app/ui/components/FallbackImage";

export function BizLogo({ result }: SearchCardGridProps) {
  const location = result.landmark || result.location || "your city";
  const category = result.bizType || "business";

  return (
    <Image
      src={result.qlogo || AppImages.noBizLogo}
      width={0}
      height={0}
      sizes="100vw"
      style={{ width: "100%", height: "100%" }}
      className="absolute rounded-xl object-cover w-full h-full"
      alt={`${result.name} – ${category} in ${location} – verified local business on QTick`}
      priority
    />
  );
}

export function BannerImage({ result, customImageClass }: SearchCardGridProps) {
  const location = result.landmark || result.location || "your city";
  const category = result.bizType || "business";

  const profileImage = result.profileImages ?? [];
  const banners = result.banners ?? [];

  const imageSrc = profileImage[0] || banners[0] || AppImages.noBizLogo;

  return (
    <Image
      src={imageSrc}
      width={0}
      height={0}
      sizes="100vw"
      style={{ width: "100%", height: "100%" }}
      className={`absolute object-cover w-full h-full ${customImageClass}`}
      alt={`${result.name} banner - ${category} services in ${location}`}
      priority
    />
  );
}
