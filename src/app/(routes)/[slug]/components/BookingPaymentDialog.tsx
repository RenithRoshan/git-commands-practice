"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "@/app/ui/components/FallbackImage";
import { Dialog } from "@mui/material";
import {
  Loader2,
  ExternalLink,
  XCircle,
  CheckCircle,
  QrCode,
  Calendar,
  Clock,
  Scissors,
  MapPin,
} from "lucide-react";
import { BookingConfirmation } from "@/types/ApptSlotsDto";
import { ColorScheme } from "@/types/BizInfo";
import { PaymentTransactionDto } from "@/types/PaymentDto";
import { PaymentService } from "@/lib/services/PaymentService";
import AppColor from "@/lib/config/AppColors";
import { useStomp } from "@/hooks/useStomp";

const WS_URL = `${process.env.NEXT_PUBLIC_WS_BASE_URL ?? "http://localhost:8086"}/ws`;

interface BookingPaymentDialogProps {
  booking: BookingConfirmation;
  isOpen: boolean;
  onClose: () => void;
  onPaid: () => void;
  colorScheme?: ColorScheme;
}

type LocalStatus =
  | "loading"
  | "awaiting"
  | "succeeded"
  | "failed"
  | "cancelled"
  | "error";

const isTerminalFailureCode = (code?: string) =>
  code === "FA" || code === "CA" || code === "EX";

/**
 * How often an open payment is re-read from our own server while the customer pays.
 *
 * The WS push below is still the primary signal and still the fastest, but it is not one this
 * dialog can rely on being delivered. Everything for this user arrives on a single
 * `/user/queue` channel, and a push sent while nothing is subscribed - a backgrounded socket,
 * a reconnect in progress - is not replayed when the connection comes back.
 *
 * The tab-focus re-check further down was the answer to that, and it covers the customer who
 * leaves for their UPI app and returns. What it cannot cover is this dialog's own main case:
 * the QR is scanned from a *second device*, so this tab stays visible from the first render to
 * the last and `visibilitychange` never fires once. A push missed in that window had nothing
 * behind it, and the dialog sat on the QR while the customer's bank had already confirmed the
 * debit.
 *
 * Six seconds because the status endpoint actively re-checks with the gateway rather than
 * reading our own row, so each tick costs a call to the provider.
 */
const PENDING_POLL_INTERVAL_MS = 6000;

/**
 * How long that poll keeps asking.
 *
 * Past the gateway's own window for an open QR, so it stops because the payment settled or
 * died rather than because it gave up. A dialog left open past it still has the push and the
 * tab-focus re-check.
 */
const PENDING_POLL_TIMEOUT_MS = 15 * 60 * 1000;

