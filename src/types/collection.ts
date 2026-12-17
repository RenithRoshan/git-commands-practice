export interface PendingMandateDto {
  id: number;
  bizId: number;
  bizName?: string;
  billNo: string;
  name: string;
  phone: string;
  email: string;
  priceCode: string;
  planName: string;
  amountInRupees: number;
  payPeriod: string;
  referenceCode: string;
  status: string; // eNACH mandate status code
  payStatus: string;
}

export interface CollectionTxnDto {
  countryCode?: string | null; // business's country, for regional time
  id: number;
  bizId: number;
  bizName?: string;
  billNo: string;
  name?: string;
  txnReference: string;
  providerTxnRef: string | null;
  enachRequestId: number;
  amountInRupees: number;
  debitStatus: string;
  debitStatusDescription: string;
  returnCode: string | null;
  returnReason: string | null;
  requestTime: string | null;
  responseTime: string | null;
}

export interface CollectionBatchDto {
  id: number;
  batchReference: string;
  providerCode: string;
  settlementDate: string;
  totalItems: number;
  totalAmountInRupees: number;
  status: string;
  statusDescription: string;
  requestTime: string | null;
  responseTime: string | null;
  txns: CollectionTxnDto[];
}

export interface ManualDueBillDto {
  billNo: string;
  bizId: number;
  bizName: string;
  countryCode: string | null;
  name: string;
  phone: string;
  planName: string;
  billDate: string | null;
  collDate: string | null;
  netAmount: number;
  payStatus: string;
  failedDebitCount: number;
  lastFailureReason: string | null;
}

export interface InitiateCollectionRequest {
  settlementDate: string;
  enachRequestIds: number[];
  billNoList: string[];
}
