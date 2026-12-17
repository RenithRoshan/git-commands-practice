import { getBaseUrl } from "@/lib/utils/utils";
import { TaxCountryCode } from "@/lib/constants/taxCountryCode";
import { isBillCancelled, isBillPaid } from "@/lib/constants/billStatus";
import { getPaymentModeNameByType } from "@/lib/utils/bill-utils";
import { notFound } from "next/navigation";
import { addMinutes, format } from "date-fns";
import { getTimezoneOffset } from "@/lib/utils/helpers";
import Link from "next/link";
import { Fragment } from "react";

import {
  BillData,
  Business,
  Item,
  Totals,
  GST,
  Payment,
  Customer,
} from "@/types/BillDataVM";
import { ReviewSection } from "@/app/ui/components/ReviewSection";
import { Metadata } from "next";
import { getCountryByCountryCode } from "@/lib/data/countries";
import FloatingReview, {
  ReviewVmMinimal,
} from "@/components/ui/FloatingReview";
import { computeReviewVmFromBill } from "@/lib/utils/computeReviewVm";
import ExistingReview from "@/components/ui/ExistingReview";
import Image from "@/app/ui/components/FallbackImage";
import AppImages from "@/lib/config/AppImages";
import {
  canPrintRoundOff,
  discountBracket,
  discountInSummary,
  itemDiscounts,
  itemDiscountTotal,
  receiptSetting,
  shouldPrintAddress,
  shouldPrintLogo,
  shouldPrintPaymentMode,
  shouldPrintTaxTitle,
  taxTitleAndId,
  thankYouNote,
} from "@/lib/utils/receiptPolicy";

async function fetchBill(hash: string): Promise<BillData | null> {
  try {
    const baseUrl = getBaseUrl();
    const apiUrl = `${baseUrl}/api/bills/${hash}`;
    const res = await fetch(apiUrl, { cache: "no-store" });
    if (!res.ok) {
      console.warn(
        `Bill fetch failed with status ${res.status} for hash ${hash}`,
      );
      return null;
    }
    return await res.json();
  } catch (error) {
    console.error("Bill fetch error:", error);
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ hash: string }>;
}): Promise<Metadata> {
  const { hash } = await params;
  const bill = await fetchBill(hash);

  if (!bill) {
    return {
      title: "Bill Not Found",
      description: "The requested bill could not be found.",
    };
  }

  const baseUrl = getBaseUrl();
  const shareUrl = `${baseUrl}/bills/${hash}`;

  const businessName = bill.business.name;
  const billNo = bill.bill.billNo;
  const dateStr = format(new Date(bill.bill.formattedDate), "dd MMM yyyy");
  const total = bill.totals.netAmount || bill.totals.grossAmount || "—";
  const country = getCountryByCountryCode(bill.business.address.countryCode);

  const title = `${businessName} | ${country?.currSymbol}${total} | ${dateStr}`;
  const description = `View your bill online`;

  const ogImageUrl = bill.business.logoUrl;

  return {
    title,
    description,

    openGraph: {
      title,
      description,
      url: shareUrl,
      siteName: "QTick Biz Profile",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `Bill ${billNo} from ${businessName}`,
        },
      ],
      locale: "en_IN",
      type: "website",
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },

    alternates: {
      canonical: shareUrl,
    },
  };
}

