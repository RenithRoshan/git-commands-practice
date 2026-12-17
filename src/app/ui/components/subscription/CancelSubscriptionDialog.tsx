"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Dialog, DialogContent } from "@mui/material";

interface CancelSubscriptionDialogProps {
  bizId: number;
  subscId: number;
  title: string; // the plan or business being cancelled
  isActive: boolean;
  endDate: string; // formatted next bill date, when an active plan will end
  onClose: () => void;
  onCancelled: () => void;
}

export default function CancelSubscriptionDialog({
  bizId, subscId, title, isActive, endDate, onClose, onCancelled,
}: CancelSubscriptionDialogProps) {
  const [saving, setSaving] = useState(false);

  const handleCancel = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/subscription/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bizId, subscId }),
      });
      const result = await res.json();
      if (!res.ok) {
        toast.error(result.error || "Failed to cancel subscription");
        return;
      }
      toast.success(isActive ? "Cancellation scheduled" : "Subscription cancelled");
      onCancelled();
    } catch {
      toast.error("Failed to cancel. Reload the page before trying again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onClose={() => !saving && onClose()} maxWidth="xs" fullWidth>
      <DialogContent sx={{ p: 0 }}>
        <div className="p-6 space-y-3">
          <h2 className="text-lg font-bold text-gray-900">Cancel subscription?</h2>
          <p className="text-sm font-semibold text-gray-700">{title}</p>
          <ul className="list-disc pl-5 space-y-1 text-sm text-gray-600">
            <li>
              {isActive
                ? `The plan stays active until ${endDate}. No new bill is made after that.`
                : "This subscription has not started. It ends now."}
            </li>
            <li>Unpaid bills are still owed and may still be debited automatically.</li>
            <li>This does not cancel the bank mandate (E-NACH) with the bank.</li>
          </ul>
          <p className="text-xs text-amber-700">You cannot undo this here.</p>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 text-sm font-semibold rounded-xl border border-gray-200 text-gray-600 btn-border-remove"
            >
              Keep subscription
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="px-4 py-2 text-sm font-bold rounded-xl bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 btn-border-remove"
            >
              {saving ? "Cancelling..." : "Cancel subscription"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
