import { getBizStatusColor, getBizStatusText } from "@/enums";

export function BizStatus({ status , className }:{status:string, className?:string}) {
const statusText = getBizStatusText(status);
const bgColor = getBizStatusColor(status);

  return (
    <span className={`status-badge btn-shimmer ${bgColor} ${className}`}>
      {statusText?.toUpperCase()}
    </span>
  );
}
