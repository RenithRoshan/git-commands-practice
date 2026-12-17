"use client";

import { Dialog } from "@mui/material";
import { AlertTriangle } from "lucide-react";
import { ColorScheme } from "@/types/BizInfo";
import AppColor from "@/lib/config/AppColors";

interface PaymentExitDialogProps {
  isOpen: boolean;
  /** True while the cancel API call is in flight - both buttons lock, the primary one waits. */
  isCancelling: boolean;
  /** Confirms: cancel the payment server-side, then leave. */
  onConfirm: () => void;
  /** Dismisses: stay on the payment page with the payment untouched. */
  onDismiss: () => void;
  /** The business's own colours, carried over from the booking flow. */
  colorScheme?: ColorScheme;
}

/**
 * Asked before a customer leaves an unpaid payment page - browser back, or the Cancel button
 * beside Pay. Leaving silently would strand the payment request open server-side with the
 * booking still unpaid, so the exit is the moment to release both.
 *
 * Themed from the business's `colorScheme` (same source as BookingConfirmationDialog) so the
 * payment flow doesn't drop out of the business's look at its last screen.
 */
export default function PaymentExitDialog({
  isOpen,
  isCancelling,
  onConfirm,
  onDismiss,
  colorScheme,
}: PaymentExitDialogProps) {
  if (!isOpen) return null;

  const headerBg = colorScheme?.primary ?? AppColor.primary;
  const headerText = colorScheme?.onPrimary ?? AppColor.white;

  // Drawn on the primary header, so the badge takes `onPrimary` - the one colour a scheme
  // guarantees to contrast with it. `primaryBg` is a tint for light surfaces; here it left
  // the icon the same colour as the header behind it. Same reasoning as the confirmation
  // dialog's badge.
  const iconBg = colorScheme?.onPrimary ?? AppColor.white;
  const iconColor = colorScheme?.primary ?? AppColor.primary;

  const stayVars = {
    "--bg-color": colorScheme?.primary ?? AppColor.primary,
    "--text-color": colorScheme?.onPrimary ?? AppColor.white,
    "--bg-hover-color": colorScheme?.primaryLight ?? AppColor.primaryBase,
  } as React.CSSProperties;

  return (
    // `onClose` is deliberately not wired to the backdrop: an accidental tap outside must not
    // count as either answer. The two buttons are the only way out.
    <Dialog open={true}>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
        <div className="relative flex w-full max-w-sm flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
          <div
            className="shrink-0 p-6"
            style={{ backgroundColor: headerBg, color: headerText }}
          >
            <div className="mb-3 flex items-center justify-center">
              <div className="rounded-full p-3" style={{ backgroundColor: iconBg }}>
                <AlertTriangle className="h-8 w-8" style={{ color: iconColor }} />
              </div>
            </div>
            <h2
              className="text-center text-xl font-bold"
              style={{ color: headerText }}
            >
              Cancel this payment?
            </h2>
          </div>

          {/*
            Says what cancelling actually does now, which is less than it used to.

            Cancelling stops the payment and nothing else - the booking stays, unpaid. Earlier
            wordings claimed first that the slot was released and then that the booking went
            with it; both are now false, and either would talk a customer out of an action that
            costs them nothing. The booking being safe is the part worth leading on.
          */}
          <div className="bg-gray-50 px-6 py-5">
            <p className="text-center text-sm text-gray-600">
              Your payment isn&apos;t complete yet. Cancelling stops the payment only - your
              booking stays, you have not been charged, and you can pay for it later.
            </p>
          </div>

          <div className="flex flex-col gap-2 bg-gray-50 p-4 pt-0 sm:flex-row-reverse">
            <button
              type="button"
              onClick={onDismiss}
              disabled={isCancelling}
              className="btn-shimmer btn-border-remove w-full rounded-xl bg-[var(--bg-color)] py-3 font-semibold text-[var(--text-color)] transition hover:bg-[var(--bg-hover-color)] disabled:cursor-not-allowed disabled:opacity-50"
              style={stayVars}
            >
              Continue payment
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={isCancelling}
              className="w-full rounded-xl border border-gray-300 bg-white py-3 font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isCancelling ? "Cancelling..." : "Yes, cancel payment"}
            </button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
