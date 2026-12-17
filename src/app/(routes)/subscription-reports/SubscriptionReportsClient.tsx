"use client";

import { useState, useEffect, useCallback } from "react";
import {
  TrendingUp, Users, AlertCircle, CheckCircle,
  IndianRupee, RefreshCw, ChevronLeft, ChevronRight,
  BarChart3, Clock, XCircle, Filter,
} from "lucide-react";
import {
  AdminDashboardDto,
  AdminSubscriptionDto,
  AdminSubscriptionPageDto,
  RevenueReportDto,
} from "@/types/adminSubscription";
import { Dialog, DialogContent } from "@mui/material";
import { formatInRegion } from "@/lib/utils/timeUtils";
import SubscriptionBills from "@/app/ui/components/subscription/SubscriptionBills";
import CancelSubscriptionDialog from "@/app/ui/components/subscription/CancelSubscriptionDialog";

// ── helpers ──────────────────────────────────────────────────────────────────

function formatRupees(v: number) {
  if (v >= 100000) return `₹${(v / 100000).toFixed(2)}L`;
  if (v >= 1000)   return `₹${(v / 1000).toFixed(1)}K`;
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(v);
}

function formatDate(iso: string | null | undefined, countryCode: string | null | undefined) {
  if (!iso) return "—";
  return formatInRegion(iso, countryCode, { day: "2-digit", month: "short", year: "numeric" });
}

