import { ReviewBreakdownKey, ReviewBreakdownValue } from "@/lib/utils/ReviewBreakDown";

export interface Address {
  street: string;
  area: string;
  city: string;
  state: string;
  postalCode: string;
  countryCode: string;
  formatted: string;
}

export interface Business {
  id: number;
  operId: number;
  name: string;
  logoUrl: string;
  phone: string;
  gstNumber: string | null;
  slugName?: string;
  address: Address;
  urlHash: string;
}

export interface Bill {
  id: number;
  billNo: string;
  bookingId: number;
  date: string;
  formattedDate: string;
  statusCode: string;
  isTaxPerItem: boolean;
}

export interface Item {
  id: number;
  name: string;
  type: string;
  quantity: number;
  quantityAndAmountText: string;
  unitPrice: number;
  baseAmount: number;
  discPercent: number;
  discAmount: number;
  taxPercent: number;
  taxAmount: number;
  taxText: string;
  total: number;
  /** The line's amount after discount, as the POS bill shows it. */
  amount: number;
  staffSplit: { name: string; amount: number }[];
}

export interface Customer {
  name: string;
  phone: string;
}

export interface Totals {
  grossAmount: number;
  itemDiscount: number;
  billDiscount: number;
  taxAmount: number;
  roundOff: number;
  netAmount: number;
  payableAmount: number;
  tipAmount: number;
  totalPaid: number;
  balanceAmount: number;
}

export interface Loyalty {
  pointsEarned: number;
  pointsUsed: number;
  pointsValue: number;
  earnPoints: number
}

export interface Payment {
  type: string;
  code: string;
  amount: number;
  paymentOn: string;
}

export interface Metadata {
  currency: string;
  currencySymbol: string;
  hash: string;
  canEdit: boolean;
}

export interface ReviewBreakDown {
  code: ReviewBreakdownKey;
  label: string;
  rating: number;
}

export interface Review {
  reviewId: number;
  reviewCategories: number;
  overalRating: number;
  reviewBD: ReviewBreakDown[];
  comment: string;
  reply: string;
    reviewStatus: string| null

}

export interface GSTBreakDown {
  percent: number;
  amount: number;
}

export interface GST {
  gstBreakDown: GSTBreakDown[];
  showSgstCgst: boolean;
  cgst: string;
  sgst: string;
}

export interface ReceiptSetting {
  address: string;
  printAddress: boolean;
  title: string;
  printTitle: boolean;
  thankYou: string;
  printThankYou: boolean;
  printPBQTick: boolean;
  taxId: string;
  taxTitle: string;
  printTaxTitle: boolean;
  paperFormat: string;
  leftMargin: string;
  rightMargin: string;
  printTaxOnBillItem: boolean;
  printBusinessLogo: boolean;
  includeTaxOnBillLineItemAmount: boolean;
  printStylistName: boolean;
  printLayout: string;
  printDiscount: string;
}

export interface InvNoSetting {
  prefix: string;
  postfix: string;
  separator: string;
}

export interface PosSetting {
  singleSlabTax: number;
  taxId: string | null;
  taxTitle: string;
  biAmtInclTax: boolean;
  showBiTax: boolean;
  receiptTitle: string;
  thankYouNote: string;
  showPoweredByQTick: number;
  receiptSetting: ReceiptSetting | null;
  billFormat: string | null;
  onNewSale: string;
  invNoSetting: InvNoSetting | null;
  printers: unknown[];
  printSetting: unknown | null;
}

export interface BillData {
  business: Business;
  bill: Bill;
  items: Item[];
  totals: Totals;
  loyalty: Loyalty;
  payments: Payment[];
  metadata: Metadata;
  review: Review;
  gst: GST;
  posSetting?: PosSetting;
  customer?: Customer | null;
}