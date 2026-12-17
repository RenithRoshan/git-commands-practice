import AppColor from "@/lib/config/AppColors";
import { ColorScheme } from "@/types/BizInfo";
import Image from "@/app/ui/components/FallbackImage";
import { ImgContainer } from "../../ImgContainer";

type ServiceGroupCardProps = {
  name: string;
  srvcCount: number;
  imageSrc: string;
  index: number;
  colorScheme: ColorScheme;
  onClick: () => void
};

export function ServiceGroupCard({
  name,
  srvcCount,
  imageSrc,
  index,
  colorScheme,
  onClick
}: ServiceGroupCardProps) {
  const formattedCount =
    typeof srvcCount === "number" &&
    `${srvcCount} Service${srvcCount > 1 ? "s" : ""}`;

  const initials =
    typeof name === "string" && name.length > 0
      ? name
          .split(" ")
          .slice(0, 2)
          .map((w) => w[0])
          .join("")
          .toUpperCase()
      : "O"; 

  const OnBgColor = colorScheme.onPrimary; 
  const initialBg = colorScheme.primaryBgLight;
  const cardBgColor = colorScheme.primaryBgVeryLight;
  const imgTextColor = colorScheme.onPrimaryBg;

  return (
    <div
    className="w-full h-full flex flex-col items-center justify-center gap-2 overflow-hidden rounded-lg py-4 transition-all ease-in group cursor-pointer border-[1.5px] select-none hover:scale-[1.03]"
    style={{ backgroundColor: initialBg }}
    onClick={() => onClick}
  >
    {/* ✅ CENTERED IMAGE */}
    <div className="flex w-full items-center justify-center">
      <ImgContainer
        className="overflow-hidden rounded-2xl h-[88px] w-[88px] ring-2 ring-offset-2 ring-white"
        imgClassName="h-full w-full object-cover"
        src={imageSrc}
        alt={name}
        color={`${imgTextColor}`}
        borderColor={cardBgColor}
        backgroundColor={initialBg}
        placeHolderStr={initials}
      />
    </div>

    {/* ✅ TEXT SECTION */}
    <div className="relative flex items-center justify-center h-[60px] w-full text-center overflow-hidden">
      <div className="w-full h-full overflow-y-auto scrollbar-none px-1 py-1">
        <div className="min-h-full flex flex-col items-center justify-center gap-1">
          <h3
            className="text-[13px] md:text-[14px] leading-[16px] font-semibold tracking-wide break-words"
            style={{ color: OnBgColor }}
          >
            {(name?.length > 0 ? name : "Others").toUpperCase()}
          </h3>

          <span
            className="text-xs font-medium leading-snug"
            style={{ color: OnBgColor }}
          >
            {formattedCount}
          </span>
        </div>
      </div>
    </div>
  </div>
  );
}
