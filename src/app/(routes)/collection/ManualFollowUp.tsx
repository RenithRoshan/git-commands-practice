"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Dialog, DialogContent } from "@mui/material";
import { CheckCircle, RefreshCw } from "lucide-react";
import { CustomButton } from "@/app/ui/components/alert/CustomButton";
import { ManualDueBillDto } from "@/types/collection";
import { formatInRegion, getDateInTimeZone } from "@/lib/utils/timeUtils";

function formatAmount(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount);
}

function formatDate(value: string | null, countryCode: string | null | undefined) {
  if (!value) return "—";
  return formatInRegion(value, countryCode, { day: "2-digit", month: "short", year: "numeric" });
}

function businessLabel(bill: ManualDueBillDto) {
  return bill.bizName || `Business #${bill.bizId}`;
}

// Today's calendar date at the business, as yyyy-mm-dd
function businessToday(countryCode: string | null | undefined) {
  const date = getDateInTimeZone(new Date(), countryCode || "IN");
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function RecordPaymentDialog({ bill, onClose, onRecorded }: {
  bill: ManualDueBillDto;
  onClose: () => void;
  onRecorded: () => void;
}) {
  const today = businessToday(bill.countryCode);
  const [paidDate, setPaidDate] = useState(today);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paidDate || paidDate > today) {
      toast.error("Select a payment date that is not in the future");
      return;
    }
    if (!notes.trim()) {
      toast.error("Enter how the payment was received");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/collection/manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          billNo: bill.billNo,
          // The API refuses this if the bill's amount has changed since the list was loaded
          paidAmount: bill.netAmount,
          // Today: the API stamps the current time. Earlier days: 06:00 UTC, which is the
          // same calendar date in India, Sri Lanka and Singapore.
          paidOn: paidDate === today ? null : `${paidDate}T06:00:00.000+0000`,
          notes: notes.trim(),
        }),
      });
      const result = await res.json();
      if (!res.ok) {
        toast.error(result.error || "Failed to record payment");
        return;
      }
      toast.success("Payment recorded");
      onRecorded();
    } catch {
      toast.error("Failed to record payment. Refresh the list before trying again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onClose={() => !saving && onClose()} maxWidth="xs" fullWidth>
      <DialogContent sx={{ p: 0 }}>
        <div className="px-6 pt-5 pb-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Record Payment</h2>
          <p className="text-sm text-gray-500">{businessLabel(bill)}</p>
          <p className="text-xs font-mono text-gray-400">{bill.billNo}</p>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <p className="text-xs text-gray-500">Amount received (full bill amount only)</p>
            <p className="text-xl font-bold text-gray-900">{formatAmount(bill.netAmount)}</p>
          </div>
          <label className="block text-[13px] font-medium text-gray-600">
            Payment date
            <input
              type="date"
              className="form-input mt-1 w-full"
              value={paidDate}
              max={today}
              onChange={(e) => setPaidDate(e.target.value)}
            />
          </label>
          <label className="block text-[13px] font-medium text-gray-600">
            Payment details
            <input
              type="text"
              className="form-input mt-1 w-full"
              value={notes}
              maxLength={255}
              placeholder="e.g. UPI ref 412345678901"
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
          <p className="text-xs text-amber-700">
            This marks the bill as paid. It cannot be undone from this screen.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 text-sm font-semibold rounded-xl border border-gray-200 text-gray-600 btn-border-remove"
            >
              Cancel
            </button>
            <CustomButton
              type="submit"
              disabled={saving}
              className="text-white px-5 py-2 rounded-xl font-bold text-sm btn-border-remove"
            >
              {saving ? "Saving..." : "Mark as Paid"}
            </CustomButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function ManualFollowUp() {
  const [bills, setBills] = useState<ManualDueBillDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState<ManualDueBillDto | null>(null);

  const loadBills = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/collection/manual");
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to load manual bills");
      setBills(result.data ?? []);
    } catch (err: any) {
      setError(err.message || "Failed to load manual bills");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadBills(); }, [loadBills]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 py-16 flex justify-center gap-2 text-sm text-gray-400">
        <RefreshCw className="w-4 h-4 animate-spin" /> Loading bills…
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 py-16 text-center">
        <p className="text-sm text-red-600">{error}</p>
        <button type="button" onClick={loadBills} className="mt-2 text-sm font-semibold text-blue-600 hover:underline">
          Try again
        </button>
      </div>
    );
  }

  const total = bills.reduce((sum, b) => sum + b.netAmount, 0);

  return (
    <div className="bg-white w-full rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      {bills.length === 0 ? (
        <div className="text-center py-16">
          <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
          <p className="text-gray-600 font-semibold">No bills to follow up</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  {["Business", "Bill", "Due date", "Amount", "Failed debits", ""].map((heading) => (
                    <th key={heading} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bills.map((bill) => (
                  <tr key={bill.billNo} className="border-b border-gray-50 hover:bg-gray-50 align-top">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-gray-900">{businessLabel(bill)}</p>
                      <p className="text-xs text-gray-500">{bill.name || "—"}</p>
                      {bill.phone && (
                        <a href={`tel:${bill.phone}`} className="text-xs text-blue-600">{bill.phone}</a>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-xs text-gray-500">{bill.billNo}</p>
                      <p className="text-xs text-gray-400">
                        {bill.planName} · {formatDate(bill.billDate, bill.countryCode)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-gray-700 whitespace-nowrap">
                      {formatDate(bill.collDate, bill.countryCode)}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-gray-900 whitespace-nowrap">
                      {formatAmount(bill.netAmount)}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {bill.failedDebitCount > 0 ? (
                        <>
                          <p className="font-semibold text-red-600">{bill.failedDebitCount}</p>
                          <p className="text-gray-500">{bill.lastFailureReason || "No reason saved"}</p>
                        </>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setPaying(bill)}
                        className="text-xs font-semibold text-blue-600 hover:underline whitespace-nowrap"
                      >
                        Record payment
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 text-xs text-gray-500">
            {bills.length} bills · Total: <span className="font-bold text-gray-700">{formatAmount(total)}</span>
          </div>
        </>
      )}

      {paying && (
        <RecordPaymentDialog
          bill={paying}
          onClose={() => setPaying(null)}
          onRecorded={() => { setPaying(null); loadBills(); }}
        />
      )}
    </div>
  );
}