// Local calendar date; toISOString() would give the UTC date
function toDateInput(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function todayISO() { return toDateInput(new Date()); }
function monthsAgoISO(n: number) {
  const d = new Date(); d.setMonth(d.getMonth() - n); return toDateInput(d);
}

// ── status badge ─────────────────────────────────────────────────────────────

const SUBS_STATUS_CONFIG: Record<string, { label: string; cls: string }> = {
  A: { label: "Active",    cls: "bg-green-50  text-green-700  border-green-200"  },
  P: { label: "Paused",    cls: "bg-slate-50  text-slate-600  border-slate-200"  },
  D: { label: "Due",       cls: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  I: { label: "Init",      cls: "bg-blue-50   text-blue-600   border-blue-200"   },
  C: { label: "Cancelled", cls: "bg-red-50    text-red-600    border-red-200"    },
};

const COLL_STATUS_CONFIG: Record<string, { label: string; cls: string }> = {
  S:         { label: "Success",   cls: "bg-green-50  text-green-700  border-green-200"  },
  F:         { label: "Failed",    cls: "bg-red-50    text-red-600    border-red-200"    },
  R:         { label: "Returned",  cls: "bg-amber-50  text-amber-700  border-amber-200"  },
  PC:        { label: "Pending Collection", cls: "bg-slate-50 text-slate-600 border-slate-200" },
  C:         { label: "Collection", cls: "bg-slate-50 text-slate-600  border-slate-200"  },
  P:         { label: "Pending",   cls: "bg-slate-50  text-slate-600  border-slate-200"  },
  I:         { label: "Initiated", cls: "bg-blue-50   text-blue-600   border-blue-200"   },
  SF:        { label: "Sub Failed",cls: "bg-red-50    text-red-600    border-red-200"    },
};

function SubsStatusBadge({ code }: { code: string }) {
  const cfg = SUBS_STATUS_CONFIG[code] ?? { label: code, cls: "bg-gray-100 text-gray-600 border-gray-200" };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

function CollStatusBadge({ code }: { code: string }) {
  const cfg = COLL_STATUS_CONFIG[code] ?? { label: code, cls: "bg-gray-100 text-gray-600 border-gray-200" };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

// ── stat card ─────────────────────────────────────────────────────────────────

function StatCard({ label, value, sub, icon, accentCls = "bg-blue-50 text-blue-600" }: {
  label: string; value: string | number; sub?: string;
  icon: React.ReactNode; accentCls?: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 flex items-start gap-4 shadow-sm">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${accentCls}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-medium text-gray-500 mb-0.5">{label}</p>
        <p className="text-xl font-bold text-gray-900">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

// ── bar chart (pure CSS) ──────────────────────────────────────────────────────

function RevenueBarChart({ data }: { data: RevenueReportDto["data"] }) {
  const max = Math.max(...data.flatMap((d) => [d.billed, d.collected]));

  return (
    <div className="overflow-x-auto">
      <div className="flex items-end gap-3 min-w-0" style={{ minWidth: data.length * 80 }}>
        {data.map((item) => (
          <div key={item.period} className="flex flex-col items-center gap-1 flex-1 min-w-[60px]">
            <div className="flex items-end gap-1 w-full justify-center" style={{ height: 140 }}>
              <div
                className="w-5 rounded-t-md bg-blue-500 transition-all duration-500"
                style={{ height: `${Math.round((item.billed / max) * 140)}px` }}
                title={`Billed: ${formatRupees(item.billed)}`}
              />
              <div
                className="w-5 rounded-t-md bg-emerald-500 transition-all duration-500"
                style={{ height: `${Math.round((item.collected / max) * 140)}px` }}
                title={`Collected: ${formatRupees(item.collected)}`}
              />
              {item.failed > 0 && (
                <div
                  className="w-5 rounded-t-md bg-red-400 transition-all duration-500"
                  style={{ height: `${Math.round((item.failed / max) * 140)}px` }}
                  title={`Failed: ${formatRupees(item.failed)}`}
                />
              )}
            </div>
            <p className="text-[10px] text-gray-400 text-center leading-tight">{item.period}</p>
            <p className="text-[11px] font-semibold text-gray-700">{formatRupees(item.collected)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── plan bar ──────────────────────────────────────────────────────────────────

const PLAN_LABELS: Record<string, string> = {
  FQ: "Free",
  BQ: "Starter",
  PQ: "Prime",
  EQ: "Elite",
  UQ: "Ultimate",
  BPF: "Biz Profile Free",
  EHP: "Enq Hub Plus",
};

const PLAN_COLORS: Record<string, string> = {
  FQ: "bg-slate-400",
  BQ: "bg-sky-500",
  PQ: "bg-violet-500",
  EQ: "bg-amber-500",
  UQ: "bg-rose-500",
  BPF: "bg-teal-500",
  EHP: "bg-emerald-500",
};

const PLAN_BADGE_COLORS: Record<string, string> = {
  FQ: "bg-slate-50 text-slate-700 border-slate-200",
  BQ: "bg-sky-50 text-sky-700 border-sky-200",
  PQ: "bg-violet-50 text-violet-700 border-violet-200",
  EQ: "bg-amber-50 text-amber-700 border-amber-200",
  UQ: "bg-rose-50 text-rose-700 border-rose-200",
  BPF: "bg-teal-50 text-teal-700 border-teal-200",
  EHP: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

function PlanBreakdown({ data, total }: { data: AdminDashboardDto["planBreakdown"]; total: number }) {
  return (
    <div className="space-y-3">
      {data.map((p) => (
        <div key={p.planCode}>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-medium text-gray-700">{PLAN_LABELS[p.planCode] ?? p.planCode}</span>
            <span className="text-gray-500">{p.count} · {formatRupees(p.mrr)}</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${PLAN_COLORS[p.planCode] ?? "bg-gray-400"}`}
              style={{ width: `${Math.round((p.count / total) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// ── subscription row ──────────────────────────────────────────────────────────

const PAY_PERIOD_SUFFIX: Record<string, string> = { M: "mo", Q: "qtr", H: "6 mo", Y: "yr" };

function SubscriptionRow({ sub, onViewBills, onCancel }: {
  sub: AdminSubscriptionDto;
  onViewBills: (sub: AdminSubscriptionDto) => void;
  onCancel: (sub: AdminSubscriptionDto) => void;
}) {
  const canCancel = !sub.cancelledAt && (sub.status === "A" || sub.status === "I");
  const isEnding = sub.status === "A" && !!sub.cancelledAt;

  return (
    <tr className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
      <td className="px-4 py-3.5">
        <p className="font-semibold text-gray-900 text-sm truncate max-w-[180px]" title={sub.bizName}>
          {sub.bizName}
        </p>
        <p className="text-xs text-gray-400">{sub.slugName}</p>
      </td>
      <td className="px-4 py-4">
        <span
          className={`inline-flex items-center gap-1.5 border px-2.5 py-1 rounded-full text-xs font-semibold ${
            PLAN_BADGE_COLORS[sub.planCode] ??
            "bg-gray-50 text-gray-700 border-gray-200"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              PLAN_COLORS[sub.planCode] ?? "bg-gray-400"
            }`}
          />

          {PLAN_LABELS[sub.planCode] ?? sub.planCode}
        </span>
      </td>
      <td className="px-4 py-3.5 text-sm font-semibold text-gray-900">
        {formatRupees(sub.price)}<span className="text-xs font-normal text-gray-400">/{PAY_PERIOD_SUFFIX[sub.payPeriod] ?? sub.payPeriod}</span>
      </td>
      <td className="px-4 py-3.5">
        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
          {sub.renewalMode === "E" ? "E-NACH" : "Manual"}
        </span>
      </td>
      <td className="px-4 py-3.5">
        <SubsStatusBadge code={sub.status} />
        {isEnding && (
          <p className="mt-1 text-xs text-amber-700 whitespace-nowrap">
            Ends {formatDate(sub.nextCollDate, sub.countryCode)}
          </p>
        )}
      </td>
      <td className="px-4 py-3.5 text-sm text-gray-600">{formatDate(sub.nextCollDate, sub.countryCode)}</td>
      <td className="px-4 py-3.5"><CollStatusBadge code={sub.lastCollStatus} /></td>
      <td className="px-4 py-3.5 text-center">
        {sub.retryCount > 0 ? (
          <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${sub.retryCount >= 3 ? "bg-red-50 text-red-600" : "bg-yellow-50 text-yellow-700"}`}>
            {sub.retryCount}
          </span>
        ) : <span className="text-gray-300 text-xs">—</span>}
      </td>
      <td className="px-4 py-3.5">
        <button
          type="button"
          onClick={() => onViewBills(sub)}
          className="text-xs font-semibold text-blue-600 hover:underline whitespace-nowrap"
        >
          View bills
        </button>
        {canCancel && (
          <button
            type="button"
            onClick={() => onCancel(sub)}
            className="block mt-1 text-xs font-semibold text-red-600 hover:underline whitespace-nowrap"
          >
            Cancel
          </button>
        )}
      </td>
    </tr>
  );
}

// ── main client ───────────────────────────────────────────────────────────────

type Tab = "dashboard" | "subscriptions" | "revenue";

interface Props {
  dashboard: AdminDashboardDto;
  subscriptions: AdminSubscriptionPageDto;
  revenue: RevenueReportDto;
  loading: boolean;
  onFilterChange: (
    page?: number, status?: string, planCode?: string,
    renewalMode?: string, from?: string, to?: string, groupBy?: string
  ) => void;
}

export default function CollectionReportsClient({
  dashboard, subscriptions, revenue, loading, onFilterChange,
}: Props) {
  const [tab,         setTab]         = useState<Tab>("dashboard");
  const [statusFilter,  setStatus]    = useState("");
  const [planFilter,    setPlan]      = useState("");
  const [modeFilter,    setMode]      = useState("");
  const [page,          setPage]      = useState(0);
  const [from,          setFrom]      = useState(monthsAgoISO(3));
  const [to,            setTo]        = useState(todayISO());
  const [groupBy,       setGroupBy]   = useState("MONTHLY");
  const [billsFor,      setBillsFor]  = useState<AdminSubscriptionDto | null>(null);
  const [cancelFor,     setCancelFor] = useState<AdminSubscriptionDto | null>(null);

  const applySubsFilters = useCallback(() => {
    setPage(0);
    onFilterChange(0, statusFilter, planFilter, modeFilter, from, to, groupBy);
  }, [statusFilter, planFilter, modeFilter, from, to, groupBy, onFilterChange]);

  const applyRevenueFilters = useCallback(() => {
    onFilterChange(page, statusFilter, planFilter, modeFilter, from, to, groupBy);
  }, [from, to, groupBy, page, statusFilter, planFilter, modeFilter, onFilterChange]);

  const goPage = (p: number) => {
    setPage(p);
    onFilterChange(p, statusFilter, planFilter, modeFilter, from, to, groupBy);
  };

  const selectCls = "text-sm border border-gray-200 rounded-xl px-3 py-2 bg-white text-gray-700 outline-none focus:border-blue-400";

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center py-10 px-4 font-sans mt-20">
      {/* header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-[#1a2e5a]">Subscription Reports</h1>
        <p className="text-sm text-gray-500 mt-1">Dashboard · Subscriptions · Revenue</p>
      </div>

      <div className="w-full max-w-6xl space-y-6">

        {/* tabs */}
        <div className="flex gap-1 bg-gray-200 p-1 rounded-xl w-fit">
          {(["dashboard", "subscriptions", "revenue"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-2 text-sm font-semibold rounded-lg transition-all capitalize ${
                tab === t ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* ── DASHBOARD TAB ──────────────────────────────────────── */}
        {tab === "dashboard" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Total Subscriptions"  value={dashboard.totalSubscriptions}
                sub={`${dashboard.activeSubscriptions} active`}
                icon={<Users className="w-5 h-5" />} accentCls="bg-blue-50 text-blue-600" />
              <StatCard label="Monthly Revenue"  value={formatRupees(dashboard.mrr)}
                sub="Active subs MRR"
                icon={<IndianRupee className="w-5 h-5" />} accentCls="bg-emerald-50 text-emerald-600" />
              <StatCard label="Collection Rate"  value={`${dashboard.collectionSuccessRate}%`}
                sub="Auto debit"
                icon={<TrendingUp className="w-5 h-5" />}
                accentCls={dashboard.collectionSuccessRate >= 90 ? "bg-emerald-50 text-emerald-600" : "bg-yellow-50 text-yellow-600"} />
              <StatCard label="Pending Amount"   value={formatRupees(dashboard.pendingCollectionAmount)}
                sub={`${dashboard.pendingCollections} unpaid bills`}
                icon={<AlertCircle className="w-5 h-5" />} accentCls="bg-red-50 text-red-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* plan breakdown */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Plan breakdown</p>
                <div className="flex gap-4 mb-5 flex-wrap">
                  <div><p className="text-2xl font-bold text-gray-900">{dashboard.activeSubscriptions}</p><p className="text-xs text-gray-400">Active</p></div>
                  <div className="w-px bg-gray-100" />
                  <div><p className="text-2xl font-bold text-yellow-600">{dashboard.dueSubscriptions}</p><p className="text-xs text-gray-400">Due</p></div>
                  <div className="w-px bg-gray-100" />
                  <div><p className="text-2xl font-bold text-red-500">{dashboard.cancelledSubscriptions}</p><p className="text-xs text-gray-400">Cancelled</p></div>
                </div>
                <PlanBreakdown data={dashboard.planBreakdown} total={dashboard.totalSubscriptions} />
              </div>

              {/* renewal mode */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Renewal mode</p>
                <div className="space-y-4">
                  {dashboard.renewalModeBreakdown.map((r) => (
                    <div key={r.mode} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-gray-800">{r.mode === "E" ? "E-NACH" : "Manual"}</p>
                        <p className="text-xs text-gray-400">{r.mode === "E" ? "Auto debit" : "Paid manually"}</p>
                      </div>
                      <p className="text-xl font-bold text-gray-900">{r.count}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-500">Unpaid bills</p>
                  <p className="text-lg font-bold text-red-500 mt-0.5">{formatRupees(dashboard.pendingCollectionAmount)}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── SUBSCRIPTIONS TAB ──────────────────────────────────── */}
        {tab === "subscriptions" && (
          <div className="space-y-4">
            {/* filters */}
            <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex flex-wrap gap-3 items-end">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">Status</label>
                <select className={selectCls} value={statusFilter} onChange={(e) => setStatus(e.target.value)}>
                  <option value="">All</option>
                  <option value="ACTIVE">Active</option>
                  <option value="PAUSED">Paused</option>
                  <option value="DUE">Due</option>
                  <option value="INIT">Init</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">Plan</label>
                <select className={selectCls} value={planFilter} onChange={(e) => setPlan(e.target.value)}>
                  <option value="">All</option>
                  <option value="FREE">Free</option>
                  <option value="STARTER">Starter</option>
                  <option value="PRIME">Prime</option>
                  <option value="ELITE">Elite</option>
                  <option value="ULTIMATE">Ultimate</option>
                  <option value="BIZ_PROFILE_FREE">Biz Profile Free</option>
                  <option value="ENQ_HUB_PLUS">Enquiry Hub Plus</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">Renewal mode</label>
                <select className={selectCls} value={modeFilter} onChange={(e) => setMode(e.target.value)}>
                  <option value="">All</option>
                  <option value="E_NACH">E-NACH</option>
                  <option value="MANUAL">Manual</option>
                </select>
              </div>
              <button
                onClick={applySubsFilters}
                className="flex items-center gap-2 px-4 py-2 bg-[#1a2e5a] text-white text-sm font-semibold rounded-xl hover:bg-[#122144] transition-colors"
              >
                <Filter className="w-4 h-4" /> Apply
              </button>
              {loading && <RefreshCw className="w-4 h-4 text-gray-400 animate-spin" />}
            </div>

            {/* table */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      {["Business", "Plan", "Price", "Mode", "Status", "Next bill", "Last status", "Retries", "Bills"].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {subscriptions?.content.map((sub) => (
                      <SubscriptionRow key={sub.subscId} sub={sub} onViewBills={setBillsFor} onCancel={setCancelFor} />
                    ))}
                    {subscriptions?.content.length === 0 && (
                      <tr><td colSpan={9} className="text-center py-12 text-gray-400 text-sm">No subscriptions found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* pagination */}
              {subscriptions && subscriptions.totalPages > 1 && (
                <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
                  <p className="text-xs text-gray-500">
                    {subscriptions.totalElements} total · Page {page + 1} of {subscriptions.totalPages}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => goPage(page - 1)} disabled={page === 0}
                      className="p-1.5 rounded-lg border border-gray-200 hover:bg-white disabled:opacity-40 transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4 text-gray-600" />
                    </button>
                    <button
                      onClick={() => goPage(page + 1)} disabled={page >= subscriptions.totalPages - 1}
                      className="p-1.5 rounded-lg border border-gray-200 hover:bg-white disabled:opacity-40 transition-colors"
                    >
                      <ChevronRight className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── REVENUE TAB ────────────────────────────────────────── */}
        {tab === "revenue" && (
          <div className="space-y-6">
            {/* filters */}
            <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex flex-wrap gap-3 items-end">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">From</label>
                <input type="date" className={selectCls} value={from} onChange={(e) => setFrom(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">To</label>
                <input type="date" className={selectCls} value={to} onChange={(e) => setTo(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">Group by</label>
                <select className={selectCls} value={groupBy} onChange={(e) => setGroupBy(e.target.value)}>
                  <option value="DAILY">Daily</option>
                  <option value="WEEKLY">Weekly</option>
                  <option value="MONTHLY">Monthly</option>
                </select>
              </div>
              <button
                onClick={applyRevenueFilters}
                className="flex items-center gap-2 px-4 py-2 bg-[#1a2e5a] text-white text-sm font-semibold rounded-xl hover:bg-[#122144] transition-colors"
              >
                <BarChart3 className="w-4 h-4" /> Apply
              </button>
              {loading && <RefreshCw className="w-4 h-4 text-gray-400 animate-spin" />}
            </div>

            {/* summary cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Total Revenue"    value={formatRupees(revenue.totalRevenue)}
                icon={<IndianRupee className="w-5 h-5" />} accentCls="bg-emerald-50 text-emerald-600" />
              <StatCard label="Total Bills"      value={revenue.totalBills}
                icon={<BarChart3 className="w-5 h-5" />}  accentCls="bg-blue-50 text-blue-600" />
              <StatCard label="Successful"       value={revenue.successfulCollections}
                icon={<CheckCircle className="w-5 h-5" />} accentCls="bg-green-50 text-green-600" />
              <StatCard label="Failed"           value={revenue.failedCollections}
                sub="Unpaid after a failed debit"
                icon={<XCircle className="w-5 h-5" />}    accentCls="bg-red-50 text-red-500" />
            </div>

            {/* chart */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Revenue by period</p>
                <div className="flex gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-blue-500 inline-block" />Billed</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-500 inline-block" />Collected</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-red-400 inline-block" />Failed</span>
                </div>
              </div>
              {revenue.data.length > 0
                ? <RevenueBarChart data={revenue.data} />
                : <p className="text-center text-gray-400 text-sm py-12">No data for selected range</p>
              }
            </div>

            {/* detail table */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      {["Period", "Bills", "Billed", "Collected", "Failed", "Success rate"].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {revenue.data.map((row) => {
                      const rate = row.billed > 0 ? Math.round((row.collected / row.billed) * 100) : 0;
                      return (
                        <tr key={row.period} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3.5 font-semibold text-gray-800">{row.period}</td>
                          <td className="px-4 py-3.5 text-gray-600">{row.billCount}</td>
                          <td className="px-4 py-3.5 font-semibold text-gray-900">{formatRupees(row.billed)}</td>
                          <td className="px-4 py-3.5 font-semibold text-emerald-700">{formatRupees(row.collected)}</td>
                          <td className="px-4 py-3.5 font-semibold text-red-500">{row.failed > 0 ? formatRupees(row.failed) : "—"}</td>
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${rate >= 90 ? "bg-emerald-500" : rate >= 70 ? "bg-yellow-400" : "bg-red-400"}`}
                                  style={{ width: `${rate}%` }} />
                              </div>
                              <span className={`text-xs font-bold ${rate >= 90 ? "text-emerald-600" : rate >= 70 ? "text-yellow-600" : "text-red-500"}`}>
                                {rate}%
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {revenue.data.length === 0 && (
                      <tr><td colSpan={6} className="text-center py-12 text-gray-400 text-sm">No data</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {cancelFor && (
        <CancelSubscriptionDialog
          bizId={cancelFor.bizId}
          subscId={cancelFor.subscId}
          title={`${cancelFor.bizName || `Business #${cancelFor.bizId}`} · ${PLAN_LABELS[cancelFor.planCode] ?? cancelFor.planCode}`}
          isActive={cancelFor.status === "A"}
          endDate={formatDate(cancelFor.nextCollDate, cancelFor.countryCode)}
          onClose={() => setCancelFor(null)}
          onCancelled={() => { setCancelFor(null); goPage(page); }}
        />
      )}

      {/* A business's bills, across all its subscriptions */}
      <Dialog open={billsFor != null} onClose={() => setBillsFor(null)} maxWidth="lg" fullWidth>
        {billsFor && (
          <DialogContent sx={{ p: 0 }}>
            <div className="px-6 py-4 border-b border-gray-100 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {billsFor.bizName || `Business #${billsFor.bizId}`}
                </h2>
                <p className="text-sm text-gray-500">Subscription bills</p>
              </div>
              <button
                type="button"
                onClick={() => setBillsFor(null)}
                className="text-sm font-semibold text-gray-500 hover:text-gray-800"
              >
                Close
              </button>
            </div>
            <div className="p-6">
              <SubscriptionBills bizId={billsFor.bizId} isAdmin />
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