export default function BookingPaymentDialog({
  booking,
  isOpen,
  onClose,
  onPaid,
  colorScheme,
}: BookingPaymentDialogProps) {
  const [status, setStatus] = useState<LocalStatus>("loading");
  const [transaction, setTransaction] = useState<PaymentTransactionDto | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isCancelling, setIsCancelling] = useState(false);

  // Mirrors `transaction` for the visibility-change handler, which needs the latest
  // paymentRequestId without re-subscribing to document events every time it changes.
  const transactionRef = useRef<PaymentTransactionDto | null>(null);
  transactionRef.current = transaction;

  // Read by the poll below, which must not restart its interval every time `status` changes.
  const statusRef = useRef<LocalStatus>(status);
  statusRef.current = status;

  /*
    One status read at a time.

    Two things ask for one now - the tab-focus re-check and the poll - and on the way back from
    a UPI app they can land together. Overlapping reads resolve in whatever order the network
    gives them, and since `applyTransaction` also merges the QR payload forward, a stale answer
    landing last would write an older transaction over a newer one.
  */
  const refreshInFlightRef = useRef(false);

  /*
    `applyTransaction` is defined below (it needs no props, so its identity is stable), and
    `readStatus` must not take it as a dependency: that would rebuild `readStatus`, which
    would restart the poll's interval. Reached through a ref instead.
  */
  const applyTransactionRef = useRef<(latest: PaymentTransactionDto) => void>(
    () => {},
  );

  const readStatus = useCallback(async (paymentRequestId: string) => {
    if (refreshInFlightRef.current) return;
    refreshInFlightRef.current = true;

    try {
      const latest = await PaymentService.getGatewayPaymentStatus(paymentRequestId);
      applyTransactionRef.current(latest);
    } catch {
      // Transient - the push, the next tick or the next tab focus will catch it. Never
      // reported as a failure: only the server may say a payment failed.
    } finally {
      refreshInFlightRef.current = false;
    }
  }, []);


  const { status: wsStatus, messages, subscribe, unsubscribe } = useStomp(WS_URL);

  // Applies a status code (from initiation, the status endpoint, or a WS push) to local
  // state, merging so qrPayload/qrImageBase64 (only sent once, at initiation) survive.
  const applyTransaction = useCallback((latest: PaymentTransactionDto) => {
    setTransaction((prev) => ({
      ...latest,
      qrPayload: latest.qrPayload ?? prev?.qrPayload,
      qrImageBase64: latest.qrImageBase64 ?? prev?.qrImageBase64,
    }));

    if (latest.status === "SU") {
      setStatus("succeeded");
    } else if (isTerminalFailureCode(latest.status)) {
      setStatus("failed");
    }
  }, []);

  applyTransactionRef.current = applyTransaction;

  useEffect(() => {
    if (!isOpen || !booking.billHash) return;

    let cancelled = false;

    const start = async () => {
      setStatus("loading");
      setErrorMessage(undefined);

      try {
        const txn = await PaymentService.initiateGatewayPayment({
          billHash: booking.billHash!,
        });

        if (cancelled) return;

        setTransaction(txn);

        if (txn.status === "SU") {
          setStatus("succeeded");
        } else if (isTerminalFailureCode(txn.status)) {
          setStatus("failed");
        } else {
          setStatus("awaiting");
        }
      } catch (err: any) {
        if (cancelled) return;
        setErrorMessage(err?.message || "Unable to start payment");
        setStatus("error");
      }
    };

    start();

    return () => {
      cancelled = true;
    };
  }, [isOpen, booking.billHash]);

  // The bill topic subscription itself is made server-side - QTickAPI's
  // PaymentGatewayBaseService.initiateBillPayment already calls
  // webSocketNotificationService.subscribeToBill(bizId, billId) for the logged-in user
  // as soon as the payment is initiated (our WS server only accepts subscribe calls from
  // QTickAPI, not directly from the browser). The webhook's eventual PAYMENT_UPDATE push
  // then arrives on this same per-user queue - the one NotificationsClient.tsx already
  // uses - so we just need to be listening on it and pick out the message for this bill.
  useEffect(() => {
    if (wsStatus !== "connected") return;

    subscribe("/user/queue/notifications");
    return () => unsubscribe("/user/queue/notifications");
  }, [wsStatus, subscribe, unsubscribe]);

  useEffect(() => {
    if (!booking.billHash || (status !== "loading" && status !== "awaiting")) return;

    /*
      Matched on the bill id from the opened transaction, not on the hash from the route.

      NotificationMessage carries no topic of its own - everything for this user arrives on the
      same /user/queue/notifications channel - so the message for this payment is picked out by
      id. The push only ever carries the id; comparing it against the hash matches nothing, and
      does so silently, because the payload is untyped.
    */
    const update = messages.find(
      (m) =>
        m.type === "PAYMENT_UPDATE" &&
        transaction?.billId != null &&
        m.data?.billId === transaction.billId,
    );
    if (!update) return;

    const paymentStatus = update.data?.paymentStatus as string | undefined;
    if (paymentStatus === "SU") {
      setStatus("succeeded");
    } else if (isTerminalFailureCode(paymentStatus)) {
      setStatus("failed");
    }
  }, [messages, booking.billHash, status, transaction?.billId]);

  // The WS push above is still the primary signal; this covers the customer who switches away
  // to pay (opening the gateway link in another tab or app) and comes back, in case the push
  // landed while this tab's socket was backgrounded or reconnecting.
  useEffect(() => {
    if (!isOpen) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;

      const txn = transactionRef.current;
      if (!txn) return;

      readStatus(txn.paymentRequestId);
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [isOpen, readStatus]);

  /*
    The backstop for a push that never arrives - see [PENDING_POLL_INTERVAL_MS].

    Runs while this tab is visible, which is the opposite of a mistake: the case it exists for
    is a QR paid from another device, where this tab never stops being visible. The hidden case
    is left to the tab-focus re-check above, so a spell in a banking app does not come back to a
    burst of queued requests.

    `applyTransaction` only ever moves to a terminal state, so a tick that finds the payment
    still open changes nothing on screen - the customer keeps their QR and their timer.
  */
  useEffect(() => {
    if (!isOpen) return;
    if (status !== "awaiting") return;

    const paymentRequestId = transaction?.paymentRequestId;
    if (!paymentRequestId) return;

    const startedAt = Date.now();

    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;

      // On the ref as well as the effect's dependency: a tick firing in the same frame as a
      // settling push must not go asking about a payment that is already done with.
      if (statusRef.current !== "awaiting") return;

      if (Date.now() - startedAt > PENDING_POLL_TIMEOUT_MS) {
        window.clearInterval(timer);
        return;
      }

      readStatus(paymentRequestId);
    }, PENDING_POLL_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isOpen, status, transaction?.paymentRequestId, readStatus]);

  const handleCancelPayment = async () => {
    if (!transaction || isCancelling) return;

    setIsCancelling(true);
    try {
      await PaymentService.cancelGatewayPayment(transaction.paymentRequestId);
      setStatus("cancelled");
    } catch (err: any) {
      setErrorMessage(err?.message || "Unable to cancel payment");
    } finally {
      setIsCancelling(false);
    }
  };

  if (!isOpen) return null;

  const headerBg = colorScheme?.primary ?? AppColor.primary;
  const headerText = colorScheme?.onPrimary ?? AppColor.white;
  const btnVars = {
    "--bg-color": colorScheme?.primary ?? AppColor.primary,
    "--text-color": colorScheme?.onPrimary ?? AppColor.white,
    "--bg-hover-color": colorScheme?.primaryLight ?? AppColor.primaryBase,
  } as React.CSSProperties;
  const btnClassName =
    "bg-[var(--bg-color)] text-[var(--text-color)] hover:bg-[var(--bg-hover-color)]";

  return (
    <Dialog open={true}>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <div className="relative w-full max-w-md max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col">
          <div
            className="p-5 shrink-0"
            style={{ backgroundColor: headerBg, color: headerText }}
          >
            {status === "succeeded" ||
            status === "failed" ||
            status === "cancelled" ||
            status === "error" ? (
              <>
                <div className="flex items-center justify-center mb-3">
                  <div className="p-3 rounded-full bg-white/20">
                    {status === "succeeded" ? (
                      <CheckCircle className="w-10 h-10" />
                    ) : (
                      <XCircle className="w-10 h-10" />
                    )}
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-center">
                  {status === "succeeded"
                    ? "Payment Successful!"
                    : status === "failed"
                      ? "Payment Failed"
                      : status === "cancelled"
                        ? "Payment Cancelled"
                        : "Something Went Wrong"}
                </h2>
                <p className="text-center mt-1 opacity-90">
                  {status === "succeeded"
                    ? "Your booking is now confirmed."
                    : status === "failed"
                      ? "Your booking has been cancelled."
                      : status === "cancelled"
                        ? "Your booking has been cancelled."
                        : errorMessage}
                </p>
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold text-center">
                  Scan &amp; Pay
                </h2>
                <p className="text-center text-sm mt-1 opacity-90">
                  {booking.bizInfo?.name
                    ? `To confirm your booking with ${booking.bizInfo.name}`
                    : "To confirm your booking"}
                </p>
                {transaction && (
                  <p className="text-center text-3xl font-bold mt-3">
                    {transaction.currency} {transaction.amount.toFixed(2)}
                  </p>
                )}
              </>
            )}
          </div>

          <div className="p-6 space-y-4 bg-gray-50 overflow-y-auto flex-1 flex flex-col items-center justify-center">
            {(status === "loading" || status === "awaiting") && (
              <>
                <div className="relative w-52 h-52 rounded-2xl overflow-hidden border-4 border-white shadow-md bg-white flex items-center justify-center">
                  {transaction?.qrImageBase64 ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`data:image/png;base64,${transaction.qrImageBase64}`}
                      alt="Payment QR code"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-gray-300">
                      <QrCode className="w-16 h-16 animate-pulse" />
                    </div>
                  )}
                </div>

                <p className="text-sm text-gray-600 text-center">
                  Scan with any UPI app to pay instantly
                </p>

                <div className="w-full flex items-center gap-3 text-gray-400 text-xs">
                  <div className="flex-1 h-px bg-gray-200" />
                  OR
                  <div className="flex-1 h-px bg-gray-200" />
                </div>

                {transaction?.qrPayload && (
                  <a
                    href={transaction.qrPayload}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={btnVars}
                    className={`w-full flex items-center justify-center gap-2 py-3 ${btnClassName} font-semibold rounded-xl transition btn-shimmer btn-border-remove`}
                  >
                    <ExternalLink className="w-5 h-5" />
                    Pay via UPI apps, Card or Netbanking
                  </a>
                )}

                <div className="flex items-center gap-2 text-gray-500 text-sm">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {status === "loading"
                    ? "Preparing payment..."
                    : "Waiting for payment confirmation..."}
                </div>

                {status === "awaiting" && transaction && (
                  <button
                    type="button"
                    onClick={handleCancelPayment}
                    disabled={isCancelling}
                    className="text-sm text-gray-500 underline disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isCancelling ? "Cancelling..." : "Cancel payment"}
                  </button>
                )}
              </>
            )}

            {status === "succeeded" && (
              <div className="w-full space-y-5">
                <div className="flex items-center gap-4">
                  <div className="relative w-16 h-16 rounded-full overflow-hidden border-4 border-white shadow-md shrink-0">
                    <Image
                      src={booking.bizInfo.logo}
                      alt={booking.bizInfo.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">
                      {booking.bizInfo.name}
                    </h3>
                    <p className="text-sm text-gray-600 flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {booking.bizInfo.landmark}
                    </p>
                  </div>
                </div>

                <div className="border-t pt-5 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Calendar className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Date</p>
                        <p className="font-medium">{booking.date}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Clock className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Time</p>
                        <p className="font-medium">{booking.time}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Scissors className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-gray-500">Services</p>
                      <ul className="mt-2 space-y-2 overflow-y-auto">
                        {booking.items.map((s, i) => (
                          <li
                            key={i}
                            className="flex items-center gap-2 text-gray-700"
                          >
                            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />
                            <span className="font-medium">{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {status === "failed" && (
              <p className="text-center text-gray-700">
                We didn&apos;t receive your payment in time, so we released
                your slot. You can try booking again.
              </p>
            )}

            {status === "cancelled" && (
              <p className="text-center text-gray-700">
                You cancelled the payment, so we released your slot. You can
                try booking again.
              </p>
            )}

            {status === "error" && (
              <p className="text-center text-gray-700">
                {errorMessage ||
                  "We couldn't start the payment. Please try again."}
              </p>
            )}
          </div>

          <div className="p-2 bg-gray-50 shrink-0">
            <button
              onClick={() => {
                if (status === "succeeded") {
                  onPaid();
                } else {
                  onClose();
                }
              }}
              disabled={status === "loading" || status === "awaiting"}
              style={btnVars}
              className={`w-full py-3 ${btnClassName} font-semibold rounded-xl transition btn-shimmer btn-border-remove disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {status === "succeeded"
                ? "Done"
                : status === "loading" || status === "awaiting"
                  ? "Waiting for payment..."
                  : "Close"}
            </button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
