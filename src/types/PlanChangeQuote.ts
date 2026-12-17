export interface PlanChangeQuoteDto {
  currentPriceCode: string;
  currentPlanName: string;
  newPriceCode: string;
  newPlanName: string;
  newPrice: number;
  payPeriod: string;
  credit: number; // unused days of the current plan, from what was paid for it
  remainingDays: number;
  periodDays: number;
  firstBillAmount: number; // new price less the credit, never below zero
  downgrade: boolean; // a cheaper plan: starts when the paid period ends, no credit
  startsOn: string | null; // when a cheaper plan starts
}
