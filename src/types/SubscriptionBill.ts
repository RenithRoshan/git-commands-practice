export interface SubscriptionBillItemDto {
  id: number;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface SubscriptionBillDebitDto {
  id: number;
  requestTime: string | null;
  settlementDate: string | null; // yyyyMMdd
  amount: number;
  status: string;
  returnCode: string | null;
  returnReason: string | null;
}

export interface SubscriptionBillDto {
  countryCode?: string | null; // business's country, for regional time
  billNo: string;
  bizId: number;
  subscId: number;
  planName: string;
  collMode: string;
  billDate: string | null;
  collDate: string | null;
  grossAmount: number;
  taxAmt: number;
  discAmt: number;
  netAmount: number;
  paidAmount: number;
  payStatus: string;
  paidOn: string | null;
  enachSettlementDate?: string | null; // yyyyMMdd
  items: SubscriptionBillItemDto[];
  debitAttempts?: SubscriptionBillDebitDto[]; // newest first
}
