"use client";

import { useEffect, useState } from "react";
import { CurrentSubscriptionDto } from "@/types/CurrentSubscription";
import { PayPeriodLabels, PayPeriod } from "@/enums/PayPeriod";
import { formatInRegion } from "@/lib/utils/timeUtils";
import { useRouter } from "next/navigation";
import CancelSubscriptionDialog from "./CancelSubscriptionDialog";
import ChangePlanDialog from "./ChangePlanDialog";

// QPlan codes used by the API
const PLAN_NAMES: Record<string, string> = {
  FQ: "Free",
  BQ: "Starter",
  PQ: "Prime",
  EQ: "Elite",
  UQ: "Ultimate",
  BPF: "Biz Profile Free",
  EHP: "Enquiry Hub Plus",
};

const STATUS: Record<string, { label: string; cls: string }> = {
  I: { label: "Not active yet", cls: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  A: { label: "Active",         cls: "bg-green-50 text-green-700 border-green-200" },
  P: { label: "Paused",         cls: "bg-slate-50 text-slate-600 border-slate-200" },
  D: { label: "Due",            cls: "bg-amber-50 text-amber-700 border-amber-200" },
  C: { label: "Cancelled",      cls: "bg-red-50 text-red-600 border-red-200" },
};

interface CurrentPlanProps {
  bizId: number | undefined;
  bizHash: string;
  countryCode: string | null | undefined;
}

export default function CurrentPlan({ bizId, bizHash, countryCode }: CurrentPlanProps) {
  const [plan, setPlan] = useState<CurrentSubscriptionDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const [cancelling, setCancelling] = useState(false);
  const [changingPlan, setChangingPlan] = useState(false);
  const [reload, setReload] = useState(0);
  const [cancellingChange, setCancellingChange] = useState(false);

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const res = await fetch(`/api/subscription/${encodeURIComponent(bizHash)}/current`);
        const result = await res.json();
        if (ignore) return;
        if (res.ok) setPlan(result.data);
        else setError(result.error || "Failed to load your plan");
      } catch {
        if (!ignore) setError("Failed to load your plan");
      }
    })();
    return () => { ignore = true; };
  }, [bizHash, reload]);

  const cancelPendingChange = async () => {
    if (!bizId || !plan) return;
    setCancellingChange(true);
    try {
      const res = await fetch("/api/subscription/cancel-change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bizId, subscId: plan.id }),
      });
      if (res.ok) setReload((n) => n + 1);
      else setError((await res.json().catch(() => ({}))).error || "Failed to cancel the plan change");
    } catch {
      setError("Failed to cancel the plan change");
    } finally {
      setCancellingChange(false);
    }
  };

  if (error) return <p className="text-sm text-gray-500">{error}</p>;
  if (!plan) return null;

  const status = STATUS[plan.status] ?? { label: plan.status, cls: "bg-gray-100 text-gray-600 border-gray-200" };
  const date = (value: string | null) =>
    value ? formatInRegion(value, countryCode, { day: "2-digit", month: "short", year: "numeric" }) : "—";

  const details = [
    { label: "Price", value: `₹${plan.price.toFixed(2)} · ${PayPeriodLabels[plan.payPeriod as PayPeriod] ?? plan.payPeriod}` },
    { label: "Payment", value: plan.renewalMode === "E" ? "Automatic (E-NACH)" : "Manual" },
    { label: "Started", value: date(plan.subsStartDate) },
    // Bills are only raised while the subscription is active and not cancelled
    { label: "Next bill", value: plan.status === "A" && !plan.cancelledAt ? date(plan.nextCollDate) : "—" },
  ];

  const planName = PLAN_NAMES[plan.planCode] ?? plan.planCode;
  const canCancel = !!bizId && !plan.cancelledAt && (plan.status === "A" || plan.status === "I");
  const isEnding = plan.status === "A" && !!plan.cancelledAt;
  const hasPendingChange = !!plan.pendingPriceCode && plan.status === "A" && !plan.cancelledAt;
  const canChange = !!bizId && plan.status === "A" && !plan.cancelledAt;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs text-gray-500">Latest subscription</p>
          <p className="text-lg font-bold text-gray-900">{planName}</p>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${status.cls}`}>
          {status.label}
        </span>
      </div>
      <dl className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
        {details.map((item) => (
          <div key={item.label}>
            <dt className="text-xs text-gray-500">{item.label}</dt>
            <dd className="text-sm font-semibold text-gray-900">{item.value}</dd>
          </div>
        ))}
      </dl>

      {isEnding && (
        <p className="mt-4 text-sm text-amber-700">
          Cancelled. Your plan stays active until {date(plan.subsEndDate)}, with no new bill after that.
        </p>
      )}

      {hasPendingChange && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-800">
          <span>
            {plan.pendingPlanName ?? plan.pendingPriceCode} starts on {date(plan.nextCollDate)}, when your current period ends.
          </span>
          <button
            type="button"
            disabled={cancellingChange}
            onClick={cancelPendingChange}
            className="font-semibold text-blue-700 hover:underline disabled:opacity-50 btn-border-remove"
          >
            {cancellingChange ? "Cancelling…" : "Cancel change"}
          </button>
        </div>
      )}

      {(canChange || canCancel) && (
        <div className="mt-4 flex flex-wrap justify-end gap-x-5 gap-y-1">
          {canChange && (
            <>
              <button
                type="button"
                onClick={() => setChangingPlan(true)}
                className="text-sm font-semibold text-blue-600 hover:underline btn-border-remove"
              >
                Change plan
              </button>
              <button
                type="button"
                onClick={() => router.push(`/starter-plan?bizId=${bizId}&subscId=${plan.id}`)}
                className="text-sm font-semibold text-blue-600 hover:underline btn-border-remove"
              >
                Replace bank mandate
              </button>
            </>
          )}
          {canCancel && (
            <button
              type="button"
              onClick={() => setCancelling(true)}
              className="text-sm font-semibold text-red-600 hover:underline btn-border-remove"
            >
              Cancel subscription
            </button>
          )}
        </div>
      )}

      {changingPlan && bizId && (
        <ChangePlanDialog
          bizId={bizId}
          subscId={plan.id}
          currentPriceCode={plan.priceCode}
          countryCode={countryCode}
          onClose={() => setChangingPlan(false)}
          onScheduled={() => { setChangingPlan(false); setReload((n) => n + 1); }}
        />
      )}

      {cancelling && bizId && (
        <CancelSubscriptionDialog
          bizId={bizId}
          subscId={plan.id}
          title={planName}
          isActive={plan.status === "A"}
          endDate={date(plan.nextCollDate)}
          onClose={() => setCancelling(false)}
          onCancelled={() => { setCancelling(false); setReload((n) => n + 1); }}
        />
      )}
    </div>
  );
}
