"use client";

import { useEffect, useState, useMemo } from "react";
import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { MySubscriptions } from "@/types/MySubscription";
import { PayPeriodLabels } from "@/enums/PayPeriod";
import { AccountTypeLabelsWithAcc } from "@/enums/AccountType";
import { formatInRegion } from "@/lib/utils/timeUtils";
import SubscriptionBills from "@/app/ui/components/subscription/SubscriptionBills";
import CurrentPlan from "@/app/ui/components/subscription/CurrentPlan";

// The API sends the mandate status as its description
const REGISTERED_STATUS = "Mandate successfully registered";
const ACTIVE_STATUS = "Mandate active";
const REPLACED_STATUS = "Mandate cancelled";

export default function MySubscriptionClient({
  bizId,
  bizHash,
  mySubscriptions,
  onSubscriptionUpdated,
}) {
  const isMobile = useMediaQuery(breakpoints.mobile);
  const [subscriptions, setMySubscriptions] = useState<MySubscriptions[]>([]);

  const filteredAndSortedSubscriptions = useMemo(() => {
    return [...subscriptions].sort(
      (a, b) => new Date(b.initTime ?? 0).getTime() - new Date(a.initTime ?? 0).getTime()
    );
  }, [subscriptions]);

  useEffect(() => {
    if (!mySubscriptions) return;
    setMySubscriptions(mySubscriptions);
  }, [mySubscriptions]);

  const handleStatusUpdate = (referenceCode: string, newStatus: string) => {
    setMySubscriptions((prev) =>
      prev.map((sub) =>
        sub.referenceCode === referenceCode ? { ...sub, status: newStatus } : sub
      )
    );
    onSubscriptionUpdated?.();
  };

  return (
    <main className="min-h-screen bg-gray-50 pt-20 md:pt-24 pb-16">
      <div className="container mx-auto">
        <div className="my-8 px-4">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            My Subscriptions
          </h1>
        </div>

        {bizHash && (
          <div className="px-4 mb-8">
            <CurrentPlan bizId={bizId} bizHash={bizHash} countryCode={subscriptions[0]?.countryCode} />
          </div>
        )}

        {filteredAndSortedSubscriptions.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 px-4">
            {filteredAndSortedSubscriptions.map((sub, i) => (
              <ReceiptCard
                key={sub.referenceCode || i}
                sub={sub}
                index={i}
                onStatusUpdate={handleStatusUpdate}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg">
            <p className="text-gray-500 text-lg">
              {subscriptions.length === 0
                ? "No subscriptions found"
                : "No subscriptions match the selected filters"}
            </p>
          </div>
        )}

        {bizId && (
          <section className="mt-10 px-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Bills</h2>
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <SubscriptionBills bizId={bizId} />
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function formatTime(iso: string | null | undefined, countryCode: string | null | undefined) {
  if (!iso) return "-";
  return formatInRegion(iso, countryCode, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function maskAccount(num) {
  return "•••• " + num.slice(-4);
}

function PaymentIcon({ type }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
      {type !== "NetBanking" && (
        <circle cx="7" cy="15" r="1.5" fill="currentColor" />
      )}
    </svg>
  );
}

/** Returns badge styles based on status string */
function StatusBadge({ status }: { status: string }) {
  const isRegistered = status === REGISTERED_STATUS || status === ACTIVE_STATUS;
  const isFailed = /fail|reject|cancel|expired/i.test(status ?? "");

  let bgColor = "bg-yellow-100";
  let textColor = "text-yellow-800";
  let dotColor = "bg-yellow-500";
  let label = status || "Pending";

  if (isRegistered) {
    bgColor = "bg-green-100";
    textColor = "text-green-800";
    dotColor = "bg-green-500";
  } else if (isFailed) {
    bgColor = "bg-red-100";
    textColor = "text-red-800";
    dotColor = "bg-red-500";
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${bgColor} ${textColor}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      {label}
    </span>
  );
}

function ReceiptCard({
  sub,
  index,
  onStatusUpdate,
}: {
  sub: MySubscriptions;
  index: number;
  onStatusUpdate: (referenceCode: string, newStatus: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [fetchingStatus, setFetchingStatus] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  const isRegistered = sub.status === REGISTERED_STATUS;
  // A replaced mandate: the bank may still hold it, but QTick no longer uses it
  const isReplaced = sub.status === REPLACED_STATUS;

  const getDurationInSeconds = (start, end) => {
    const startTime = new Date(start).getTime();
    const endTime = new Date(end).getTime();
    return Math.floor((endTime - startTime) / 1000);
  };

  const duration = getDurationInSeconds(sub.initTime, sub.submitTime);

  const handleFetchStatus = async () => {
    if (!sub.referenceCode) return;
    setFetchingStatus(true);
    setStatusError(null);

    try {
      const res = await fetch(`/api/e-nach/status/${sub.referenceCode}`);
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || "Failed to fetch status");
      }

      const newStatus: string = json.data?.status;
      if (newStatus) {
        onStatusUpdate(sub.referenceCode, newStatus);
      } else {
        setStatusError("No status returned from server.");
      }
    } catch (err: any) {
      setStatusError(err.message || "Something went wrong.");
    } finally {
      setFetchingStatus(false);
    }
  };

  return (
    <div
      className="receipt-wrap"
      style={{ animationDelay: `${index * 0.12}s` }}
    >
      {/* Perforated top edge */}
      <div className="perf-edge top-edge">
        {Array.from({ length: 28 }).map((_, i) => (
          <div key={i} className="perf-hole" />
        ))}
      </div>

      <div className="receipt">
        {/* Header */}
        <div className="flex flex-row justify-between items-start gap-8">
          <div className="receipt-header">
            <div className="brand-row">
              <div className="brand-logo">
                <span className="logo-icon">◈</span>
                <span className="logo-name">{sub.planName}</span>
              </div>
            </div>
            <div className="receipt-title">Payment Reference</div>
            <div className="ref-code">{sub.referenceCode || "-"}</div>
          </div>

          {/* Status badge + fetch button */}
          <div className="flex flex-col items-end gap-2">
            <StatusBadge status={sub.status} />
            {!isRegistered && !isReplaced && sub.referenceCode && (
              <div className="flex flex-col items-end gap-1">
                <button
                  onClick={handleFetchStatus}
                  disabled={fetchingStatus}
                  className={`
                    inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border transition-all
                    ${
                      fetchingStatus
                        ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                        : "bg-white text-blue-600 border-blue-300 hover:bg-blue-50 hover:border-blue-500 cursor-pointer"
                    }
                  `}
                >
                  {fetchingStatus ? (
                    <>
                      <svg
                        className="animate-spin"
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                      </svg>
                      Fetching…
                    </>
                  ) : (
                    <>
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21.5 2v6h-6" />
                        <path d="M21.34 15.57a10 10 0 1 1-.57-8.38" />
                      </svg>
                      Refresh Status
                    </>
                  )}
                </button>
                {statusError && (
                  <p className="text-xs text-red-500 text-right max-w-[180px]">
                    {statusError}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Divider */}
        <div className="dashed-divider" />

        {/* Core Info */}
        <div className="info-grid">
          <div className="info-row">
            <span className="info-key">Customer</span>
            <span className="info-val">{sub.name || "-"}</span>
          </div>
          {sub.email && (
            <div className="info-row">
              <span className="info-key">Email</span>
              <span className="info-val">{sub.email}</span>
            </div>
          )}
          <div className="info-row">
            <span className="info-key">Description</span>
            <span className="info-val">{sub.description}</span>
          </div>
          <div className="info-row">
            <span className="info-key">Plan</span>
            <span className="info-val">
              {PayPeriodLabels[sub.payPeriod] || sub.payPeriod} · {sub.planName}
            </span>
          </div>
          <div className="info-row">
            <span className="info-key">Amount</span>
            <span className="info-val">{sub.price.toFixed(2)}</span>
          </div>
          <div className="info-row">
            <span className="info-key">Payment Mode</span>
            <span className="info-val pay-mode">
              <PaymentIcon type={sub.paymentType} />
              {sub.paymentType}
            </span>
          </div>
          <div className="info-row">
            <span className="info-key">Account</span>
            <span className="info-val">
              {maskAccount(sub.accountNumber)}{" "}
              {AccountTypeLabelsWithAcc[sub.accountType] || sub.accountType}
            </span>
          </div>
          {sub.bankCode && (
            <div className="info-row">
              <span className="info-key">Bank Code</span>
              <span className="info-val mono">{sub.bankCode}</span>
            </div>
          )}
        </div>

        {/* Expandable details */}
        <button className="expand-btn" onClick={() => setExpanded(!expanded)}>
          {expanded ? "Hide Details ↑" : "View Full Details ↓"}
        </button>

        {expanded && (
          <div className="expanded-section">
            <div className="dashed-divider" />
            <div className="info-grid">
              {sub.pan && (
                <div className="info-row">
                  <span className="info-key">PAN</span>
                  <span className="info-val mono">{sub.pan}</span>
                </div>
              )}
              {sub.phone && (
                <div className="info-row">
                  <span className="info-key">Phone</span>
                  <span className="info-val">{sub.phone}</span>
                </div>
              )}
              {sub.landline && (
                <div className="info-row">
                  <span className="info-key">Landline</span>
                  <span className="info-val">{sub.landline}</span>
                </div>
              )}
              <div className="info-row">
                <span className="info-key">Init Time</span>
                <span className="info-val">{formatTime(sub.initTime, sub.countryCode)}</span>
              </div>
              {sub.submitTime && (
                <div className="info-row">
                  <span className="info-key">Submit Time</span>
                  <span className="info-val">{formatTime(sub.submitTime, sub.countryCode)}</span>
                </div>
              )}
              {sub.responseTime && (
                <div className="info-row">
                  <span className="info-key">Response Time</span>
                  <span className="info-val">
                    {formatTime(sub.responseTime, sub.countryCode)}
                  </span>
                </div>
              )}
              {duration > 0 && (
                <div className="info-row">
                  <span className="info-key">Processing</span>
                  <span className="info-val">{duration.toFixed(0)}s</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="dashed-divider" style={{ marginTop: 16 }} />

        {/* Footer */}
        <div className="receipt-footer">
          <div className="footer-date">
            {formatTime(sub.initTime, sub.countryCode)}
          </div>
        </div>
      </div>

      {/* Perforated bottom edge */}
      <div className="perf-edge bottom-edge">
        {Array.from({ length: 28 }).map((_, i) => (
          <div key={i} className="perf-hole" />
        ))}
      </div>
    </div>
  );
}