export default async function ThermalBillPreview({
  params,
}: {
  params: Promise<{ hash: string }>;
}) {
  const { hash } = await params;
  const bill = await fetchBill(hash);

  if (!bill) notFound();

  // Server renders in its own timezone; show the time in the business's timezone.
  const utcDate = new Date(bill.bill.date);
  const billDate = addMinutes(
    utcDate,
    getTimezoneOffset(bill.business.address.countryCode?.toUpperCase() ?? "") + utcDate.getTimezoneOffset()
  );

  console.log("bill --- >", JSON.stringify(bill));

  const canReview = isBillPaid(bill.bill.statusCode) && bill.review.reviewId === 0;
  const hasReview = !canReview;

  const reviewData: ReviewVmMinimal = {
    hasReview: bill.review.overalRating > 0,
    bizInfo: {
      name: bill.business.name,
      logo: bill.business.logoUrl ?? undefined,
    },
  };

  return (
    <>
      {/* <header className="w-full bg-gray-100 py-4 px-8">
        <Link
          className="flex justify-center items-center gap-4"
          aria-label={`Go to ${""} profile home`}
          href={`/${bill.business.slugName}`}
        >
          <Image
            src={bill.business.logoUrl || AppImages.noBizLogo}
            alt={`${bill.business.name} logo`}
            width={52}
            height={52}
            className="rounded-lg w-[50px] h-[50px] shadow-sm"
          />
          <h2 className="text-[18px] md:text-[24px] logo-title tracking-normal text-black leading-[1.2]">
            {bill.business.name.toUpperCase()}
          </h2>
        </Link>
      </header> */}
      <div className="min-h-screen bg-gray-50 flex items-start justify-center  py-8 sm:py-12 md:py-16">
        <main className="w-full max-w-md sm:max-w-lg md:max-w-xl mx-auto">
          <div className="thermal-receipt">
            <div className="thermal-content">
              <ReceiptHeader bizInfo={bill.business} bill={bill} />

              <BillInfo
                billNo={bill.bill.billNo}
                dateTime={format(billDate, "dd-MM-yyyy, hh:mm a")}
                customer={bill.customer}
                isCancelled={isBillCancelled(bill.bill.statusCode)}
              />

              <ItemsSection items={bill.items} bill={bill}/>

              <TotalsSection
                totals={bill.totals}
                gst={bill.gst}
                bill={bill}
                currencySymbol={bill.metadata?.currencySymbol ?? ""}
              />

              <PaymentsSection
                payments={bill.payments ?? []}
                totalPaid={bill.totals.totalPaid}
                balanceAmount={bill.totals.balanceAmount}
                currencySymbol={bill.metadata?.currencySymbol ?? ""}
              />

              {/* As the POS receipt: points earned, on a paid bill. */}
              {isBillPaid(bill.bill.statusCode) &&
                (bill.loyalty?.pointsEarned ?? 0) > 0 && (
                  <div className="mt-12 text-center text-md font-bold">
                    Points Earned&nbsp;{bill.loyalty.pointsEarned} Pts
                  </div>
                )}

              {/* Uncomment when these features are ready
            <BalanceDueSection unpaid={bill.formattedAmounts?.unpaidAmount} />
            <LoyaltySection
              earned={bill.pointsEarned}
              balance={bill.customerInfo?.balancePoints}
              pending={bill.formattedAmounts?.pendingBalance}
            />
            */}

              {hasReview && (
                <div className="mt-8">
                  <ExistingReview
                    review={computeReviewVmFromBill(bill)}
                    type={"BI"}
                  />
                </div>
              )}
            </div>

            <FloatingReview
              reviewData={reviewData}
              reviewPagePath={`/review?h=${hash}&t=BI`}
              forceVisible={canReview}
              pointsValue={bill.loyalty.earnPoints}
            />
              <ThankYouFooter bill={bill} />
          </div>
        </main>
      </div>
    </>
  );
}

// The qtick.biz bill design, as the POS bill detail draws it: header, bill
// info beside the customer, a Description / Total band, the items, the
// totals with a Net Amount band, then the payments and the sign-off.

