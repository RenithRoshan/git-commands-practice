export enum PayPeriod {
  QUARTERLY = "Q",
  MONTHLY = "M",
  HALF_YEARLY = "H",
  YEARLY = "Y",
  ANNUALLY = "A",
}

export const PayPeriodLabels: Record<PayPeriod, string> = {
  [PayPeriod.MONTHLY]: "Monthly",
  [PayPeriod.QUARTERLY]: "Quarterly",
  [PayPeriod.HALF_YEARLY]: "Half-Yearly",
  [PayPeriod.YEARLY]: "Yearly",
  [PayPeriod.ANNUALLY]: "Annually",
};