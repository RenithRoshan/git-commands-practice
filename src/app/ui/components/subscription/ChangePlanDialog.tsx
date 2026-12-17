"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent } from "@mui/material";
import { PlanCode, PlanLabel } from "@/enums/SubscribePlanCode";
import { PayPeriod, PayPeriodLabels } from "@/enums/PayPeriod";
import { PlanChangeQuoteDto } from "@/types/PlanChangeQuote";
import { formatInRegion } from "@/lib/utils/timeUtils";

interface ChangePlanDialogProps {
  bizId: number;
  subscId: number;
  currentPriceCode: string;
  countryCode: string | null | undefined;
  onClose: () => void;
  onScheduled: () => void;
}

function formatAmount(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount);
}

export default function ChangePlanDialog({ bizId, subscId, currentPriceCode, countryCode, onClose, onScheduled }: ChangePlanDialogProps) {
  const router = useRouter();
  const [code, setCode] = useState<string>("");
  const [quote, setQuote] = useState<PlanChangeQuoteDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [scheduling, setScheduling] = useState(false);

  const plans = Object.values(PlanCode).filter((c) => c !== currentPriceCode);

  useEffect(() => {
    if (!code) return;

    let ignore = false;
    setLoading(true);
    setQuote(null);
    setError(null);

    (async () => {
      try {
        const res = await fetch(
          `/api/subscription/change-quote?bizId=${bizId}&subscId=${subscId}&code=${encodeURIComponent(code)}`,
        );
        const result = await res.json();
        if (ignore) return;
        if (res.ok) setQuote(result.data);
        else setError(result.error || "Failed to work out the cost");
      } catch {
        if (!ignore) setError("Failed to work out the cost");
      } finally {
        if (!ignore) setLoading(false);
      }
    })();

    return () => { ignore = true; };
  }, [code, bizId, subscId]);

  // A cheaper plan only starts when the paid period ends, so there is no bank form
  const schedule = async () => {
    setScheduling(true);
    setError(null);
    try {
      const res = await fetch("/api/subscription/change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bizId, subscId, code }),
      });
      const result = await res.json();
      if (res.ok) onScheduled();
      else setError(result.error || "Failed to schedule the plan change");
    } catch {
      setError("Failed to schedule the plan change");
    } finally {
      setScheduling(false);
    }
  };

  const startsOn = quote?.startsOn
    ? formatInRegion(quote.startsOn, countryCode, { day: "2-digit", month: "short", year: "numeric" })
    : "the end of your current period";

  const period = quote ? (PayPeriodLabels[quote.payPeriod as PayPeriod] ?? quote.payPeriod) : "";

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogContent sx={{ p: 0 }}>
        <div className="p-6 space-y-4">
          <h2 className="text-lg font-bold text-gray-900">Change plan</h2>

          <label className="block text-[13px] font-medium text-gray-600">
            New plan
            <select
              className="form-input mt-1 w-full"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            >
              <option value="">Select a plan</option>
              {plans.map((c) => (
                <option key={c} value={c}>{PlanLabel[c as PlanCode]}</option>
              ))}
            </select>
          </label>

          {loading && <p className="text-sm text-gray-400">Working out the cost…</p>}
          {error && <p className="text-sm text-red-600">{error}</p>}

          {quote && quote.downgrade && (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm space-y-1.5">
              <div className="flex justify-between">
                <span className="text-gray-600">{quote.newPlanName} ({period})</span>
                <span className="font-semibold">{formatAmount(quote.newPrice)}</span>
              </div>
              <p className="pt-1 text-xs text-gray-500">
                {quote.currentPlanName} stays active until {startsOn}. {quote.newPlanName} starts then,
                and every bill from that date is {formatAmount(quote.newPrice)}.
              </p>
            </div>
          )}

          {quote && !quote.downgrade && (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm space-y-1.5">
              <div className="flex justify-between">
                <span className="text-gray-600">{quote.newPlanName} ({period})</span>
                <span className="font-semibold">{formatAmount(quote.newPrice)}</span>
              </div>
              <div className="flex justify-between text-green-700">
                <span>
                  Credit: {quote.remainingDays} unused day{quote.remainingDays === 1 ? "" : "s"} of{" "}
                  {quote.currentPlanName}
                </span>
                <span className="font-semibold">-{formatAmount(quote.credit)}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-1.5 font-bold text-gray-900">
                <span>First bill</span>
                <span>{formatAmount(quote.firstBillAmount)}</span>
              </div>
              <p className="pt-1 text-xs text-gray-500">
                Every bill after that is {formatAmount(quote.newPrice)}.
              </p>
            </div>
          )}

          {quote?.downgrade ? (
            <ul className="list-disc pl-5 space-y-1 text-xs text-gray-500">
              <li>You keep your current plan until the period you already paid for ends.</li>
              <li>No new bank form is needed, and nothing is credited or refunded.</li>
              <li>You can cancel this change before it starts.</li>
            </ul>
          ) : (
            <ul className="list-disc pl-5 space-y-1 text-xs text-gray-500">
              <li>You fill in the bank form again, because the bank mandate is for the plan price.</li>
              <li>Your current plan keeps running until the bank approves the new mandate. Then the new plan starts at once and the old one stops.</li>
              <li>This is an estimate. The final credit is worked out when the bank approves, so each day that passes lowers it.</li>
            </ul>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold rounded-xl border border-gray-200 text-gray-600 btn-border-remove"
            >
              Close
            </button>
            <button
              type="button"
              disabled={!quote || scheduling}
              onClick={() =>
                quote?.downgrade
                  ? schedule()
                  : router.push(`/starter-plan?bizId=${bizId}&subscId=${subscId}&code=${code}`)
              }
              className="px-4 py-2 text-sm font-bold rounded-xl bg-[#1a2e5a] text-white hover:bg-[#122144] disabled:opacity-50 btn-border-remove"
            >
              {quote?.downgrade ? (scheduling ? "Scheduling…" : "Schedule change") : "Continue to bank form"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
