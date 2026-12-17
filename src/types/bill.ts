import { PosSetting, ReviewBreakDown } from "./BillDataVM";


export interface ReviewBD{

code:string;
rating:number;

}

export interface BillDTO {
  billId: number;
  bizId: number;
  operId: number;
  billNo: string;
  bizInfo: BizInfo;
  posSetting?: PosSetting | null;
  customerInfo: CustomerInfo;
  custMemship: string; // e.g., "G" for Gold
  agentInfo: AgentInfo;
  sessionId: number;
  counterInfo: CounterInfo;
  billDate: string; // ISO string: "2025-12-22T10:55:19.000+0000"
  status: string; // e.g., "P" for Pending/Paid?
  type: string; // e.g., "B" for Bill
  couponCode: string;
  bookingId: number;
  taxPerItem: boolean;
  itemCost: number;
  bookingCost: number;
  additionalCharges: number;
  grossAmount: number;
  itemDiscount: number;
  otherDiscount: number;
  couponDiscount: number;
  otherDiscountPct: number;
  roundOffAmt: number | null;
  otherTaxAmount: number;
  taxAmount: number;
  netAmount: number;
  prevBalance: number;
  payableAmount: number;
  collectedAmount: number;
  unpaidAmount: number;
  tipAmount: number | null;
  shortAccount: string; // e.g., "S"
  shortAmount: number;
  paymentAccId: number | null;
  transNumber: string | null;
  paymentMode: string | null;
  pointsEarned: number;
  pointsUsed: number;
  currencyFromPoints: number;
  paymentId: number | null;
  lastBillAmount: number;
  allowEdit: boolean;
  amendId: number | null;
  urlHash: string; // e.g., "bb3b23e7122410"
  notifyChannelsList: NotifyChannel[];
  hashcode: string; // e.g., "OnEE"
  amendBillId: number | null;
  editBillId: number | null;
  pvBillId: number | null;
  nvBillId: number | null;
  editCount: number | null;
  reviewId: number;
  rating: number;
  comments: string;
  reply: string;
  reviewBD: ReviewBD[];
  reviewReqCount: number;
  paymentInfo: PaymentInfo;
  billItems: BillItem[];
  bizDashboard: any | null; 
  reviewStatus: string | null; 
}

export interface BizInfo {
  name: string;
  logo: string;
  landmark: string;
  phone: string;
  slugName?: string;
  reviewCategories: number;
  address: string | null;
  addr_street1: string;
  addr_area: string;
  addr_city: string;
  addr_state: string;
  addr_pinCode: string;
  countryCode: string;
  bizHash: string;
  earnPoints: EarnPointsDto | null;
  posSetting?: PosSetting | null;
}

export interface EarnPointsDto {
  rating: number | null;
  review: number | null;
  reviewImage: number | null;
}
export interface CustomerInfo {
  custId: number;
  phone: string;
  uniqueId: string;
  email: string;
  name: string;
  avatar: string;
  gender: string;
  memship: string;
  appType: string;
  age: number;
  distance: number;
  pendingBalance: number;
  paidInRewardCurrency: number;
  totalPoints: number;
  usedPoints: number;
  balancePoints: number;
  expiredPoints: number;
  unpaidCount: number;
  unpaidAmount: number;
  severity: string | null;
  preconditions: string[];
  suid: number;
}

export interface AgentInfo {
  staffId: number;
  name: string;
}

export interface CounterInfo {
  id: number;
  counterNumber: number;
  counterName: string;
  counterSize: number;
  location: string;
}

export interface NotifyChannel {
  channel: string; // "SM", "WB", "EM", "NT"
  enabled: boolean;
  cost: number | null;
}

export interface PaymentInfo {
  billId: number;
  paymentModes: PaymentMode[];
}

export interface PaymentMode {
  paymentMode: string; // "CA" (Cash?), "SC" (Service Credit?)
  amount: number;
  repayNumber: number;
  payNo: number;
  verNo: number;
  payDate: string; // ISO
  paymentOn: string; // ISO
}

export interface BillItem {
  biId: number;
  bookingId: number;
  staffId: number;
  staffSplit: StaffSplit[];
  sessionId: number;
  counterId: number;
  itemId: number;
  itemType: string;
  refCode: string;
  itemName: string;
  unitRate: number;
  custMemship: string | null;
  unitPrice: number;
  quantity: number;
  discValue: number;
  discIsPercent: number;
  taxPct: number;
  taxAmount: number;
  taxInclusive: number;
  additionalCharges: number;
  amount: number;
  orderNo: number;
  startTime: string | null;
  endTime: string | null;
  jobStatus: string | null;
  actionStatus: string;
}

export interface StaffSplit {
  staffId: number;
  staffName: string;
  amount: number;
  duration: number;
}