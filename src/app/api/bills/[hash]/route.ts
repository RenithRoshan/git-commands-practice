import { NextRequest, NextResponse } from 'next/server';
import AppLinks from '@/lib/config/AppLinks';
import { BillDTO } from '@/types/bill';
import { getCountryByCountryCode } from '@/lib/data/countries';
import {
  BillItemType,
  PaymentModeType,
  getPaymentModeNameByType,
  computeGstBillItems,
  showGstWidgets,
  getCgstAmount,
  getSgstAmount
} from '@/lib/utils/bill-utils';
import { BillVm, GstBreakdown } from '@/types/BillVm';
import { formatCurrency, } from '@/lib/utils/utils';
import { convertReviewBDToReviewValue, getReviewBreakdown, getReviewBreakdownV1 } from '@/lib/utils/ReviewBreakDown';
import { BillData, GSTBreakDown } from '@/types/BillDataVM';

const secret = process.env.NEXT_PUBLIC_SECRET!;


function transformBillData(data: BillDTO): BillVm {
  const country = getCountryByCountryCode(data.bizInfo.countryCode);
  const currencyCode = country?.currencyCode || 'INR';
  const currencySymbol = country?.currSymbol || '₹';

  const isPaid = data.status?.toUpperCase() === 'P';
  const isCancelled = data.status?.toUpperCase() === 'C';
  const hasReward = (data.pointsUsed ?? 0) > 0 && (data.currencyFromPoints ?? 0) > 0;

  const cgstAmount = getCgstAmount(data);
  const sgstAmount = getSgstAmount(data);
  const totalGstAmount = cgstAmount * 2;
  // SGST / CGST is India's split of GST; other countries (e.g. Singapore) show GST only, as POS does
  const showSgstCgst = (data.bizInfo.countryCode || 'IN') === 'IN';

  const { gstMap } = computeGstBillItems(data);
  const gstBreakdown: GstBreakdown[] = [];
  gstMap.forEach((amount, percentage) => {
    if (amount !== null && amount > 0) {
      gstBreakdown.push({
        percentage,
        amount,
        formattedAmount: formatCurrency(amount, currencyCode),
      });
    }
  });

  const transformedBillItems = data.billItems
    .filter(item =>
      item.itemType !== BillItemType.customPayment &&
      item.itemType !== BillItemType.tax
    )
    .map(item => ({
      biId: item.biId,
      itemId: item.itemId,
      itemType: item.itemType,
      itemName: item.itemName,
      unitRate: item.unitRate ?? 0,
      quantity: item.quantity ?? 1,
      amount: item.amount ?? 0,
      discValue: item.discValue ?? 0,
      discIsPercent: item.discIsPercent ?? 0,
      taxPct: item.taxPct ?? 0,
      taxAmount: item.taxAmount ?? 0,
      formattedUnitRate: formatCurrency(item.unitRate ?? 0, currencyCode),
      formattedAmount: formatCurrency(item.amount ?? 0, currencyCode),
      formattedQuantityWithPrice: `${item.quantity ?? 1} × ${formatCurrency(item.unitRate ?? 0, currencyCode)}`,
      formattedDiscValue: formatCurrency(item.discValue ?? 0, currencyCode),
      formattedTaxAmount: formatCurrency(item.taxAmount ?? 0, currencyCode),
      staffSplit: item.staffSplit?.map(staff => ({
        staffId: staff.staffId,
        staffName: staff.staffName,
        amount: staff.amount ?? 0,
        formattedAmount: formatCurrency(staff.amount ?? 0, currencyCode),
      })) || [],
    }));

  // Transform payment modes - filter out SC with positive amounts
  const transformedPayments = data.paymentInfo?.paymentModes
    ?.filter(pm =>
      !(pm.amount > 0 &&
        pm.paymentMode !== PaymentModeType.Discount &&
        pm.paymentMode === PaymentModeType.StoreCredit)
    )
    .map(pm => ({
      paymentMode: pm.paymentMode,
      paymentModeName: getPaymentModeNameByType(pm.paymentMode),
      amount: pm.amount,
      formattedAmount: formatCurrency(pm.amount, currencyCode),
      payDate: pm.payDate,
    })) || [];

  const rating = data.rating ?? 0;
  const filledStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const hasReview = (data.reviewId ?? 0) > 0 && rating > 0;


  return {
    billId: data.billId,
    bookingId: data.bookingId,
    bizId: data.bizId,
    operId: data.operId,
    billNo: data.billNo,
    bizInfo: {
      name: data.bizInfo.name,
      logo: data.bizInfo.logo,
      phone: data.bizInfo.phone,
      addr_street1: data.bizInfo.addr_street1,
      addr_area: data.bizInfo.addr_area,
      addr_city: data.bizInfo.addr_city,
      addr_state: data.bizInfo.addr_state,
      addr_pinCode: data.bizInfo.addr_pinCode,
      countryCode: data.bizInfo.countryCode,
    },
    customerInfo: {
      custId: data.customerInfo.custId,
      phone: data.customerInfo.phone,
      name: data.customerInfo.name,
      avatar: data.customerInfo.avatar,
      email: data.customerInfo.email,
      balancePoints: data.customerInfo.balancePoints ?? 0,
      pendingBalance: data.customerInfo.pendingBalance ?? 0,
    },
    agentInfo: {
      staffId: data.agentInfo.staffId,
      name: data.agentInfo.name,
    },
    counterInfo: {
      id: data.counterInfo.id,
      counterName: data.counterInfo.counterName,
    },
    billDate: data.billDate,
    status: data.status,
    grossAmount: data.grossAmount ?? 0,
    itemDiscount: data.itemDiscount ?? 0,
    otherDiscount: data.otherDiscount ?? 0,
    taxAmount: data.taxAmount ?? 0,
    netAmount: data.netAmount ?? 0,
    payableAmount: data.payableAmount ?? 0,
    collectedAmount: data.collectedAmount ?? 0,
    unpaidAmount: data.unpaidAmount ?? 0,
    pointsEarned: data.pointsEarned ?? 0,
    pointsUsed: data.pointsUsed ?? 0,
    currencyFromPoints: data.currencyFromPoints ?? 0,
    taxPerItem: data.taxPerItem ?? false,
    otherTaxAmount: data.otherTaxAmount ?? 0,
    currency: {
      code: currencyCode,
      symbol: currencySymbol,
    },
    formattedAmounts: {
      grossAmount: formatCurrency(data.grossAmount ?? 0, currencyCode),
      itemDiscount: formatCurrency(data.itemDiscount ?? 0, currencyCode),
      otherDiscount: formatCurrency(data.otherDiscount ?? 0, currencyCode),
      taxAmount: formatCurrency(data.taxAmount ?? 0, currencyCode),
      netAmount: formatCurrency(data.netAmount ?? 0, currencyCode),
      payableAmount: formatCurrency(data.payableAmount ?? 0, currencyCode),
      collectedAmount: formatCurrency(data.collectedAmount ?? 0, currencyCode),
      unpaidAmount: formatCurrency(data.unpaidAmount ?? 0, currencyCode),
      pendingBalance: formatCurrency(data.customerInfo.pendingBalance ?? 0, currencyCode),
      currencyFromPoints: formatCurrency(data.currencyFromPoints ?? 0, currencyCode),
    },
    gst: {
      showGstWidgets: showGstWidgets(data),
      showSgstCgst,
      cgstAmount,
      sgstAmount,
      totalGstAmount,
      formattedCgst: formatCurrency(cgstAmount, currencyCode),
      formattedSgst: formatCurrency(sgstAmount, currencyCode),
      formattedTotal: formatCurrency(totalGstAmount, currencyCode),
      gstBreakdown: gstBreakdown,
    },
    paymentInfo: {
      payments: transformedPayments,
    },
    billItems: transformedBillItems,
    flags: {
      isPaid,
      isCancelled,
      showGstWidgets: showGstWidgets(data),
      hasReward,
      taxPerItem: data.taxPerItem ?? false,
    },
    review: {
      reviewId: data.reviewId ?? 0,
      rating,
      formattedRating: rating > 0 ? rating.toFixed(1) : '0.0',
      filledStars,
      hasHalfStar,
      comments: data.comments ?? '',
      reply: data.reply ?? '',
      hasReview: hasReview,
      reviewCategories: getReviewBreakdown(data.bizInfo.reviewCategories)
    },
  };
}

