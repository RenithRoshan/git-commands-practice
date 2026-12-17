import { ReviewBreakdownValue } from "@/lib/utils/ReviewBreakDown"

export interface BillVm {
    billId: number
    bookingId: number
    bizId: number
    operId: number
    billNo: string
    bizInfo: BizInfo
    customerInfo: CustomerInfo
    agentInfo: AgentInfo
    counterInfo: CounterInfo
    billDate: string
    status: string
    grossAmount: number
    itemDiscount: number
    otherDiscount: number
    taxAmount: number
    payableAmount: number
    taxPerItem: boolean
    netAmount: number
    collectedAmount: number
    unpaidAmount: number
    pointsEarned: number
    pointsUsed: number
    currencyFromPoints: number
    otherTaxAmount: number
    currency: Currency
    formattedAmounts: FormattedAmounts
    gst: Gst
    paymentInfo: PaymentInfo
    billItems: BillItem[]
    flags: Flags
    review: Review

}

export interface BizInfo {
    name: string
    logo: string
    phone: string
    addr_street1: string
    addr_area: string
    addr_city: string
    addr_state: string
    addr_pinCode: string
    countryCode: string
}

export interface CustomerInfo {
    custId: number
    phone: string
    name: string
    avatar: string
    email: string
    balancePoints: number
    pendingBalance: number
}

export interface AgentInfo {
    staffId: number
    name: string
}

export interface CounterInfo {
    id: number
    counterName: string
}

export interface Currency {
    code: string
    symbol: string
}

export interface FormattedAmounts {
    grossAmount: string
    itemDiscount: string
    otherDiscount: string
    taxAmount: string
    netAmount: string
    payableAmount: string
    collectedAmount: string
    unpaidAmount: string
    pendingBalance: string
    currencyFromPoints: string
}

export interface Gst {
    showGstWidgets: boolean
    showSgstCgst: boolean
    cgstAmount: number
    sgstAmount: number
    totalGstAmount: number
    formattedCgst: string
    formattedSgst: string
    formattedTotal: string
    gstBreakdown: GstBreakdown[]
}

export interface GstBreakdown {
    percentage: number
    amount: number
    formattedAmount: string
}

export interface PaymentInfo {
    payments: Payment[]
}

export interface Payment {
    paymentMode: string
    paymentModeName: string
    amount: number
    formattedAmount: string
    payDate: string
}

export interface BillItem {
    biId: number
    itemId: number
    itemType: string
    itemName: string
    unitRate: number
    quantity: number
    amount: number
    discValue: number
    discIsPercent: number
    taxPct: number
    taxAmount: number
    formattedUnitRate: string
    formattedAmount: string
    formattedQuantityWithPrice: string
    formattedDiscValue: string
    formattedTaxAmount: string
    staffSplit: StaffSplit[]
}

export interface StaffSplit {
    staffId: number
    staffName: string
    amount: number
    formattedAmount: string
}

export interface Flags {
    isPaid: boolean
    isCancelled: boolean
    showGstWidgets: boolean
    hasReward: boolean
    taxPerItem: boolean
}

export interface Review {
  reviewId: number
  rating: number
  formattedRating: string
  filledStars: number
  hasHalfStar: boolean
  comments: string
  reply: string
  hasReview: boolean
  reviewCategories: ReviewBreakdownValue[]
}
