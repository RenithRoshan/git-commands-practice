import AppColor from "@/lib/config/AppColors";
import { ColorScheme } from "@/types/BizInfo";
import Image from "@/app/ui/components/FallbackImage";

type ServiceGroupCardProps = {
  name: string;
  srvcCount: number;
  ImageSrc: string;
  index: number;
  colorScheme: ColorScheme;
  isSelectedGrp?: boolean;
};

export function ServiceGroupCardV3({
  name,
  srvcCount,
  ImageSrc,
  index,
  colorScheme,
  isSelectedGrp,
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

  const overAllBgColor = isSelectedGrp
    ? colorScheme.primaryLight
    : colorScheme.primaryBgLight;

  const OnBgColor = isSelectedGrp
    ? colorScheme.onPrimary
    : colorScheme.onPrimaryBg;

  const overAllBorderColor = isSelectedGrp
    ? colorScheme.primaryMidTone
    : colorScheme.primaryBg;

  const initialBg = colorScheme.primaryBgLight;
  const OnInitialBg = colorScheme.onPrimaryBg;

  return (
    <div
      className="relative w-full h-full overflow-hidden rounded-lg transition-all ease-in group cursor-pointer border-2 select-none"
      style={{
        backgroundColor: overAllBgColor,
        borderColor: overAllBorderColor,
      }}
    >
      <div className="relative w-full h-[100px]">
        {ImageSrc ? (
          <Image
            src={ImageSrc}
            width={0}
            height={0}
            sizes="100vw"
            className="w-full h-full object-cover"
            alt={name}
            priority={index < 6}
          />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ backgroundColor: colorScheme.background }}
          >
            <div className="flex flex-col items-center gap-2">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-base font-semibold"
                style={{
                  backgroundColor: initialBg,
                  color: OnInitialBg,
                }}
              >
                {initials}
              </div>
            </div>
          </div>
        )}
      </div>

      <div
        className="relative transition-all flex items-center justify-center ease-in
             h-[60px] text-center overflow-hidden"
      >
        {/* Scroll container */}
        <div className="w-full h-full overflow-y-auto scrollbar-none px-1 py-1 scrollbar-hide">
          {/* Centering wrapper */}
          <div className="min-h-full flex flex-col items-center justify-center gap-1">
            <h3
              className="text-[13px] md:text-[14px] leading-[16px] font-semibold tracking-wide break-words"
              style={{
                color: OnBgColor,
              }}
            >
              {(name.length > 0 ? name : "Others").toUpperCase()}
            </h3>

            <span
              className="text-xs font-medium leading-snug"
              style={{
                color: OnBgColor,
              }}
            >
              {formattedCount}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
