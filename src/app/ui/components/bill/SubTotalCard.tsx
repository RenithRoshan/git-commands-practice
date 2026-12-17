import {  CreditCard } from "lucide-react";
import type { BillVm } from "@/types/BillVm";
import { Card, CardContent } from "./card";
import { Badge } from "./badge";
import { TaxWidget } from "./TaxWIdget";

interface SubTotalCardProps {
  bill: BillVm;
  isPaidOrCancelledBill: boolean;
  isReadOnly: boolean;
  isHistoryBill?: boolean;
  isSuite?: boolean;
  onProceedToPayment?: () => void;
}

export function SubTotalCard({
  bill,
}: SubTotalCardProps) {
  return (
    <Card className="shadow-sm mt-6 space-y-2 pt-4 border-t">
      <CardContent className="p-5 space-y-4 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Gross Amount</span>
          <span className="font-medium">{bill.formattedAmounts.grossAmount}</span>
        </div>

        {bill.itemDiscount > 0 && (
          <div className="flex justify-between items-center text-red-600">
            <span>Item Discount</span>
            <span>-{bill.formattedAmounts.itemDiscount}</span>
          </div>
        )}

        {bill.gst.showGstWidgets && (
          <TaxWidget bill={bill} className="px-2" />
        )}

        <div className="flex justify-between font-semibold text-base pt-2 border-t">
          <span>Net Amount</span>
          <span>{bill.formattedAmounts.netAmount}</span>
        </div>

        <div className="pt-3 space-y-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total paid</span>
            <span className="text-green-700 font-medium">
              {bill.formattedAmounts.collectedAmount}
            </span>
          </div>

          {bill.unpaidAmount > 0 && (
            <div className="flex justify-between text-red-600 font-medium">
              <span>Balance Due</span>
              <span>{bill.formattedAmounts.unpaidAmount}</span>
            </div>
          )}
        </div>

        {bill.paymentInfo.payments.length > 0 && (
          <div className="space-y-2">
            <div className="font-medium">Payments</div>
            {bill.paymentInfo.payments.map((pm, idx) => (
              <div
                key={idx}
                className="flex justify-between items-center text-sm"
              >
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  <span>{pm.paymentModeName}</span>
                </div>
                <span className="font-medium">{pm.formattedAmount}</span>
              </div>
            ))}
          </div>
        )}

        {bill.pointsEarned > 0 && (
          <div className="flex justify-between items-center mt-8 text-green-700">
            <span>Points Earned</span>
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              +{bill.pointsEarned} pts
            </Badge>
          </div>
        )}

        {bill.customerInfo.pendingBalance > 0 && (
          <div className="flex justify-between pt-2 text-amber-700 text-sm">
            <span>Customer Pending Balance</span>
            <span>{bill.formattedAmounts.pendingBalance}</span>
          </div>
        )}
      
      </CardContent>
    </Card>
  );
}