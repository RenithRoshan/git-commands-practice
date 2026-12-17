/** Bill status codes returned by the backend (`bill.statusCode`). */
export enum BillStatus {
  Paid = "P",
  PartiallyPaid = "Y",
  Cancelled = "C",
}

/** True when the bill is fully or partially paid. */
export const isBillPaid = (statusCode?: string | null): boolean => {
  const code = statusCode?.toUpperCase();
  return code === BillStatus.Paid || code === BillStatus.PartiallyPaid;
};

/** True when the bill is cancelled. */
export const isBillCancelled = (statusCode?: string | null): boolean =>
  statusCode?.toUpperCase() === BillStatus.Cancelled;
