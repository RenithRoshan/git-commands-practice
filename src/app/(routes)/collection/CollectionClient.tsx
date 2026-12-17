"use client";

import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { Dialog, DialogContent } from "@mui/material";
import { CustomButton } from "@/app/ui/components/alert/CustomButton";
import {
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  Layers,
  IndianRupee,
  CalendarDays,
  Users,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { CollectionBatchDto, CollectionTxnDto, PendingMandateDto } from "@/types/collection";
import { CollectionBatchStatus, CollectionTxnStatus, MANDATE_REGISTERED } from "@/enums/CollectionStatus";
import { formatInRegion } from "@/lib/utils/timeUtils";
import { PayPeriodLabels, PayPeriod } from "@/enums/PayPeriod";
import ManualFollowUp from "./ManualFollowUp";

interface CollectionClientProps {
  initialPendingMandates: PendingMandateDto[];
  initialBatches: CollectionBatchDto[];
  onRefresh: () => void;
}

type Tab = "pending" | "batches" | "manual";

const TAB_LABELS: Record<Tab, string> = {
  pending: "Pending Mandates",
  batches: "Collection Batches",
  manual: "Manual Follow-up",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatRupees(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDateTime(iso: string | null | undefined, countryCode: string | null | undefined) {
  if (!iso) return "—";
  return formatInRegion(iso, countryCode, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// The pending API sends the pay period by name, e.g. HALF_YEARLY
function payPeriodLabel(name: string) {
  return PayPeriodLabels[PayPeriod[name as keyof typeof PayPeriod]] ?? name;
}

function isCollectable(m: PendingMandateDto) {
  return m.status === MANDATE_REGISTERED;
}

// The API leaves bizName empty when it finds no active business record
function businessLabel({ bizId, bizName }: { bizId: number; bizName?: string }) {
  return bizName || `Business #${bizId}`;
}

// A batch can hold several businesses. Its own times use their country only when they all share
// one; otherwise they show in the viewer's timezone.
function batchCountryCode(batch: CollectionBatchDto) {
  const countryCodes = new Set((batch.txns ?? []).map((t) => t.countryCode));
  return countryCodes.size === 1 ? [...countryCodes][0] : null;
}

// Settlement date is a calendar date, so build it from its parts to avoid any
// timezone shift.
function formatDate(iso: string | null | undefined) {
  if (!iso) return "—";
  // The API sends yyyyMMdd
  const date = parseISO(iso.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3").slice(0, 10));
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// Today in the viewer's timezone. toISOString() would give the UTC date, which
// is still yesterday in India until 05:30.
function todayISO() {
  return toISO(new Date());
}

function parseISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];
const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

// ─── Status Badge ─────────────────────────────────────────────────────────────

const STATUS_META: Record<string, { label: string; className: string; icon: React.ReactNode }> = {
  [CollectionBatchStatus.PENDING]:    { label: "Pending",    className: "bg-yellow-50 text-yellow-700 border-yellow-200",  icon: <Clock className="w-3 h-3" /> },
  [CollectionBatchStatus.SUBMITTED]:  { label: "Submitted",  className: "bg-blue-50 text-blue-700 border-blue-200",        icon: <RefreshCw className="w-3 h-3" /> },
  [CollectionBatchStatus.PROCESSING]: { label: "Processing", className: "bg-indigo-50 text-indigo-700 border-indigo-200",  icon: <RefreshCw className="w-3 h-3" /> },
  [CollectionBatchStatus.COMPLETED]:  { label: "Completed",  className: "bg-green-50 text-green-700 border-green-200",     icon: <CheckCircle className="w-3 h-3" /> },
  [CollectionBatchStatus.FAILED]:     { label: "Failed",     className: "bg-red-50 text-red-600 border-red-200",           icon: <XCircle className="w-3 h-3" /> },
  [CollectionBatchStatus.UNKNOWN]:    { label: "Unknown",    className: "bg-gray-100 text-gray-600 border-gray-200",      icon: <AlertCircle className="w-3 h-3" /> },
  [CollectionTxnStatus.PENDING_COLLECTION]: { label: "Pending Collection", className: "bg-slate-50 text-slate-600 border-slate-200", icon: <Clock className="w-3 h-3" /> },
  [CollectionTxnStatus.COLLECTION]:   { label: "Collection", className: "bg-slate-50 text-slate-600 border-slate-200",    icon: <Clock className="w-3 h-3" /> },
  [CollectionTxnStatus.SUBMIT_FAILED]: { label: "Submit Failed", className: "bg-red-50 text-red-600 border-red-200",      icon: <XCircle className="w-3 h-3" /> },
  [CollectionTxnStatus.INITIATED]:    { label: "Initiated",  className: "bg-blue-50 text-blue-600 border-blue-200",        icon: <Clock className="w-3 h-3" /> },
  [CollectionTxnStatus.SUCCESS]:      { label: "Success",    className: "bg-green-50 text-green-700 border-green-200",     icon: <CheckCircle className="w-3 h-3" /> },
  [CollectionTxnStatus.FAILED]:       { label: "Failed",     className: "bg-red-50 text-red-600 border-red-200",           icon: <XCircle className="w-3 h-3" /> },
  [CollectionTxnStatus.RETURNED]:     { label: "Returned",   className: "bg-amber-50 text-amber-700 border-amber-200",     icon: <AlertCircle className="w-3 h-3" /> },
  [CollectionTxnStatus.PENDING]:      { label: "Pending",    className: "bg-slate-50 text-slate-600 border-slate-200",     icon: <Clock className="w-3 h-3" /> },
};

function StatusBadge({ code }: { code: string }) {
  const meta = STATUS_META[code] ?? { label: code, className: "bg-gray-100 text-gray-600 border-gray-200", icon: null };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${meta.className}`}>
      {meta.icon}
      {meta.label}
    </span>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({ label, value, sub, icon }: {
  label: string; value: string | number; sub?: string; icon: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 flex items-start gap-4">
      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 text-primary">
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

// ─── FormGroup ────────────────────────────────────────────────────────────────

function FormGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[13px] font-medium text-gray-600">{label}</label>
      {children}
    </div>
  );
}

// ─── Calendar Picker ──────────────────────────────────────────────────────────

function CalendarPicker({
  value,
  onChange,
  minDate,
}: {
  value: string;
  onChange: (iso: string) => void;
  minDate?: string;
}) {
  const selected = value ? parseISO(value) : null;
  const min = minDate ? parseISO(minDate) : null;

  const [viewYear, setViewYear]   = useState(() => selected?.getFullYear() ?? new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => selected?.getMonth()    ?? new Date().getMonth());

  const firstDay    = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  };

  const isDisabled = (day: number) => {
    if (!min) return false;
    const d = new Date(viewYear, viewMonth, day);
    // Compare date-only (strip time)
    return d < new Date(min.getFullYear(), min.getMonth(), min.getDate());
  };

  const isSelected = (day: number) =>
    !!selected &&
    selected.getFullYear() === viewYear &&
    selected.getMonth()    === viewMonth &&
    selected.getDate()     === day;

  const isToday = (day: number) => {
    const t = new Date();
    return t.getFullYear() === viewYear && t.getMonth() === viewMonth && t.getDate() === day;
  };

  // Build calendar grid cells (null = empty leading cell)
  const cells: (number | null)[] = Array.from(
    { length: firstDay + daysInMonth },
    (_, i) => (i < firstDay ? null : i - firstDay + 1)
  );
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 w-full select-none">
      {/* Month / Year navigation */}
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={prevMonth}
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors btn-border-remove"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1">
          <select
            value={viewMonth}
            onChange={(e) => setViewMonth(Number(e.target.value))}
            className="text-sm font-bold text-gray-900 bg-transparent border-none outline-none cursor-pointer"
          >
            {MONTHS.map((m, i) => (
              <option key={m} value={i}>{m}</option>
            ))}
          </select>
          <select
            value={viewYear}
            onChange={(e) => setViewYear(Number(e.target.value))}
            className="text-sm font-bold text-gray-900 bg-transparent border-none outline-none cursor-pointer"
          >
            {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() + i).map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={nextMonth}
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors btn-border-remove"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Day-of-week headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAYS.map((d) => (
          <div key={d} className="text-center text-[11px] font-semibold text-gray-400 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Date cells */}
      <div className="grid grid-cols-7 gap-y-0.5">
        {cells.map((day, idx) => {
          if (!day) return <div key={`e-${idx}`} />;

          const disabled  = isDisabled(day);
          const selected_ = isSelected(day);
          const today     = isToday(day);

          return (
            <button
              key={day}
              type="button"
              disabled={disabled}
              onClick={() => onChange(toISO(new Date(viewYear, viewMonth, day)))}
              className={`
                h-8 w-full rounded-lg text-xs font-medium transition-colors btn-border-remove
                ${disabled
                  ? "text-gray-300 cursor-not-allowed"
                  : selected_
                    ? "bg-primary text-white font-bold shadow-sm"
                    : today
                      ? "border border-primary text-primary font-bold hover:bg-primary/5"
                      : "text-gray-700 hover:bg-gray-100"
                }
              `}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Selected date display */}
      {selected && (
        <div className="mt-3 pt-3 border-t border-gray-100 text-center">
          <p className="text-xs text-gray-500">
            Selected:{" "}
            <span className="font-semibold text-gray-800">
              {selected.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Initiate Collection Dialog ───────────────────────────────────────────────

interface InitiateDialogProps {
  open: boolean;
  mandates: PendingMandateDto[];
  onClose: () => void;
  onSuccess: (batch: CollectionBatchDto) => void;
}

function InitiateCollectionDialog({ open, mandates, onClose, onSuccess }: InitiateDialogProps) {
  const [selected, setSelected]           = useState<Set<string>>(new Set());
  const [settlementDate, setSettlementDate] = useState(todayISO());
  const [loading, setLoading]             = useState(false);
  const [confirming, setConfirming]       = useState(false);
  const collectable = mandates.filter(isCollectable);

  // Any change to what would be debited asks for confirmation again
  useEffect(() => { setConfirming(false); }, [open, selected, settlementDate]);

  // The dialog stays mounted, so reset the selection to the current list on each open
  useEffect(() => {
    if (open) setSelected(new Set(mandates.filter(isCollectable).map((m) => m.billNo)));
  }, [open, mandates]);

  const toggle = (billNo: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(billNo) ? next.delete(billNo) : next.add(billNo);
      return next;
    });
  };

  const toggleAll = () => {
    setSelected(
      selected.size === collectable.length
        ? new Set()
        : new Set(collectable.map((m) => m.billNo))
    );
  };

  const totalAmount = mandates
    .filter((m) => selected.has(m.billNo))
    .reduce((s, m) => s + m.amountInRupees, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selected.size === 0)  { toast.error("Select at least one mandate"); return; }
    if (!settlementDate)      { toast.error("Select a settlement date");    return; }
    if (!confirming)          { setConfirming(true); return; }

    try {
      setLoading(true);
      const res = await fetch("/api/collection/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settlementDate, billNoList: [...selected] }),
      });
      const result = await res.json();
      if (!res.ok) { toast.error(result.error || "Failed to initiate collection"); return; }
      // A failed submit still returns 200, with the batch marked as failed
      if (result.data?.status === CollectionBatchStatus.FAILED) {
        toast.error("The batch was created, but submission failed");
      } else {
        toast.success("Collection batch submitted successfully");
      }
      onSuccess(result.data);
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={(_, reason) => { if (reason === "backdropClick") return; onClose(); }}
      maxWidth="md"
      fullWidth
      BackdropProps={{ sx: { backdropFilter: "blur(6px)", backgroundColor: "rgba(0,0,0,0.5)" } }}
      PaperProps={{ sx: { borderRadius: 4, overflow: "hidden" } }}
    >
      <DialogContent sx={{ p: 0 }} className="!max-w-none bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Initiate Collection</h2>
          <p className="text-sm text-gray-500 mt-0.5">Select mandates and set settlement date</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 max-h-[70vh] overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Left — Calendar */}
              <FormGroup label="Settlement Date">
                <CalendarPicker
                  value={settlementDate}
                  onChange={setSettlementDate}
                  minDate={todayISO()}
                />
              </FormGroup>

              {/* Right — Mandate list */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <label className="text-[13px] font-medium text-gray-600">
                    Select Mandates ({selected.size} of {collectable.length})
                  </label>
                  <button
                    type="button"
                    onClick={toggleAll}
                    className="text-xs font-semibold text-primary hover:underline btn-border-remove"
                  >
                    {selected.size === collectable.length ? "Deselect All" : "Select All"}
                  </button>
                </div>

                <div className="space-y-2 overflow-y-auto max-h-72 pr-1">
                  {mandates.map((m) => (
                    <label
                      key={m.billNo}
                      className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                        isCollectable(m) ? "cursor-pointer" : "cursor-not-allowed opacity-60"
                      } ${
                        selected.has(m.billNo)
                          ? "border-primary/40 bg-primary/5"
                          : "border-gray-100 hover:border-gray-200 bg-white"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected.has(m.billNo)}
                        onChange={() => toggle(m.billNo)}
                        disabled={!isCollectable(m)}
                        className="w-4 h-4 accent-primary rounded"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-gray-900 truncate">{businessLabel(m)}</p>
                          <p className="text-sm font-bold text-gray-900 shrink-0">{formatRupees(m.amountInRupees)}</p>
                        </div>
                        <p className="text-xs text-gray-500 truncate">A/c holder: {m.name || "—"}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <p className="text-xs text-gray-500 truncate">{m.planName}</p>
                          <span className="text-gray-300 text-xs">·</span>
                          <p className="text-xs text-gray-400">{payPeriodLabel(m.payPeriod)}</p>
                        </div>
                        {!isCollectable(m) && (
                          <p className="text-xs text-amber-700 mt-0.5">Mandate not registered</p>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {confirming && (
            <p role="alert" className="px-6 py-3 border-t border-amber-200 bg-amber-50 text-sm text-amber-800">
              This starts bank debits of <strong>{formatRupees(totalAmount)}</strong> from {selected.size}{" "}
              mandate{selected.size !== 1 ? "s" : ""}, to settle on <strong>{formatDate(settlementDate)}</strong>.
              Select Confirm Debit to continue.
            </p>
          )}

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-gray-500">Total Amount</p>
              <p className="text-lg font-bold text-gray-900">{formatRupees(totalAmount)}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-semibold rounded-xl border border-gray-200 text-gray-600 hover:bg-white transition-colors btn-border-remove"
              >
                Cancel
              </button>
              <CustomButton
                type="submit"
                disabled={loading || selected.size === 0}
                className={`text-white px-6 py-2 rounded-xl font-bold text-sm transition-colors shadow-sm btn-border-remove ${
                  loading || selected.size === 0 ? "opacity-50 cursor-not-allowed" : "hover:bg-[#122144]"
                }`}
              >
                {loading
                  ? "Submitting..."
                  : confirming
                    ? "Confirm Debit"
                    : `Collect ${selected.size} Mandate${selected.size !== 1 ? "s" : ""}`}
              </CustomButton>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Transaction Row — per-txn inquiry ───────────────────────────────────────

function TxnRow({
  txn,
  onInquireTxn,
}: {
  txn: CollectionTxnDto;
  onInquireTxn: (ref: string) => Promise<CollectionTxnDto | null>;
}) {
  const [inquiring, setInquiring] = useState(false);
  const [current, setCurrent]     = useState<CollectionTxnDto>(txn);

  // Stay in sync when parent does a batch-level refresh
  useEffect(() => { setCurrent(txn); }, [txn]);

  const handleInquire = async () => {
    setInquiring(true);
    const updated = await onInquireTxn(current.txnReference);
    if (updated) setCurrent(updated);
    setInquiring(false);
  };

  // No point re-syncing a finalised transaction
  const canInquire =
    current.debitStatus !== CollectionTxnStatus.SUCCESS &&
    current.debitStatus !== CollectionTxnStatus.RETURNED;

  return (
    <tr className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
      <td className="px-3 py-3">
        <p className="font-semibold text-gray-900">{businessLabel(current)}</p>
        <p className="text-xs text-gray-500">A/c holder: {current.name || "—"}</p>
        <p className="text-xs text-gray-400">{current.billNo}</p>
      </td>
      <td className="px-3 py-3">
        <span className="font-mono text-xs text-gray-500" title={current.txnReference}>
          {current.txnReference.slice(0, 14)}…
        </span>
      </td>
      <td className="px-3 py-3 text-right font-bold text-gray-900">
        {formatRupees(current.amountInRupees)}
      </td>
      <td className="px-3 py-3">
        <StatusBadge code={current.debitStatus} />
      </td>
      <td className="px-3 py-3 text-xs text-gray-500 max-w-[140px] truncate" title={current.returnReason ?? ""}>
        {current.returnReason || "—"}
      </td>
      <td className="px-3 py-3 text-xs text-gray-400 whitespace-nowrap">
        {formatDateTime(current.responseTime, current.countryCode)}
      </td>
      <td className="px-3 py-3">
        {canInquire ? (
          <button
            onClick={handleInquire}
            disabled={inquiring}
            title="Sync this transaction"
            className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-200 transition-colors disabled:opacity-50 btn-border-remove"
          >
            <RefreshCw className={`w-3 h-3 ${inquiring ? "animate-spin" : ""}`} />
            {inquiring ? "..." : "Sync"}
          </button>
        ) : (
          <span className="text-xs text-gray-300">—</span>
        )}
      </td>
    </tr>
  );
}

// ─── Batch Detail Dialog ──────────────────────────────────────────────────────

interface BatchDetailDialogProps {
  batch: CollectionBatchDto | null;
  showProvider: boolean;
  onClose: () => void;
  onInquireBatch: (batchId: number) => Promise<void>;
  onInquireTxn: (ref: string) => Promise<CollectionTxnDto | null>;
}

function BatchDetailDialog({ batch, showProvider, onClose, onInquireBatch, onInquireTxn }: BatchDetailDialogProps) {
  const [inquiringBatch, setInquiringBatch] = useState(false);
  const [localTxns, setLocalTxns]           = useState<CollectionTxnDto[]>([]);

  useEffect(() => { setLocalTxns(batch?.txns ?? []); }, [batch]);

  if (!batch) return null;

  const handleInquireBatch = async () => {
    setInquiringBatch(true);
    await onInquireBatch(batch.id);
    setInquiringBatch(false);
  };

  // Wraps the parent handler and additionally updates the local txn list
  const handleInquireTxn = async (ref: string): Promise<CollectionTxnDto | null> => {
    const updated = await onInquireTxn(ref);
    if (updated) {
      setLocalTxns((prev) => prev.map((t) => (t.txnReference === ref ? updated : t)));
    }
    return updated;
  };

  const successCount = localTxns.filter((t) => t.debitStatus === CollectionTxnStatus.SUCCESS).length;
  const failedCount  = localTxns.filter((t) =>
    t.debitStatus === CollectionTxnStatus.FAILED || t.debitStatus === CollectionTxnStatus.SUBMIT_FAILED
  ).length;
  const returnedCount = localTxns.filter((t) => t.debitStatus === CollectionTxnStatus.RETURNED).length;
  const pendingCount = localTxns.filter((t) =>
    t.debitStatus === CollectionTxnStatus.INITIATED || t.debitStatus === CollectionTxnStatus.PENDING
  ).length;

  return (
    <Dialog
      open={batch != null}
      onClose={(_, reason) => { if (reason === "backdropClick") return; onClose(); }}
      maxWidth="lg"
      fullWidth
      BackdropProps={{ sx: { backdropFilter: "blur(6px)", backgroundColor: "rgba(0,0,0,0.5)" } }}
      PaperProps={{ sx: { borderRadius: 4, overflow: "hidden" } }}
    >
      <DialogContent sx={{ p: 0 }} className="!max-w-none bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-gray-100 flex items-start justify-between">
          <div>
            <p className="text-xs font-mono text-gray-400 mb-1">{batch.batchReference}</p>
            <h2 className="text-lg font-bold text-gray-900">Batch Details</h2>
          </div>
          <StatusBadge code={batch.status} />
        </div>

        {/* Summary */}
        <div className={`grid grid-cols-2 gap-3 p-6 border-b border-gray-100 ${showProvider ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
          {[
            ...(showProvider ? [{ label: "Provider", value: batch.providerCode }] : []),
            { label: "Settlement Date", value: formatDate(batch.settlementDate) },
            { label: "Total Mandates",  value: batch.totalItems },
            { label: "Total Amount",    value: formatRupees(batch.totalAmountInRupees) },
          ].map((item) => (
            <div key={item.label} className="bg-gray-50 rounded-xl p-3 border border-gray-100">
              <p className="text-xs text-gray-500 mb-1">{item.label}</p>
              <p className="font-bold text-gray-900 text-sm">{item.value}</p>
            </div>
          ))}
        </div>

        {/* Txn summary pills */}
        {localTxns.length > 0 && (
          <div className="flex items-center gap-3 px-6 py-3 border-b border-gray-100 bg-gray-50/50 flex-wrap">
            <span className="text-xs text-gray-500 font-medium">Transactions:</span>
            {successCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200">
                <CheckCircle className="w-3 h-3" /> {successCount} Success
              </span>
            )}
            {failedCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-600 border border-red-200">
                <XCircle className="w-3 h-3" /> {failedCount} Failed
              </span>
            )}
            {returnedCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                <AlertCircle className="w-3 h-3" /> {returnedCount} Returned
              </span>
            )}
            {pendingCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-50 text-yellow-700 border border-yellow-200">
                <Clock className="w-3 h-3" /> {pendingCount} Pending
              </span>
            )}
          </div>
        )}

        {/* Transactions table */}
        <div className="p-6 flex-1 overflow-y-auto max-h-[420px]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-800">
              Transactions ({localTxns.length})
            </h3>
            <button
              onClick={handleInquireBatch}
              disabled={inquiringBatch}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-200 transition-colors disabled:opacity-50 btn-border-remove"
            >
              <RefreshCw className={`w-3 h-3 ${inquiringBatch ? "animate-spin" : ""}`} />
              {inquiringBatch ? "Syncing all..." : "Sync All"}
            </button>
          </div>

          {localTxns.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No transactions available</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Business</th>
                    <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Reference</th>
                    <th className="text-right px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
                    <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                    <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Return Reason</th>
                    <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Updated</th>
                    <th className="px-3 py-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {localTxns.map((txn) => (
                    <TxnRow
                      key={txn.id}
                      txn={txn}
                      onInquireTxn={handleInquireTxn}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
          <div className="text-xs text-gray-400 space-y-0.5">
            <p>Submitted: {formatDateTime(batch.requestTime, batchCountryCode(batch))}</p>
            <p>Updated:   {formatDateTime(batch.responseTime, batchCountryCode(batch))}</p>
          </div>
          <CustomButton
            onClick={onClose}
            className="text-white px-6 py-2 rounded-xl font-bold text-sm btn-border-remove hover:bg-[#122144]"
          >
            Close
          </CustomButton>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Batch List Row ───────────────────────────────────────────────────────────

function BatchRow({
  batch,
  showProvider,
  onView,
  onInquire,
}: {
  batch: CollectionBatchDto;
  showProvider: boolean;
  onView: (b: CollectionBatchDto) => void;
  onInquire: (id: number) => Promise<void>;
}) {
  const [inquiring, setInquiring] = useState(false);

  const handleInquire = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setInquiring(true);
    await onInquire(batch.id);
    setInquiring(false);
  };

  return (
    <tr
      onClick={() => onView(batch)}
      className="border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer"
    >
      <td className="px-4 py-3.5">
        <p className="text-sm font-semibold text-gray-900 whitespace-nowrap">{formatDate(batch.settlementDate)}</p>
        <p className="font-mono text-[11px] text-gray-400">{batch.batchReference}</p>
      </td>
      {showProvider && (
        <td className="px-4 py-3.5 text-sm text-gray-700">{batch.providerCode}</td>
      )}
      <td className="px-4 py-3.5 text-sm text-center font-medium text-gray-800">{batch.totalItems}</td>
      <td className="px-4 py-3.5 text-sm font-bold text-gray-900 text-right">{formatRupees(batch.totalAmountInRupees)}</td>
      <td className="px-4 py-3.5"><StatusBadge code={batch.status} /></td>
      <td className="px-4 py-3.5 text-xs text-gray-400">{formatDateTime(batch.requestTime, batchCountryCode(batch))}</td>
      <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={handleInquire}
          disabled={inquiring}
          title="Sync batch status"
          className="p-1.5 rounded-lg hover:bg-indigo-50 text-gray-400 hover:text-indigo-600 transition-colors disabled:opacity-50 btn-border-remove"
        >
          <RefreshCw className={`w-4 h-4 ${inquiring ? "animate-spin" : ""}`} />
        </button>
      </td>
    </tr>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CollectionClient({
  initialPendingMandates,
  initialBatches,
  onRefresh,
}: CollectionClientProps) {
  const [tab, setTab]                     = useState<Tab>("pending");
  const [pendingMandates, setPendingMandates] = useState<PendingMandateDto[]>(initialPendingMandates);
  const [batches, setBatches]             = useState<CollectionBatchDto[]>(initialBatches);
  const [showInitiate, setShowInitiate]   = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<CollectionBatchDto | null>(null);

  // Sync when parent re-fetches
  useEffect(() => { setPendingMandates(initialPendingMandates); }, [initialPendingMandates]);
  useEffect(() => { setBatches(initialBatches); }, [initialBatches]);

  const totalPendingAmount = pendingMandates.reduce((s, m) => s + m.amountInRupees, 0);
  const activeBatches = batches.filter((b) =>
    [CollectionBatchStatus.SUBMITTED, CollectionBatchStatus.PROCESSING].includes(b.status as CollectionBatchStatus)
  ).length;

  // Provider only helps tell batches apart when more than one is in use
  const showProvider = new Set(batches.map((b) => b.providerCode)).size > 1;

  const handleCollectionSuccess = (batch: CollectionBatchDto) => {
    setBatches((prev) => [batch, ...prev]);
    setTab("batches");
    onRefresh();
  };

  // Batch-level inquiry
  const handleInquireBatch = useCallback(async (batchId: number) => {
    try {
      const res = await fetch(`/api/collection/batches/${batchId}/status`);
      const result = await res.json();
      if (!res.ok) { toast.error(result.error || "Failed to sync batch status"); return; }
      const updated: CollectionBatchDto = result.data;
      setBatches((prev) => prev.map((b) => (b.id === batchId ? updated : b)));
      setSelectedBatch((prev) => (prev?.id === batchId ? updated : prev));
      toast.success("Batch status synced");
    } catch {
      toast.error("Failed to sync batch status");
    }
  }, []);

  // Per-transaction inquiry
  const handleInquireTxn = useCallback(async (txnReference: string): Promise<CollectionTxnDto | null> => {
    try {
      const res = await fetch(`/api/collection/txn/${txnReference}/status`);
      const result = await res.json();
      if (!res.ok) { toast.error(result.error || "Failed to sync transaction"); return null; }
      toast.success("Transaction status synced");
      return result.data as CollectionTxnDto;
    } catch {
      toast.error("Failed to sync transaction");
      return null;
    }
  }, []);

  return (
    <>
      <div className="min-h-screen bg-gray-100 flex flex-col items-center py-10 px-4 font-sans text-[#333] mt-20">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-[#1a2e5a]">NACH Collection</h1>
          <p className="text-sm text-gray-500 font-medium">Mandate Debit Management</p>
        </div>

        <div className="w-full max-w-6xl space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Pending Mandates"   value={pendingMandates.length}          sub="Ready for collection" icon={<Users className="w-5 h-5" />} />
            <StatCard label="Collectible Amount"  value={formatRupees(totalPendingAmount)} sub="Total pending"         icon={<IndianRupee className="w-5 h-5" />} />
            <StatCard label="Active Batches"      value={activeBatches}                   sub="In progress"           icon={<Layers className="w-5 h-5" />} />
            <StatCard label="Total Batches"       value={batches.length}                  sub="All time"              icon={<CalendarDays className="w-5 h-5" />} />
          </div>

          {/* Tabs + Action */}
          <div className="flex items-center justify-between">
            <div className="flex gap-1 bg-gray-200 p-1 rounded-xl w-fit">
              {(Object.keys(TAB_LABELS) as Tab[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`px-5 py-2 text-sm font-semibold rounded-lg transition-all btn-border-remove ${
                    tab === t ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {TAB_LABELS[t]}
                  {t === "pending" && pendingMandates.length > 0 && (
                    <span className="ml-2 px-1.5 py-0.5 text-xs bg-primary text-white rounded-full">
                      {pendingMandates.length}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {tab === "pending" && pendingMandates.length > 0 && (
              <CustomButton
                onClick={() => setShowInitiate(true)}
                className="text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-colors shadow-md btn-border-remove hover:bg-[#122144]"
              >
                + Initiate Collection
              </CustomButton>
            )}
          </div>

          {tab === "manual" && <ManualFollowUp />}

          {/* ── Pending Mandates ─────────────────────────────────────── */}
          {tab === "pending" && (
            <div className="bg-white w-full rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              {pendingMandates.length === 0 ? (
                <div className="text-center py-16">
                  <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
                  <p className="text-gray-600 font-semibold">No pending mandates</p>
                  <p className="text-sm text-gray-400 mt-1">All registered mandates have been collected</p>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-100 bg-gray-50">
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Business</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Plan</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Frequency</th>
                          <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Bill No</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Reference</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pendingMandates.map((m, i) => (
                          <tr key={m.billNo} className={`border-b border-gray-50 hover:bg-gray-50 transition-colors ${i % 2 === 1 ? "bg-gray-50/40" : ""}`}>
                            <td className="px-4 py-3.5">
                              <p className="font-semibold text-gray-900">{businessLabel(m)}</p>
                              <p className="text-xs text-gray-500">A/c holder: {m.name || "—"}</p>
                              <p className="text-xs text-gray-400">{m.phone}</p>
                              {!isCollectable(m) && (
                                <p className="text-xs text-amber-700">Mandate not registered</p>
                              )}
                            </td>
                            <td className="px-4 py-3.5 text-gray-700">{m.planName}</td>
                            <td className="px-4 py-3.5">
                              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">{payPeriodLabel(m.payPeriod)}</span>
                            </td>
                            <td className="px-4 py-3.5 text-right font-bold text-gray-900">{formatRupees(m.amountInRupees)}</td>
                            <td className="px-4 py-3.5 font-mono text-xs text-gray-500">{m.billNo}</td>
                            <td className="px-4 py-3.5 font-mono text-xs text-gray-400">{m.referenceCode}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
                    <p className="text-xs text-gray-500">
                      {pendingMandates.length} mandates · Total:{" "}
                      <span className="font-bold text-gray-700">{formatRupees(totalPendingAmount)}</span>
                    </p>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ── Batches ──────────────────────────────────────────────── */}
          {tab === "batches" && (
            <div className="bg-white w-full rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              {batches.length === 0 ? (
                <div className="text-center py-16">
                  <Layers className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600 font-semibold">No collection batches yet</p>
                  <p className="text-sm text-gray-400 mt-1">Initiate your first collection from the Pending Mandates tab</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50">
                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Settlement</th>
                        {showProvider && (
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Provider</th>
                        )}
                        <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Items</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Submitted</th>
                        <th className="px-4 py-3" />
                      </tr>
                    </thead>
                    <tbody>
                      {batches.map((batch) => (
                        <BatchRow
                          key={batch.id}
                          batch={batch}
                          showProvider={showProvider}
                          onView={setSelectedBatch}
                          onInquire={handleInquireBatch}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Initiate Dialog */}
      <InitiateCollectionDialog
        open={showInitiate}
        mandates={pendingMandates}
        onClose={() => setShowInitiate(false)}
        onSuccess={handleCollectionSuccess}
      />

      {/* Batch Detail Dialog */}
      <BatchDetailDialog
        batch={selectedBatch}
        showProvider={showProvider}
        onClose={() => setSelectedBatch(null)}
        onInquireBatch={handleInquireBatch}
        onInquireTxn={handleInquireTxn}
      />
    </>
  );
}
