"use client";

import { Dialog } from "@mui/material";
import { XCircle } from "lucide-react";
import { ColorScheme } from "@/types/BizInfo";
import AppColor from "@/lib/config/AppColors";

interface PaymentFailedDialogProps {
  isOpen: boolean;
  /** The gateway's own words for the decline, when it gave any. */
  failureReason?: string;
  /** True while the cancel call is in flight - both buttons lock. */
  isCancelling: boolean;
  /** Opens a fresh attempt on the same booking. */
  onRetry: () => void;
  /** Gives up: cancels the payment and leaves. The booking itself is untouched. */
  onCancel: () => void;
  colorScheme?: ColorScheme;
}

/**
 * Shown when an attempt is declined.
 *
 * A dialog rather than the banner this replaced: the banner stated the failure and left the
 * customer on a checkout that had already unmounted, with no control that went anywhere.
 *
 * Two buttons, and the difference is not cosmetic - a declined payment has genuinely not ended
 * the booking. Nothing was charged, the booking is intact, and the order can be paid again.
 * Retrying is the likeliest thing the customer wants and it is still available, so it leads.
 *
 * Cancelling is offered beside it so the customer can close the payment down deliberately
 * rather than abandoning it. It stops the payment only - the booking survives either way,
 * which is why the button says "Cancel payment" and not "Cancel booking".
 */
export default function PaymentFailedDialog({
  isOpen,
  failureReason,
  isCancelling,
  onRetry,
  onCancel,
  colorScheme,
}: PaymentFailedDialogProps) {
  if (!isOpen) return null;

  const headerBg = colorScheme?.primary ?? AppColor.primary;
  const headerText = colorScheme?.onPrimary ?? AppColor.white;

  // On the primary header, so the badge takes `onPrimary` - the one colour a scheme guarantees
  // to contrast with it. Same reasoning as the other dialogs in this flow.
  const iconBg = colorScheme?.onPrimary ?? AppColor.white;
  const iconColor = colorScheme?.primary ?? AppColor.primary;

  const retryVars = {
    "--bg-color": colorScheme?.primary ?? AppColor.primary,
    "--text-color": colorScheme?.onPrimary ?? AppColor.white,
    "--bg-hover-color": colorScheme?.primaryLight ?? AppColor.primaryBase,
  } as React.CSSProperties;

  return (
    /*
      `onClose` is deliberately not wired.

      There every exit was the same exit, so honouring a backdrop tap cost nothing. Here the two
      buttons are opposite answers - one keeps the booking, one throws it away - and an
      accidental tap outside must not be read as either.
    */
    <Dialog open={true}>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
        <div className="relative flex w-full max-w-sm flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
          <div
            className="shrink-0 p-6"
            style={{ backgroundColor: headerBg, color: headerText }}
          >
            <div className="mb-3 flex items-center justify-center">
              <div className="rounded-full p-3" style={{ backgroundColor: iconBg }}>
                <XCircle className="h-8 w-8" style={{ color: iconColor }} />
              </div>
            </div>
            <h2
              className="text-center text-xl font-bold"
              style={{ color: headerText }}
            >
              Payment failed
            </h2>
          </div>

          <div className="bg-gray-50 px-6 py-5">
            {/*
              The gateway's reason first when there is one, then the two facts every customer
              wants next: nothing was taken, and the booking is still there. The second is what
              makes retrying feel safe rather than like starting over.

              No mention of a slot being held "for a few more minutes". Nothing expires any
              more - the checkout waits for the customer to pay or cancel - so that sentence
              was inventing a deadline and hurrying people into a second card attempt.
            */}
            <p className="text-center text-sm text-gray-600">
              {failureReason ? `${failureReason} ` : ""}
              You have not been charged, and your booking is still here.
            </p>
          </div>

          <div className="flex flex-col gap-2 bg-gray-50 p-4 pt-0">
            <button
              type="button"
              onClick={onRetry}
              disabled={isCancelling}
              className="btn-shimmer btn-border-remove w-full rounded-xl bg-[var(--bg-color)] py-3 font-semibold text-[var(--text-color)] transition hover:bg-[var(--bg-hover-color)] disabled:cursor-not-allowed disabled:opacity-50"
              style={retryVars}
            >
              Try again
            </button>

            <button
              type="button"
              onClick={onCancel}
              disabled={isCancelling}
              className="w-full rounded-xl border border-gray-300 bg-white py-3 font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isCancelling ? "Cancelling..." : "Cancel payment"}
            </button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
