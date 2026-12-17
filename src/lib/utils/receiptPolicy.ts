import { BillData, Item, Payment, ReceiptSetting } from "@/types/BillDataVM";

/**
 * The "does this bill have it, and does the receipt setting show it"
 * predicates behind the bill page — a port of the POS app's `ReceiptPolicy`
 * (and `OnPrintDiscountMode`), so the online bill says what the printed
 * receipt says.
 */

/** Where a bill shows its items' discounts: under each line, or summed in the totals. */
export const OnPrintDiscountMode = {
  perLineItem: "DPLI",
  summaryBreakDown: "DSBD",
} as const;

/** A missing or unknown value falls back to per line item. */
export function discountInSummary(settings?: ReceiptSetting | null): boolean {
  return (
    settings?.printDiscount?.trim().toUpperCase() ===
    OnPrintDiscountMode.summaryBreakDown
  );
}

export const receiptSetting = (bill: BillData) =>
  bill.posSetting?.receiptSetting ?? null;

export const shouldPrintLogo = (settings?: ReceiptSetting | null) =>
  settings?.printBusinessLogo ?? false;

export const shouldPrintAddress = (settings?: ReceiptSetting | null) =>
  settings?.printAddress === true && !!settings?.address;

export const shouldPrintTaxTitle = (settings?: ReceiptSetting | null) =>
  settings?.printTaxTitle === true && !!settings?.taxTitle;

export const taxTitleAndId = (settings?: ReceiptSetting | null) =>
  `${settings?.taxTitle ?? ""}: ${settings?.taxId || "-"}`;

export const thankYouNote = (settings?: ReceiptSetting | null) =>
  settings?.thankYou ? settings.thankYou : null;

/** A real payment, worth a line: not the store-credit or discount pseudo-payments, and not zero. */
export const shouldPrintPaymentMode = (payment: Payment) =>
  payment.amount > 0 &&
  payment.type?.toUpperCase() !== "STORE CREDIT" &&
  payment.type?.toUpperCase() !== "DISCOUNT";

export const canPrintRoundOff = (bill: BillData) =>
  (bill.totals.roundOff ?? 0) !== 0;

/** One discounted line in a summary breakdown. */
export interface ItemDiscountRow {
  name: string;
  percent: number | null;
  amount: number;
}

export function discountedItems(items: Item[]): ItemDiscountRow[] {
  return items
    .filter((i) => (i.discAmount ?? 0) !== 0)
    .map((i) => ({
      name: (i.name ?? "").trim(),
      percent: i.discPercent ? i.discPercent : null,
      amount: i.discAmount,
    }));
}

/** The discounted lines, listed under "Item discount" when the setting shows a summary; empty otherwise. */
export const itemDiscounts = (bill: BillData) =>
  discountInSummary(receiptSetting(bill)) ? discountedItems(bill.items) : [];

export const itemDiscountTotal = (rows: ItemDiscountRow[]) =>
  rows.reduce((sum, r) => sum + r.amount, 0);

const percentText = (v: number) =>
  v === Math.round(v) ? v.toFixed(0) : v.toFixed(1);

/** "( 115.71 @ 8% )" for a percent discount, "( 15.00 )" for a fixed one. */
export const discountBracket = (amountText: string, percent: number | null) =>
  percent != null
    ? `( ${amountText} @ ${percentText(percent)}% )`
    : `( ${amountText} )`;
