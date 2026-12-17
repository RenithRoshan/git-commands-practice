import { CircleBackgroundIcon } from "@/lib/utils/CircleBackgroundIcon";
import { ColorScheme } from "@/types/BizInfo";
import { Style } from "@mui/icons-material";
import { Color } from "@mui/material";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  colorScheme: ColorScheme;
}

export const StatCard = ({
  label,
  value,
  icon,
  colorScheme,
}: StatCardProps) => {
  const bgColor = colorScheme.primaryBgLight;
  const iconBgColor = colorScheme.primaryBgLight;
  const iconColor = colorScheme.onPrimaryBg;
  return (
    <div
      className={`relative flex w-full items-center overflow-hidden rounded-xl bg-gray-100 p-3 md:p-6 shadow-sm`}
      style={{ backgroundColor: bgColor }}
    >
      <div
        className="absolute -left-12 top-1/2 h-24 md:h-32 w-24 md:w-32 -translate-y-1/2 rounded-full"
        style={{ backgroundColor: iconBgColor }}
      />

      {/* Icon (left aligned) */}
      <div
        className="relative z-10 flex h-8 w-8 items-center justify-center"
        style={{ color: iconColor }}
      >
        {icon}
      </div>

      <div className="relative z-10 flex flex-col items-center text-center gap-1 w-full">
        {/* VALUE */}
        <div className="flex items-center justify-center gap-1">
          <span
            className="font-extrabold text-lg md:text-xl truncate"
            style={{ color: colorScheme.onPrimaryBg }}
            title={String(value)}
          >
            {value.toLocaleString()}
          </span>
        </div>

        {/* LABEL */}
        <span
          className="text-xs md:text-sm leading-tight line-clamp-2"
          style={{ color: colorScheme.onPrimaryBg }}
          title={label}
        >
          {label}
        </span>
      </div>
    </div>
  );
};
