export interface CurrentSubscriptionDto {
  id: number;
  planCode: string;
  priceCode: string;
  price: number;
  renewalMode: string;
  payPeriod: string;
  status: string;
  subsStartDate: string | null;
  nextCollDate: string | null; // the next bill date
  subsEndDate: string | null;
  cancelledAt: string | null; // set once cancellation is requested
  pendingPriceCode: string | null; // a cheaper plan that starts when the paid period ends
  pendingPlanName: string | null;
}