function transformToBillDataV1(source: BillDTO, initialRating?: string): BillData {
  const country = getCountryByCountryCode(source.bizInfo.countryCode);



  function formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear();
    const time = date.toLocaleString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
    return `${day} ${month} ${year}, ${time}`;
  }

  function mapPaymentModeToType(mode: string): string {
    const mapping: Record<string, string> = {
      'CA': 'CASH',
      'AC': 'ACCOUNT',
      'QR': 'QR',
      'SC': 'STORE CREDIT',
      'TR': 'POS TERMINAL',
      'CR': 'CARD',
      'DC': 'DEBIT CARD',
      'CC': 'CREDIT CARD',
      'UP': 'UPI',
      'GW': 'GATEWAY',
      'OT': 'OTHER',
      'DI': 'DISCOUNT',
      'AD': 'ADD ON',
      'TI': 'TIP',
      'RC': 'REWARD CURRENCY'
    };
    return mapping[mode] || 'OTHER';
  }

  function calculateGSTBreakdown(billItems: any[]): GSTBreakDown[] {
    const gstMap = new Map<number, number>();

    billItems.forEach(item => {
      if (item.taxPct > 0) {
        const existing = gstMap.get(item.taxPct) || 0;
        gstMap.set(item.taxPct, existing + item.taxAmount);
      }
    });

    return Array.from(gstMap.entries()).map(([percent, amount]) => ({
      percent,
      amount
    }));
  }

  // Bills without a separate tax line (e.g. pending booking bills) carry tax on each item
  const taxItem = source.billItems.find(item => item.itemType === "T");
  const gstBreakdown = source.taxPerItem || !taxItem ? calculateGSTBreakdown(source.billItems) : [{
    percent: taxItem.taxPct || 0,
    amount: taxItem.amount || 0,
  }];
  const totalGSTAmount = gstBreakdown.reduce((sum, item) => sum + item.amount, 0);
  // Split in paise so CGST + SGST always add back up to the total (odd paise goes to SGST)
  const totalGSTPaise = Math.round(totalGSTAmount * 100);
  const cgstPaise = Math.floor(totalGSTPaise / 2);
  const sgstPaise = totalGSTPaise - cgstPaise;
  // SGST / CGST is India's split of GST; other countries (e.g. Singapore) show GST only, as POS does
  const showSgstCgst = (source.bizInfo.countryCode || 'IN') === 'IN';





  const posSetting = source.posSetting ?? source.bizInfo.posSetting ?? undefined;
  const inclTax = posSetting?.biAmtInclTax ?? false;

  return {
    business: {
      id: source.bizId,
      operId: source.operId,
      name: source.bizInfo.name,
      logoUrl: source.bizInfo.logo,
      phone: source.bizInfo.phone,
      gstNumber: null,
      slugName: source.bizInfo.slugName,
      address: {
        street: source.bizInfo.addr_street1,
        area: source.bizInfo.addr_area,
        city: source.bizInfo.addr_city,
        state: source.bizInfo.addr_state,
        postalCode: source.bizInfo.addr_pinCode,
        countryCode: source.bizInfo.countryCode,
        formatted: `${source.bizInfo.addr_street1}, ${source.bizInfo.addr_area}, ${source.bizInfo.addr_city}, ${source.bizInfo.addr_state} - ${source.bizInfo.addr_pinCode}`
      },
      urlHash: source.urlHash

    },

    bill: {
      id: source.billId,
      billNo: source.billNo,
      bookingId: source.bookingId,
      date: source.billDate,
      formattedDate: formatDate(source.billDate),
      statusCode: source.status,
      isTaxPerItem: source.taxPerItem,
    },

    // As the POS ReceiptPolicy.printableItems: services, products, booking
    // and add-on charges, not deleted ones.
    items: source.billItems
      .filter((item: any) =>
        ['S', 'P', 'B', 'A'].includes(item.itemType) && item.actionStatus !== 'D')
      .map((item: any) => {
        // As the POS ItemAmountValue (`biAmtInclTax`): unit price and amount
        // with tax, or unit rate and amount before it; extra charges folded
        // into the unit.
        const unit = (inclTax ? item.unitPrice : item.unitRate) ?? 0;
        const unitAmount = unit + (item.additionalCharges ?? 0);
        const lineAmount = inclTax
          ? (item.amount ?? 0) + (item.taxAmount ?? 0)
          : item.amount ?? 0;
        const split = item.staffSplit ?? [];
        return {
          id: item.biId,
          name: item.itemName?.trim() || (item.itemType === 'B' ? 'Booking Charges' : 'Unknown'),
          type: item.itemType,
          quantity: item.quantity,
          quantityAndAmountText: `${item.quantity} x ${unitAmount}`,
          unitPrice: unitAmount,
          baseAmount: item.amount,
          discPercent: item.discIsPercent ? item.discValue : 0,
          // As the POS BillItem.getDiscountPrice: a percent of unit rate x quantity, or the fixed value.
          discAmount: item.discIsPercent
            ? ((item.unitRate ?? 0) * (item.quantity ?? 1) * (item.discValue ?? 0)) / 100
            : item.discValue ?? 0,
          taxPercent: item.taxPct,
          taxAmount: item.taxAmount,
          taxText: `${country?.currSymbol}${item.taxAmount} @ ${item.taxPct.toFixed(0)}%`,
          total: unitAmount * item.quantity,
          amount: lineAmount,
          // A split with an unassigned share (staff id 0) was never completed: not shown.
          staffSplit: split.some((st: any) => st.staffId === 0)
            ? []
            : split.map((st: any) => ({ name: st.staffName, amount: st.amount ?? 0 })),
        };
      }),

    customer: source.customerInfo
      ? { name: source.customerInfo.name ?? "", phone: source.customerInfo.phone ?? "" }
      : null,

    totals: {
      // The items with their tax, or before it — as the item amounts.
      grossAmount: inclTax
        ? (source.grossAmount ?? 0) + (source.taxAmount ?? 0)
        : source.grossAmount,
      itemDiscount: source.itemDiscount,
      billDiscount: source.otherDiscount + source.couponDiscount,
      taxAmount: source.taxAmount,
      roundOff: source.roundOffAmt || 0,
      netAmount: source.netAmount,
      payableAmount: source.payableAmount,
      tipAmount: source.tipAmount ?? 0,
      totalPaid: source.collectedAmount,
      balanceAmount: source.unpaidAmount
    },

    loyalty: {
      pointsEarned: source.pointsEarned,
      pointsUsed: source.pointsUsed,
      pointsValue: source.currencyFromPoints,
      earnPoints: (source.bizInfo.earnPoints?.review ?? 0) + (source.bizInfo.earnPoints?.rating ?? 0)
    },

    payments: source.paymentInfo.paymentModes.map((pm: any) => ({
      type: mapPaymentModeToType(pm.paymentMode),
      code: pm.paymentMode,
      amount: pm.amount,
      paymentOn: pm.paymentOn
    })),

    metadata: {
      currency: country?.currencyCode || "INR",
      currencySymbol: country?.currSymbol || "₹",
      hash: source.urlHash,
      canEdit: source.allowEdit
    },

    review: {
      reviewId: source.reviewId,
      reviewCategories: source.bizInfo.reviewCategories,
      overalRating: source.rating,
      reviewBD: source.reviewBD.length > 0 ? convertReviewBDToReviewValue(source.reviewBD, initialRating !== undefined ? Number(initialRating) : undefined) : getReviewBreakdownV1(source.bizInfo.reviewCategories, initialRating !== undefined ? Number(initialRating) : undefined), //@pradeep - this is a temporary fix to show all the breakdown options until we have the actual breakdown values from the booking review API 
      comment: source.comments,
      reply: source.reply,
      reviewStatus: source.reviewStatus
    },

    gst: {
      gstBreakDown: gstBreakdown,
      showSgstCgst,
      cgst: `${country?.currSymbol} ${(cgstPaise / 100).toFixed(2)}`,
      sgst: `${country?.currSymbol} ${(sgstPaise / 100).toFixed(2)}`,
    },
    posSetting,
  };
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ hash: string, }> }
) {
  const { hash, } = await params;

  const initialRating = request.nextUrl.searchParams.get("initialRating");


  console.log(`[API] Received request for bill with hash: ${hash} and initialRating: ${initialRating} ${params}`);

  const externalUrl = `${AppLinks.baseApiUrl}/web/bill/h/${hash}`;

  console.log('external url', externalUrl);

  try {
    const response = await fetch(externalUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      console.log(`[API] Backend error - status: ${response.status}`);
      return NextResponse.json({ error: 'Failed to fetch bill' }, { status: response.status });
    }

    const data: BillDTO = await response.json();
    // Pending booking bills return line items as `orderItems` instead of `billItems`
    data.billItems = data.billItems ?? (data as any).orderItems ?? [];
    console.log(`[API] Successfully fetched bill ID: ${data.billId} | Customer: ${data.customerInfo.name}`);

    const transformedData = transformToBillDataV1(data, initialRating ?? "0");

    return NextResponse.json(transformedData);
  } catch (error) {
    console.error('[API] Fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}