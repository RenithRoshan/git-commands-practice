import type { BillItem as BillItemVm } from "@/types/BillVm";
import { cn } from "@/lib/utils/utils";

interface ServiceBillItemCardProps {
  data: BillItemVm;
  isBillPaid: boolean;
}

export function ServiceBillItemCard({
  data,
  isBillPaid,
}: ServiceBillItemCardProps) {
  const canViewStaff = () => {
    if (!data.staffSplit || data.staffSplit.length === 0) return false;
    if (isBillPaid) {
      return !data.staffSplit.some((s) => s.staffId === 0);
    }
    return true;
  };

  const hasDiscount = data.discValue > 0;
  const hasTax = data.taxPct > 0;

  return (
    <div className="py-3 px-4 border-b last:border-b-0 hover:bg-gray-50/50 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm text-gray-900 truncate">
            {data.itemName}
          </h4>

          <p className="mt-0.5 text-xs text-gray-600">
            {data.formattedQuantityWithPrice}
          </p>

          {hasDiscount && (
            <p className="mt-1 text-xs text-red-600">
              Discount {data.discIsPercent ? `(${data.discValue}%)` : ""}:{" "}
              {data.formattedDiscValue}
            </p>
          )}

          {hasTax && (
            <p className="mt-1 text-xs text-gray-600">
              Tax ({data.taxPct.toFixed(0)}%): {data.formattedTaxAmount}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 whitespace-nowrap">
          <span className="font-semibold text-sm text-gray-900">
            {data.formattedAmount}
          </span>
        </div>
      </div>

      {canViewStaff() && data.staffSplit && data.staffSplit.length > 1 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {data.staffSplit.map((staff, idx) => (
            <div
              key={idx}
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs",
                "bg-white border border-gray-200 shadow-sm",
              )}
            >
              <span className="font-medium text-gray-800 truncate max-w-[140px]">
                {staff.staffName || "Unassigned"}
              </span>

              {staff.staffName && <span className="text-gray-400">•</span>}

              <span className="font-medium text-primary">
                {staff.formattedAmount}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}