"use client";

import { Fragment, useCallback, useEffect, useState } from "react";
import { ChevronDown, ChevronRight, RefreshCw } from "lucide-react";
import { SubscriptionBillDebitDto, SubscriptionBillDto } from "@/types/SubscriptionBill";
import { CollectionTxnStatus } from "@/enums/CollectionStatus";
import { formatInRegion, parseUtcDateTime } from "@/lib/utils/timeUtils";

// Worded for a bill: the API's own descriptions talk about debit transactions
const BILL_STATUS: Record<string, { label: string; cls: string }> = {
  [CollectionTxnStatus.PENDING_COLLECTION]: { label: "Unpaid",     cls: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  [CollectionTxnStatus.COLLECTION]:         { label: "Processing", cls: "bg-blue-50 text-blue-600 border-blue-200" },
  [CollectionTxnStatus.INITIATED]:          { label: "Processing", cls: "bg-blue-50 text-blue-600 border-blue-200" },
  [CollectionTxnStatus.PENDING]:            { label: "Processing", cls: "bg-blue-50 text-blue-600 border-blue-200" },
  // The submit outcome is not confirmed yet, so the bill may still be debited
  [CollectionTxnStatus.SUBMIT_FAILED]:      { label: "Processing", cls: "bg-blue-50 text-blue-600 border-blue-200" },
  [CollectionTxnStatus.SUCCESS]:            { label: "Paid",       cls: "bg-green-50 text-green-700 border-green-200" },
  [CollectionTxnStatus.FAILED]:             { label: "Failed",     cls: "bg-red-50 text-red-600 border-red-200" },
  [CollectionTxnStatus.RETURNED]:           { label: "Returned",   cls: "bg-amber-50 text-amber-700 border-amber-200" },
};

function formatAmount(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount);
}

