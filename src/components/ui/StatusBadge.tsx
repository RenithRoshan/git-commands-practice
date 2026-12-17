import { getStatusInfo } from "@/lib/utils/bookingStatus";

interface StatusBadgeProps {
  status: string;
  showIcon?: boolean;
  customTextStyle?:string
}

export function StatusBadge({ status, showIcon = true, customTextStyle }: StatusBadgeProps) {
  const statusInfo = getStatusInfo(status);
  const Icon = statusInfo.icon;

  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${statusInfo.bgColor}`}>
      {showIcon && Icon && <Icon className={`w-4 h-4 ${statusInfo.color}`} />}
      <span className={`text-sm font-medium ${statusInfo.color} ${customTextStyle}`}>
        {statusInfo.text}
      </span>
    </div>
  );
}