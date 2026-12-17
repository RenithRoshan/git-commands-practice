import type { BillVm } from "@/types/BillVm";
import { cn } from "@/lib/utils/utils";

interface TaxWidgetProps {
  bill: BillVm;
  className?: string;
}

export function TaxWidget({ bill, className }: TaxWidgetProps) {
  if (!bill.gst.showGstWidgets) {
    return null;
  }

  return (
    <div className={cn("text-sm space-y-2", className)}>
      {bill.gst.gstBreakdown.length > 0 ? (
        <div className="space-y-1.5">
          {bill.gst.gstBreakdown.map((gst) => (
            <div
              key={gst.percentage}
              className="flex items-center justify-between py-0.5"
            >
              <span className="text-muted-foreground">
                GST {gst.percentage.toFixed(0)}%
              </span>
              <span className="font-medium">{gst.formattedAmount}</span>
            </div>
          ))}
        </div>
      ) : (
        bill.otherTaxAmount > 0 && (
          <div className="flex items-center justify-between py-0.5">
            <span className="text-muted-foreground">GST</span>
            <span className="font-medium">{bill.formattedAmounts.taxAmount}</span>
          </div>
        )
      )}

      {bill.gst.showSgstCgst && bill.gst.sgstAmount > 0 && (
        <div className="flex justify-between pl-6 text-muted-foreground py-0.5">
          <span>SGST</span>
          <span>{bill.gst.formattedSgst}</span>
        </div>
      )}

      {bill.gst.showSgstCgst && bill.gst.cgstAmount > 0 && (
        <div className="flex justify-between pl-6 text-muted-foreground py-0.5">
          <span>CGST</span>
          <span>{bill.gst.formattedCgst}</span>
        </div>
      )}
    </div>
  );
}