function formatDate(value: string | null, countryCode: string | null | undefined) {
  if (!value) return "—";
  return formatInRegion(value, countryCode, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// A yyyyMMdd calendar date: built from its parts so no timezone can shift it
function formatCalendarDate(value: string) {
  const parts = value.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (!parts) return value;
  const [, year, month, day] = parts.map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function PaidOn({ bill, isAdmin }: { bill: SubscriptionBillDto; isAdmin: boolean }) {
  if (bill.paidOn || !bill.enachSettlementDate) return <>{formatDate(bill.paidOn, bill.countryCode)}</>;
  return (
    <>
      <p>{formatCalendarDate(bill.enachSettlementDate)}</p>
      {isAdmin && <p className="text-xs text-gray-400">Settlement date</p>}
    </>
  );
}

// What an owner needs after a failed auto-debit: why it failed and what happens next
function ownerFailureNotice(bill: SubscriptionBillDto) {
  const owesMoney = [
    CollectionTxnStatus.PENDING_COLLECTION,
    CollectionTxnStatus.FAILED,
    CollectionTxnStatus.RETURNED,
  ].includes(bill.payStatus as CollectionTxnStatus);
  if (!owesMoney) return null;

  // Attempts arrive newest first
  const lastFailure = (bill.debitAttempts ?? []).find(isFailedDebit);
  if (!lastFailure) return null;

  const reason = lastFailure.returnReason?.trim().replace(/\.+$/, "");
  const message = reason ? `Last auto-debit failed: ${reason}.` : "Last auto-debit failed.";

  if (bill.collMode !== "E") return `${message} Please pay manually.`;

  const hasNextAttempt =
    bill.payStatus === CollectionTxnStatus.PENDING_COLLECTION &&
    bill.collDate != null &&
    parseUtcDateTime(bill.collDate).getTime() > Date.now();

  return hasNextAttempt ? `${message} Next attempt: ${formatDate(bill.collDate, bill.countryCode)}.` : message;
}

// Worded for a single debit attempt, unlike the bill statuses above
const DEBIT_STATUS: Record<string, { label: string; cls: string }> = {
  [CollectionTxnStatus.INITIATED]:     { label: "Initiated",       cls: "text-blue-600" },
  [CollectionTxnStatus.PENDING]:       { label: "Awaiting result", cls: "text-blue-600" },
  [CollectionTxnStatus.SUBMIT_FAILED]: { label: "Submit failed",   cls: "text-red-600" },
  [CollectionTxnStatus.SUCCESS]:       { label: "Success",         cls: "text-green-700" },
  [CollectionTxnStatus.FAILED]:        { label: "Failed",          cls: "text-red-600" },
  [CollectionTxnStatus.RETURNED]:      { label: "Returned",        cls: "text-amber-700" },
};

// A debit the bank declined or returned
function isFailedDebit(attempt: SubscriptionBillDebitDto) {
  return attempt.status === CollectionTxnStatus.FAILED || attempt.status === CollectionTxnStatus.RETURNED;
}

function countFailedDebits(bill: SubscriptionBillDto) {
  return (bill.debitAttempts ?? []).filter(isFailedDebit).length;
}

function DebitHistory({ bill }: { bill: SubscriptionBillDto }) {
  const attempts = bill.debitAttempts ?? [];
  if (attempts.length === 0) return null;

  // Once a bill is paid, why earlier attempts failed no longer needs action
  const showReason = bill.payStatus !== CollectionTxnStatus.SUCCESS;
  const headings = ["Sent on", "Settlement date", "Amount", "Result", ...(showReason ? ["Reason"] : [])];

  return (
    <div className="mb-4 text-xs">
      <p className="font-semibold text-gray-700 mb-1">Debit attempts</p>
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200 text-gray-500">
            {headings.map((heading) => (
              <th key={heading} className="text-left font-semibold py-1 pr-3">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {attempts.map((attempt) => {
            const status = DEBIT_STATUS[attempt.status] ?? { label: attempt.status, cls: "text-gray-600" };
            return (
              <tr key={attempt.id} className="border-b border-gray-100 align-top">
                <td className="py-1.5 pr-3 whitespace-nowrap">{formatDate(attempt.requestTime, bill.countryCode)}</td>
                <td className="py-1.5 pr-3 whitespace-nowrap">
                  {attempt.settlementDate ? formatCalendarDate(attempt.settlementDate) : "—"}
                </td>
                <td className="py-1.5 pr-3 whitespace-nowrap">{formatAmount(attempt.amount)}</td>
                <td className={`py-1.5 pr-3 font-semibold whitespace-nowrap ${status.cls}`}>{status.label}</td>
                {showReason && (
                  <td className="py-1.5 text-gray-600">
                    {attempt.returnReason || "—"}
                    {attempt.returnCode && <span className="text-gray-400"> (code {attempt.returnCode})</span>}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function BillStatusBadge({ code }: { code: string }) {
  const status = BILL_STATUS[code] ?? { label: code, cls: "bg-gray-100 text-gray-600 border-gray-200" };
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold border ${status.cls}`}>
      {status.label}
    </span>
  );
}

function BillBreakdown({ bill }: { bill: SubscriptionBillDto }) {
  const totals = [
    { label: "Subtotal", value: bill.grossAmount, show: true },
    { label: "Tax", value: bill.taxAmt, show: bill.taxAmt !== 0 },
    { label: "Discount", value: -bill.discAmt, show: bill.discAmt !== 0 },
    { label: "Total", value: bill.netAmount, show: true },
    { label: "Paid", value: bill.paidAmount, show: bill.paidAmount !== 0 },
  ];

  return (
    <div className="max-w-md ml-auto space-y-1 text-xs">
      {bill.items.map((item) => (
        <div key={item.id} className="flex justify-between gap-4 text-gray-700">
          <span>
            {item.description || "Item"}
            {item.quantity > 1 && ` (${item.quantity} × ${formatAmount(item.unitPrice)})`}
          </span>
          <span>{formatAmount(item.amount)}</span>
        </div>
      ))}
      <div className="border-t border-gray-200 pt-1 space-y-1">
        {totals.filter((t) => t.show).map((t) => (
          <div
            key={t.label}
            className={`flex justify-between gap-4 ${t.label === "Total" ? "font-bold text-gray-900" : "text-gray-500"}`}
          >
            <span>{t.label}</span>
            <span>{formatAmount(t.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface SubscriptionBillsProps {
  bizId: number;
  // Shows the full debit history. This only changes the screen, not what the API returns.
  isAdmin?: boolean;
}

export default function SubscriptionBills({ bizId, isAdmin = false }: SubscriptionBillsProps) {
  const [bills, setBills] = useState<SubscriptionBillDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const loadBills = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/subscription/bills?bizId=${bizId}`);
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to load bills");
      setBills(result.data ?? []);
    } catch (err: any) {
      setError(err.message || "Failed to load bills");
    } finally {
      setLoading(false);
    }
  }, [bizId]);

  useEffect(() => { loadBills(); }, [loadBills]);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-10 text-sm text-gray-400">
        <RefreshCw className="w-4 h-4 animate-spin" /> Loading bills…
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-10 text-center">
        <p className="text-sm text-red-600">{error}</p>
        <button type="button" onClick={loadBills} className="mt-2 text-sm font-semibold text-blue-600 hover:underline">
          Try again
        </button>
      </div>
    );
  }

  if (bills.length === 0) {
    return <p className="py-10 text-center text-sm text-gray-400">No bills yet</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100 bg-gray-50">
            {["Bill No", "Bill date", "Plan", "Due date", "Amount", "Status", "Paid on"].map((heading) => (
              <th key={heading} className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {bills.map((bill) => {
            const isOpen = expanded === bill.billNo;
            const notice = isAdmin ? null : ownerFailureNotice(bill);
            return (
              <Fragment key={bill.billNo}>
                <tr className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-3 py-3">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setExpanded(isOpen ? null : bill.billNo)}
                      className="flex items-center gap-1 font-mono text-xs text-blue-600 hover:underline btn-border-remove"
                    >
                      {isOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                      {bill.billNo}
                    </button>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-gray-700">{formatDate(bill.billDate, bill.countryCode)}</td>
                  <td className="px-3 py-3 text-gray-700">
                    <p>{bill.planName}</p>
                    <p className="text-xs text-gray-400">{bill.collMode === "E" ? "E-NACH" : "Manual"}</p>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-gray-700">{formatDate(bill.collDate, bill.countryCode)}</td>
                  <td className="px-3 py-3 font-bold text-gray-900 whitespace-nowrap">{formatAmount(bill.netAmount)}</td>
                  <td className="px-3 py-3">
                    <BillStatusBadge code={bill.payStatus} />
                    {isAdmin && countFailedDebits(bill) > 0 && (
                      <p className="mt-1 text-xs text-red-600 whitespace-nowrap">
                        {countFailedDebits(bill)} failed debit{countFailedDebits(bill) > 1 ? "s" : ""}
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-gray-500"><PaidOn bill={bill} isAdmin={isAdmin} /></td>
                </tr>
                {notice && (
                  <tr className="border-b border-gray-50">
                    <td colSpan={7} className="px-3 pb-3 text-xs text-red-600">{notice}</td>
                  </tr>
                )}
                {isOpen && (
                  <tr className="border-b border-gray-100 bg-gray-50/60">
                    <td colSpan={7} className="px-4 py-3">
                      {isAdmin && <DebitHistory bill={bill} />}
                      <BillBreakdown bill={bill} />
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
