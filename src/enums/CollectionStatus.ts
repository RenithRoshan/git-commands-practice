export enum CollectionBatchStatus {
  PENDING    = "PE",
  SUBMITTED  = "SB",
  PROCESSING = "PR",
  COMPLETED  = "CM",
  FAILED     = "FL",
  UNKNOWN    = "U",
}

export enum CollectionTxnStatus {
  INITIATED = "I",
  SUCCESS   = "S",
  FAILED    = "F",
  RETURNED  = "R",
  PENDING   = "P",
  PENDING_COLLECTION = "PC",
  COLLECTION         = "C",
  SUBMIT_FAILED      = "SF",
}

// eNACH mandate status. Only a registered mandate can be debited.
export const MANDATE_REGISTERED = "R";
