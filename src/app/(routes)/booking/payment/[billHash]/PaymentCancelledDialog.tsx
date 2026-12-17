"use client";

import { Dialog } from "@mui/material";
import { XCircle } from "lucide-react";
import { ColorScheme } from "@/types/BizInfo";
import AppColor from "@/lib/config/AppColors";

interface PaymentCancelledDialogProps {
  isOpen: boolean;
  /** Leaves for the business's page - the only thing this dialog can do. */
  onDismiss: () => void;
  colorScheme?: ColorScheme;
}

/**
 * Confirms that the payment was cancelled, when the customer asked for it from the failure
 * dialog rather than by leaving.
 *
 * Cancelling used to navigate away the instant the request came back, which is right for the
 * back-button prompt - that customer has already said they want to go - but wrong here. Pressing
 * "Cancel payment" is a request to stop the payment, not to go somewhere, and answering it by
 * silently swapping the screen reads as the button having done nothing at all.
 *
 * One button, because a cancelled payment leaves nothing to decide. The reassurance matters more
 * than the action: nothing was taken, and - since cancelling stops the payment and not the
 * booking - the appointment is still theirs.
 */
export default function PaymentCancelledDialog({
  isOpen,
  onDismiss,
  colorScheme,
}: PaymentCancelledDialogProps) {
  if (!isOpen) return null;

  const headerBg = colorScheme?.primary ?? AppColor.primary;
  const headerText = colorScheme?.onPrimary ?? AppColor.white;

  // On the primary header, so the badge takes `onPrimary` - the one colour a scheme guarantees
  // to contrast with it. Same reasoning as the other dialogs in this flow.
  const iconBg = colorScheme?.onPrimary ?? AppColor.white;
  const iconColor = colorScheme?.primary ?? AppColor.primary;

  const actionVars = {
    "--bg-color": colorScheme?.primary ?? AppColor.primary,
    "--text-color": colorScheme?.onPrimary ?? AppColor.white,
    "--bg-hover-color": colorScheme?.primaryLight ?? AppColor.primaryBase,
  } as React.CSSProperties;

  return (
    /*
      The backdrop and Escape both dismiss, unlike PaymentFailedDialog. There the two buttons
      were opposite answers and a stray tap must not pick one; here every exit is the same exit,
      so honouring them costs nothing and spares a customer who taps outside.
    */
    <Dialog open={true} onClose={onDismiss}>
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
              Payment cancelled
            </h2>
          </div>

          <div className="bg-gray-50 px-6 py-5">
            {/*
              Charged-or-not first, because that is the question a customer actually has after
              cancelling a payment - and the one that becomes a support call if left unanswered.
              What happened to the booking follows it.
            */}
            <p className="text-center text-sm text-gray-600">
              You have not been charged. Your booking is still there, and the business will
              contact you about paying for it.
            </p>
          </div>

          <div className="bg-gray-50 p-4 pt-0">
            <button
              type="button"
              onClick={onDismiss}
              className="btn-shimmer btn-border-remove w-full rounded-xl bg-[var(--bg-color)] py-3 font-semibold text-[var(--text-color)] transition hover:bg-[var(--bg-hover-color)]"
              style={actionVars}
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
