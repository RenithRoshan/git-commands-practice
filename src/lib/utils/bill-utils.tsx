import type { BillDTO } from "@/types/bill";

export enum BillItemType {
  service = "S",
  product = "P",
  tax = "T",
  customPayment = "CP"
}

enum BillActionStatus {
  deleted = "D",
}

export const enum PaymentModeType {
  Cash = "CA",
  Account = "AC",
  QrScanPay = "QR",
  StoreCredit = "SC",
  PosTerminal = "TR",
  Card = "CR",
  DebitCard = "DC",
  CreditCard = "CC",
  Upi = "UP",
  Gateway = "GW",
  Others = "OT",
  Discount = "DI",
  AddOn = "AD",
  Tip = "TI",
  RewardCurrency = "RC",
}

const PaymentModeNameMap: Record<string, string> = {
  [PaymentModeType.Cash]: "Cash",
  [PaymentModeType.QrScanPay]: "QR pay",
  [PaymentModeType.Card]: "Card",
  [PaymentModeType.StoreCredit]: "Pay later",
  [PaymentModeType.Others]: "Other",
  [PaymentModeType.AddOn]: "Add on",
  [PaymentModeType.Tip]: "Tip",
  [PaymentModeType.Discount]: "Discount",
  [PaymentModeType.RewardCurrency]: "Rewards",
};

export function getPaymentModeNameByType(type: string): string {
  return PaymentModeNameMap[type] ?? type;
}

export function computeGstBillItems(
  bill: BillDTO
): {
  gstMap: Map<number, number | null>;
  newGstKeyValueList: Record<number, number | null>;
} {
  const gstMap = new Map<number, number | null>();

  if (!bill.billItems || bill.billItems.length === 0) {
    return { gstMap, newGstKeyValueList: {} };
  }

  for (const item of bill.billItems) {
    if (
      (item.itemType === BillItemType.service || item.itemType === BillItemType.product) &&
      item.actionStatus !== BillActionStatus.deleted
    ) {
      const taxPercentage = item.taxPct != null ? Math.trunc(item.taxPct) : null;

      if (taxPercentage !== null) {
        const current = gstMap.get(taxPercentage) ?? 0;
        const addAmount = item.taxAmount ?? 0;
        gstMap.set(taxPercentage, current + addAmount);
      }
    }
  }

  // Create a clean new record object (for gstKeyValueList)
  const newGstKeyValueList: Record<number, number | null> = {};
  gstMap.forEach((amount, pct) => {
    newGstKeyValueList[pct] = amount;
  });

  return { gstMap, newGstKeyValueList };
}

export function isPaid(bill: BillDTO): boolean {
  return bill.status?.toUpperCase() === "P";
}

export function isCancelled(bill: BillDTO): boolean {
  return bill.status?.toUpperCase() === "C";
}

export function isTaxPerItemBill(bill: BillDTO): boolean {
  return bill.taxPerItem ?? false;
}

export function showGstWidgets(bill: BillDTO): boolean {
  if (!bill.taxPerItem) {
    return (bill.otherTaxAmount ?? 0) !== 0;
  }
  return (bill.taxAmount ?? 0) !== 0;
}

export function getPayableAmount(bill: BillDTO): number {
  return bill.payableAmount ?? bill.netAmount ?? 0;
}

export function getPayableAmountText(bill: BillDTO): string {
  const amt = getPayableAmount(bill);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "SGD",
    minimumFractionDigits: 2,
  }).format(amt);
}

export function hasReward(bill: BillDTO): boolean {
  return (bill.pointsUsed ?? 0) > 0 && (bill.currencyFromPoints ?? 0) > 0;
}

export function getRewardAmount(bill: BillDTO): string {
  const val = bill.currencyFromPoints ?? 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "SGD",
    minimumFractionDigits: 2,
  }).format(val);
}

export function getEarnedPoints(bill: BillDTO): number {
  return bill.pointsEarned ?? 0;
}



export function getCgstAmount(bill: BillDTO): number {
  const totalGst = isTaxPerItemBill(bill) ? (bill.taxAmount ?? 0) : (bill.otherTaxAmount ?? 0);
  return totalGst > 0 ? totalGst / 2 : 0;
}

export function getSgstAmount(bill: BillDTO): number {
  return getCgstAmount(bill); 
}

 function getTotalGstAmount(bill: BillDTO): number {
  return getCgstAmount(bill) * 2;
}