const num = (n: number) =>
  n.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function ReceiptHeader({ bizInfo, bill }: { bizInfo: Business; bill: BillData }) {
  const settings = receiptSetting(bill);
  // Without a receipt setting, keep the page's original header.
  const showLogo = settings ? shouldPrintLogo(settings) : true;
  const addressLines = shouldPrintAddress(settings)
    ? settings!.address.split("\n").map((l) => l.trim()).filter(Boolean)
    : settings
      ? []
      : [bizInfo.address.street, bizInfo.address.area, bizInfo.address.city].filter(Boolean);
  const taxRegistration = shouldPrintTaxTitle(settings)
    ? taxTitleAndId(settings)
    : !settings && bizInfo.gstNumber
      ? `GST: ${bizInfo.gstNumber}`
      : null;

  return (
    <div className="flex flex-col items-center text-center">
      {showLogo && bizInfo.logoUrl && (
        <Image
          src={bizInfo.logoUrl}
          alt={bizInfo.name}
          width={72}
          height={72}
          className="mx-auto mb-3 rounded-lg"
        />
      )}
      {/* As the POS presenter: the receipt title, or the business name. */}
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">
        {(settings?.title?.trim() || bizInfo.name || "-").toUpperCase()}
      </h1>
      {taxRegistration && (
        <div className="mt-1 text-sm text-gray-600">{taxRegistration}</div>
      )}
      {addressLines.length > 0 && (
        <div className="mt-2 text-sm leading-relaxed text-gray-600">
          {addressLines.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
      )}
    </div>
  );
}

function BillInfo({
  billNo,
  dateTime,
  customer,
  isCancelled,
}: {
  billNo: string;
  dateTime: string;
  customer?: Customer | null;
  isCancelled: boolean;
}) {
  const name = customer?.name?.trim();
  const phone = customer?.phone?.trim();
  return (
    <div className="mt-6">
      <div className="flex items-start justify-between gap-4 text-xs font-semibold text-gray-700">
        <div className="space-y-1">
          <div>Bill No: {billNo}</div>
          <div>Date: {dateTime}</div>
        </div>
        {(name || phone) && (
          <div className="space-y-1 text-left">
            {name && <div>Customer: {name}</div>}
            {phone && <div>Mobile No: {maskPhoneLast3(phone)}</div>}
          </div>
        )}
      </div>
      {isCancelled && (
        <div className="mt-3 text-center font-bold tracking-widest text-red-600">
          *** CANCELLED ***
        </div>
      )}
    </div>
  );
}

function ItemsSection({ items, bill }: { items: Item[]; bill: BillData }) {
  const discountOnLines = !discountInSummary(receiptSetting(bill));
  const taxName =
    (bill.posSetting?.taxTitle ?? "") !== ""
      ? bill.posSetting?.taxTitle
      : bill.business.address.countryCode?.toUpperCase() === TaxCountryCode.india
        ? "GST"
        : "VAT";
  const pct = (rate: number) =>
    rate === Math.round(rate) ? rate.toFixed(0) : rate.toFixed(1);

  return (
    <div className="mt-4">
      <div className="flex justify-between rounded bg-gray-200/70 px-2 py-2 text-sm font-semibold text-gray-800">
        <span>Description</span>
        <span>Total</span>
      </div>

      {items.length === 0 && (
        <div className="py-3 font-semibold">General Service</div>
      )}

      {items.map((item, i) => (
        <div key={i} className="border-b border-gray-300 py-3 last:border-b-2">
          <div className="flex justify-between gap-4 font-semibold text-gray-900">
            <span>{item.name}</span>
            <span>{num(item.amount)}</span>
          </div>
          <div className="space-y-0.5 pl-2 text-sm font-semibold text-gray-800">
            <div className="mt-1">
              {item.quantity} x {num(item.unitPrice)}
            </div>
            {discountOnLines && item.discAmount > 0 && (
              <div className="text-xs">
                Discount {discountBracket(num(item.discAmount), item.discPercent || null)}
              </div>
            )}
            {bill.posSetting?.showBiTax && item.taxAmount > 0 && (
              <div className="text-xs">
                Tax ({num(item.taxAmount)} @ {pct(item.taxPercent)} %)
              </div>
            )}
          </div>
          {item.staffSplit?.length > 1 && item.staffSplit.map((st, j) => (
            <div key={j} className="mt-1 flex items-center gap-1.5 text-xs text-gray-700">
              <span aria-hidden>✂</span>
              <span className="rounded bg-green-100 px-1.5 font-semibold text-green-800">
                {num(st.amount)}
              </span>
              <span>{st.name}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function TotalsSection({
  totals,
  gst,
  bill,
  currencySymbol,
}: {
  totals: Totals;
  gst: GST;
  bill: BillData;
  currencySymbol: string;
}) {
  const discountRows = itemDiscounts(bill);
  return (
    <div className="mt-2 space-y-1.5 text-sm text-gray-800">
      <div className="flex justify-between text-md font-normal">
        <span>Gross Amount</span>
        <span>{num(totals.grossAmount || 0)}</span>
      </div>

      {discountRows.length > 0 && (
        <>
          <div className="flex justify-between">
            <span>Item Discount</span>
            <span>- {num(itemDiscountTotal(discountRows))}</span>
          </div>
          {discountRows.map((r, i) => (
            <div key={i} className="pl-4 text-xs text-gray-700">
              {r.name} {discountBracket(num(r.amount), r.percent)}
            </div>
          ))}
        </>
      )}

      {totals.billDiscount > 0 && (
        <div className="flex justify-between">
          <span>Discount</span>
          <span>- {num(totals.billDiscount)}</span>
        </div>
      )}

      {bill.posSetting?.biAmtInclTax == false && <TaxRows gst={gst} bill={bill} />}

      {canPrintRoundOff(bill) && (
        <div className="flex justify-between">
          <span>Round off</span>
          <span>{num(totals.roundOff)}</span>
        </div>
      )}

      <hr className="!mt-2 border-t border-dashed border-gray-400" />

      <div className="flex justify-between pt-2 text-lg font-semibold">
        <span>Net Amount</span>
        <span className="text-green-800">
          {num(totals.netAmount || totals.grossAmount || 0)}
        </span>
      </div>
      {(totals.tipAmount ?? 0) > 0 &&<div className="flex justify-between">
        <span>Tip Amount</span>
        <span>
          {currencySymbol}
          {num(totals.tipAmount)}
        </span>
      </div>}

      <hr className="!mt-3 border-t border-dashed border-gray-400" />
    </div>
  );
}

function PaymentsSection({
  payments,
  totalPaid,
  balanceAmount,
  currencySymbol,
}: {
  payments: Payment[];
  totalPaid: number;
  balanceAmount: number;
  currencySymbol: string;
}) {
  if (payments.length === 0) return null;

  const money = (n: number) => `${num(n)}`; //${currencySymbol}
  const grouped = Object.entries(
    payments.filter(shouldPrintPaymentMode).reduce<Record<string, number>>((acc, p) => {
      const label = getPaymentModeNameByType(p.code);
      acc[label] = (acc[label] ?? 0) + p.amount;
      return acc;
    }, {}),
  );

  return (
    <div className="mt-4 text-sm text-gray-800">
      <div className="flex justify-between text-base font-semibold text-gray-900">
        <span>Total Paid</span>
        <span>{money(totalPaid)}</span>
      </div>
       
      {/* As the POS receipt: each mode with its amount in a narrow column. */}
      <div className="mt-1 grid grid-cols-[max-content_max-content] gap-x-8 gap-y-1.5 pl-4 text-sm font-normal text-gray-900">
        {grouped.map(([label, amount]) => (
          <Fragment key={label}>
            <span className="capitalize">{label}</span>
            <span className="text-right">{num(amount)}</span>
          </Fragment>
        ))}
      </div>
      {/* Total paid, how it was paid, then what is still owed. */}
      {balanceAmount > 0 && (
        <div className="mt-2 flex justify-between text-red-500 text-lg">
          <span>Balance Amount</span>
          <span>{money(balanceAmount)}</span>
        </div>
      )}
    </div>
  );
}

function ThankYouFooter({ bill }: { bill: BillData }) {
  const settings = receiptSetting(bill);
  const printsNote = settings ? settings.printThankYou : true;
  const note = thankYouNote(settings)?.trim();
  if (!printsNote && !settings?.printPBQTick) return null;
  return (
    <div className="mt-6 pb-8 space-y-1 text-center text-sm text-gray-600">
      {!printsNote ? null : note ? (
        <div className="whitespace-pre-line">{note}</div>
      ) : (
        <>
          <div>Thank you for your visit!</div>
          <div>Please visit again</div>
        </>
      )}
      {settings?.printPBQTick && <div>Powered by QTick</div>}
    </div>
  );
}

function TaxRows({ gst, bill }: { gst: GST; bill: BillData }) {
  const rates = gst.gstBreakDown
    .filter((g) => g.amount !== 0)
    .sort((a, b) => a.percent - b.percent);
  if (rates.length === 0) return null;

  // Sri Lanka bills VAT, with no SGST / CGST split; everywhere else GST.
  const isMultiSlab = bill.business.address.countryCode?.toUpperCase() === TaxCountryCode.india;
  const taxName = (bill.posSetting?.taxTitle??'') !== "" ? bill.posSetting?.taxTitle : isMultiSlab ? "GST" : "VAT";
  const isSingleSlab = bill.posSetting?.singleSlabTax !== 1;
  const pct = (rate: number) =>
    rate === Math.round(rate) ? rate.toFixed(0) : rate.toFixed(1);

  const total = rates.reduce((sum, g) => sum + g.amount, 0);
  if (!isSingleSlab) {
    return (
      <div className="flex justify-between">
        <span>{taxName}({pct(rates[0].percent)}%)</span>
        <span>{total.toFixed(2)}</span>
      </div>
    );
  }

  // Split in paise so SGST + CGST add back up to the total (odd paise to SGST).
  const totalPaise = Math.round(total * 100);
  const cgstPaise = Math.floor(totalPaise / 2);
  const sgstPaise = totalPaise - cgstPaise;

  return (
    <>
      {rates.map((g) => (
        <div key={g.percent} className="flex justify-between">
          <span>{taxName}({pct(g.percent)}%)</span>
          <span>{g.amount.toFixed(2)}</span>
        </div>
      ))}
      {isMultiSlab && (
        <>
          <div className="grid grid-cols-[max-content_max-content] gap-x-2 pl-2 tax-line">
            <span>SGST</span>
            <span>{(sgstPaise / 100).toFixed(2)}</span>
          </div>
          <div className="grid grid-cols-[max-content_max-content] gap-x-2 pl-2 tax-line">
            <span>CGST</span>
            <span>{(cgstPaise / 100).toFixed(2)}</span>
          </div>
        </>
      )}
    </>
  );
}


/** Masks a phone so only the last 3 digits show, e.g. "***** **234". */
function maskPhoneLast3(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const national = digits.length > 10 ? digits.slice(-10) : digits;
  if (national.length <= 3) return national;
  const masked = "*".repeat(national.length - 3) + national.slice(-3);
  const half = Math.ceil(masked.length / 2);
  return `${masked.slice(0, half)}${masked.slice(half)}`;
}
