"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Lock,
  XCircle,
} from "lucide-react";
import { load } from "@cashfreepayments/cashfree-js";
import {
  isHitPayOverlayPresent,
  openHitPayCheckout,
} from "@/lib/services/hitpayDropIn";
import { PaymentTransactionDto } from "@/types/PaymentDto";
import { PaymentService } from "@/lib/services/PaymentService";
import { getMiniUserProfile } from "@/lib/services/clientApi";
import { useStomp } from "@/hooks/useStomp";
import { useRouter } from "next/navigation";
import BookingConfirmationDialog from "@/app/(routes)/[slug]/components/BookingConfirmationDialog";
import PaymentExitDialog from "./PaymentExitDialog";
import PaymentCancelledDialog from "./PaymentCancelledDialog";
import PaymentFailedDialog from "./PaymentFailedDialog";
import CashfreeMethodsCheckout from "./CashfreeMethodsCheckout";
import { ColorScheme } from "@/types/BizInfo";
import {
  clearOpenPayment,
  clearPendingBookingConfirmation,
  markPaymentFlowStart,
  markPaymentPageSpent,
  readOpenPayment,
  readPendingBookingConfirmation,
  readPaymentFlowStart,
  readSpentPaymentPage,
  saveOpenPayment,
  type PendingBookingConfirmation,
} from "@/lib/utils/pendingBookingConfirmation";

const WS_URL = `${process.env.NEXT_PUBLIC_WS_BASE_URL ?? "http://localhost:8086"}/ws`;

/**
 * Cashfree's embedded checkout lays itself out on a fixed ~765px canvas and ignores any width
 * we force on it. Rather than fight that, we render it at its intrinsic width and scale the
 * whole thing down to whatever width our card actually has.
 */
const CHECKOUT_INTRINSIC_WIDTH = 765;

/**
 * Everything that has to stay visible around the widget: the back row above it, the card's
 * bottom padding and the page's own bottom padding. Subtracted from the window so the widget
 * can take the rest without pushing those off-screen.
 */
const CHECKOUT_BOTTOM_CHROME = 56;

/**
 * Floor for the widget. On a screen too short to show the full options list this is what the
 * iframe gets anyway, and the *page* scrolls to reach the rest - which is far better than the
 * iframe scrolling internally, because the customer can see there is more below.
 *
 * Sized to the tallest state of Cashfree's own canvas (the net-banking bank list), so in
 * practice the widget never needs its own scrollbar.
 */
const CHECKOUT_MIN_HEIGHT = 900;

/**
 * `preparing` covers opening the order and mounting the widget; `awaiting` is the customer
 * choosing a method and paying; `verifying` is the window between the widget resolving and
 * our server confirming the outcome with Cashfree. The last four are terminal.
 */
type PaymentStatus =
  | "preparing"
  | "awaiting"
  | "verifying"
  | "succeeded"
  | "failed"
  | "cancelled"
  | "error";

/**
 * A booking status that is not "awaiting the business's approval".
 *
 * BookingConfirmationDialog decides its whole tone from the booking's status, so this is what
 * tells it the booking is settled. QUEUED is the status the server itself moves a paid booking
 * to (or BOOKED, depending on the day's resource) - either reads as confirmed to the dialog,
 * and it never shows the value.
 */
const CONFIRMED_BOOKING_STATUS = "QU";

const TERMINAL_FAILURE_CODES = ["FA", "CA", "EX"];

/** Settled one way or the other - nothing left to pay, nothing to resume. */
const isTerminalStatus = (status: string) =>
  status === "SU" || TERMINAL_FAILURE_CODES.includes(status);

/**
 * How often the back-button guard re-pushes its sentinel history entry (see the effect that
 * uses it). Short enough that a customer can't out-click it between two steps of the gateway
 * iframe, long enough not to churn the history stack - which browsers cap at ~50 entries
 * anyway, and which this page always leaves by `replace` rather than by unwinding.
 */
const REARM_INTERVAL_MS = 1000;

/**
 * How often a pending payment is re-read from our own server while the customer waits.
 *
 * The WS push and the gateway SDK's own callbacks are both faster than this, and on a desktop
 * browser one of them always arrives - which is exactly why this was missing and why the bug
 * only ever showed on a phone. On mobile neither is reliable:
 *
 * - A UPI collect (and every method that authenticates elsewhere) takes the page away and
 *   brings it back as a fresh load, so the `pay()` promise that would have called
 *   `onAttemptFinished` is gone with the document that made it.
 * - The customer approves the request in their UPI app, so this tab is backgrounded for the
 *   whole of it. The OS freezes or drops the socket, and a `/user/queue` push delivered while
 *   nothing is subscribed is not replayed when the connection comes back.
 *
 * That left a settled payment with nobody to tell the page about it: the customer saw their
 * bank confirm the debit and this page still asking them to pay. The visibility re-check below
 * covers the return from another app, but not the case the fresh load lands *before* the
 * webhook does - a second or two is enough - and not a payment approved without ever leaving
 * the tab hidden.
 *
 * Six seconds because the status endpoint actively re-checks with the gateway rather than
 * reading our own row, so each tick is a call to Cashfree's Get Order API.
 */
const PENDING_POLL_INTERVAL_MS = 6000;

/**
 * How long that poll keeps asking.
 *
 * Comfortably past the gateway's own window for a collect request (Cashfree expires a UPI
 * collect well inside this), so it stops because the payment is settled or dead rather than
 * because it ran out of patience. A page left open past it still has the push and the
 * visibility re-check.
 */
const PENDING_POLL_TIMEOUT_MS = 15 * 60 * 1000;

/** Keyed by PaymentGateway.dbVal, so the footer names whoever actually took the payment. */
const GATEWAY_LABELS: Record<string, string> = {
  CFR: "Secured by Cashfree Payments",
  HTP: "Secured by HitPay",
  NET: "Secured by NETS",
};

/** Falls back to the raw ISO code, so an unmapped currency still renders sensibly. */
const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: "₹",
  SGD: "S$",
  USD: "$",
};

/**
 * The gateway's hosted payment page, if the response carries one anywhere.
 *
 * `checkoutUrl` is the field that means this. `qrPayload` is the fallback: on Cashfree's
 * link flow it has always held `link_url` - a real checkout page - and the same value only
 * moved to its own field recently. Reading both means the page still works against an API
 * that predates `checkoutUrl`, instead of dead-ending on a response it can't interpret.
 *
 * Guarded by the http(s) check because `qrPayload` is NOT a URL on the other gateways -
 * HitPay's is a PayNow QR payload and NETS's is its own QR string. Navigating to either
 * would be nonsense.
 */
function resolveHostedCheckoutUrl(
  transaction: PaymentTransactionDto,
): string | undefined {
  if (transaction.checkoutUrl) return transaction.checkoutUrl;

  const payload = transaction.qrPayload;
  return payload && /^https?:\/\//i.test(payload) ? payload : undefined;
}

interface BookingPaymentClientProps {
  billHash: string;
}

export default function BookingPaymentClient({
  billHash,
}: BookingPaymentClientProps) {
  const [status, setStatus] = useState<PaymentStatus>("preparing");

  const [session, setSession] = useState<PaymentTransactionDto | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>();

  /*
    Why the payment failed, in Cashfree's words, when they gave any.

    Held apart from `errorMessage`, which means "this page could not do its job" and renders as
    "Something went wrong". A declined card is not that: the page worked, the payment didn't,
    and the two need different words. Optional throughout - a failure with no stated reason
    still shows the failure.
  */
  const [failureReason, setFailureReason] = useState<string>();

  /**
   * Bumped to re-run the initiate effect after a decline. See [retryPayment] - it exists only
   * to give that effect something to depend on, since the retry is otherwise identical to the
   * first attempt.
   */
  const [attempt, setAttempt] = useState(0);
  const [isCancelling, setIsCancelling] = useState(false);

  /**
   * Open once a payment has been cancelled from the failure dialog, where the customer asked to
   * stop the payment rather than to leave. The back-button path never sets it - it leaves.
   */
  const [cancelledDialogOpen, setCancelledDialogOpen] = useState(false);

  /**
   * True once HitPay's overlay is known not to be on screen - it closed, or it never rendered
   * at all. The waiting panel tells the customer to finish in "the secure checkout window";
   * with no such window that message strands them, so this switches the card to something
   * they can act on.
   */
  const [isOverlayDismissed, setIsOverlayDismissed] = useState(false);

  // The booking's own details, parked by the booking flow on its way here. Only read once
  // the payment settles - see the effect below.
  const [confirmation, setConfirmation] =
    useState<PendingBookingConfirmation | null>(null);

  // Survives the StrictMode double-run of the effect that reads it - see there for why.
  const confirmationRef = useRef<PendingBookingConfirmation | null>(null);

  /**
   * The business's colours, read from the same hand-off as the confirmation but on mount and
   * without consuming it - the whole page is themed from the first paint, not just the
   * success screen. Undefined (customer arrived by URL, or storage blocked) falls back to the
   * app palette inside each themed component.
   */
  const [colorScheme, setColorScheme] = useState<ColorScheme | undefined>();

  /** Where "Done"/leaving goes back to. Same source, same reason as `colorScheme`. */
  const [slugName, setSlugName] = useState<string | undefined>();

  /**
   * Who is being paid, for the checkout's merchant band. Same hand-off, same reason as
   * `colorScheme` - it is wanted on the first paint, not once the payment settles.
   */
  const [merchant, setMerchant] = useState<{ name?: string; logo?: string }>({});
  const [customerPhone, setCustomerPhone] = useState<string>();

  /**
   * Open while the customer is being asked whether to abandon an unpaid payment. Reached from
   * the browser's back button, and from the "Cancel" button - which sits beside the embedded
   * checkout's pay button, or at the foot of the card for the checkouts that have no pay
   * button of ours. Both open this rather than cancelling outright, which is what stops a
   * mis-tap on a live checkout from throwing a payment away.
   */
  const [exitPromptOpen, setExitPromptOpen] = useState(false);

  // Read by the guard's re-arm timer, which must see the current value without being torn
  // down and rebuilt (and re-arming immediately) every time the prompt opens or closes.
  const exitPromptOpenRef = useRef(exitPromptOpen);
  exitPromptOpenRef.current = exitPromptOpen;

  // Set the moment we decide to actually leave, so the history guard below stops re-arming
  // and lets the navigation through.
  const leavingRef = useRef(false);

  /**
   * The customer may now be paying, so this page must stop cancelling behind their back.
   *
   * Read only by the unload listener, to tell a customer leaving from a customer being taken
   * away *by the payment* - 3-D Secure, a bank page, or a UPI app. Those look identical to the
   * browser, and cancelling the second kills a payment the customer is in the middle of making.
   *
   * Set when a QR is revealed as well as when the pay button is pressed, and that case is the
   * one that caught us: a QR is paid from another app or another device, so `pagehide` fires
   * with nothing submitted from this page's point of view. The payment succeeded, the beacon
   * cancelled it anyway, and the customer came back to a page that had marked itself spent and
   * bounced them to the business page without a confirmation.
   *
   * Never reset: past this point the ordinary paths - the exit prompt, the failure dialog -
   * still cancel on request, which is the only way it should now happen.
   */
  const attemptSubmittedRef = useRef(false);

  // How many sentinel entries the back guard has pushed, so leaving can step over all of them.
  const sentinelCountRef = useRef(0);

  const router = useRouter();

  const checkoutContainerRef = useRef<HTMLDivElement | null>(null);
  const checkoutViewportRef = useRef<HTMLDivElement | null>(null);

  // Downscale factor applied to the fixed-width checkout canvas, and the height that canvas
  // ends up needing once scaled. Both are measured, never guessed - the widget grows and
  // shrinks as the customer switches between UPI, cards and net banking.
  const [checkoutScale, setCheckoutScale] = useState(1);
  const [checkoutHeight, setCheckoutHeight] = useState(0);

  // Guards against React 18 StrictMode double-invoking the setup effect in development,
  // which would otherwise open two payment requests for the same bill.
  const startedRef = useRef(false);

  // Read by the WS handler and the visibility handler, both of which need the current
  // transaction without being re-created (and re-subscribed) whenever `session` changes.
  const sessionRef = useRef<PaymentTransactionDto | null>(null);
  sessionRef.current = session;

  const statusRef = useRef<PaymentStatus>(status);
  statusRef.current = status;

  // Read from inside the start effect, which is created once on mount and would otherwise
  // close over the `slugName` of that first render - before the hand-off has been read.
  const slugNameRef = useRef<string | undefined>(undefined);
  slugNameRef.current = slugName;

  const { status: wsStatus, messages, subscribe, unsubscribe } = useStomp(WS_URL);

  /**
   * How a settled transaction becomes a screen. The one mapping, shared by every path that
   * can learn an outcome: the status endpoint, the resume check on mount, the initiate
   * response, and the webhook's WS push.
   *
   * Shared because it was not, and the gap was silent. Only the status-endpoint path knew
   * that a failure carries a reason and that `EX` is its own screen; the resume check knew
   * `SU` and "still payable" and treated everything else as "open a fresh payment". A
   * Cashfree components failure redirects to `returnUrl`, so the page remounts into exactly
   * that gap - by then the webhook has settled the transaction to `FA`, the fresh initiate is
   * refused, and the catch below
   * carries the customer off to the business page. A declined card ended with the checkout
   * vanishing and nothing said.
   *
   * Returns true when the transaction was settled and the caller has nothing left to do.
   */
  const applySettledStatus = useCallback(
    /*
      Typed to the two fields an outcome is made of rather than to the whole DTO, because the
      WS push is not one: it is a notification payload carrying the same status and reason.
      Narrowing here is what lets it share this mapping without being cast into a shape it
      does not have.
    */
    (transaction: {
      status?: string;
      statusReason?: string;
    }): boolean => {
      const code = transaction.status;
      if (!code) return false;

      if (code === "SU") {
        setStatus("succeeded");
        return true;
      }

      /*
        No expiry branch, and no expiry dialog.

        We no longer send `order_expiry_time`, so nothing on our side sets a deadline - but the
        code can still arrive: Cashfree applies a default of its own to an order left open long
        enough, and HitPay reports expired payment requests the same way. Swallowing it would
        leave the customer on a checkout that silently refuses to work, so it is reported as a
        failure instead.

        Which is also the more useful thing to say. A dead order is not retryable, but the
        failure dialog's "Try again" opens a *fresh* payment - an expired transaction is
        terminal, so findReusablePayment will not reopen it - and that is exactly what the
        customer needs. The old dialog offered only "Choose another slot", which threw away a
        booking that was never actually lost.
      */

      if (TERMINAL_FAILURE_CODES.includes(code)) {
        // The gateway's own explanation when the server captured one - "The transaction was
        // cancelled by the cardholder", and the like. Absent for the gateways that don't
        // report a reason, which the dialog handles.
        setFailureReason(transaction.statusReason);
        setStatus("failed");
        return true;
      }

      return false;
    },
    [],
  );

  /**
   * The single place a payment is declared settled, for every gateway.
   *
   * Cashfree embedded orders are re-read from Cashfree's Get Order API, which is the only
   * thing allowed to settle a bill - the checkout widget's own result merely signals that
   * the attempt finished, never that it succeeded. QR gateways (HitPay/NETS) have no order
   * to verify, so they read back the transaction the webhook (or, for NETS, an active
   * re-check) has already updated server-side.
   */
  /*
    One status read at a time.

    Three things now ask for one - the SDK callbacks, the return-from-another-app re-check and
    the pending poll - and on the way back from a UPI app they can all land within a frame of
    each other. Overlapping reads are not just wasted calls on an endpoint that re-checks with
    the gateway: they resolve in whatever order the network gives them, so an older answer can
    land last and write `awaiting` over a payment a newer one had already settled.

    Also what makes the poll safe to run during `verifying`: a tick that arrives while the
    verify is genuinely in flight is dropped here rather than stacking another request behind
    it, so the poll only ever acts once that request is gone.
  */
  const refreshInFlightRef = useRef(false);

  const refreshStatus = useCallback(
    async (transaction: PaymentTransactionDto, showVerifying: boolean) => {
      if (refreshInFlightRef.current) return;
      refreshInFlightRef.current = true;

      if (showVerifying) setStatus("verifying");

      try {
        // One call for every gateway. The status endpoint actively re-checks with the
        // gateway when the transaction is still open - Cashfree's Get Order API, NETS's
        // own re-check - so this settles the bill rather than merely reporting on it.
        const settled = await PaymentService.getGatewayPaymentStatus(
          transaction.paymentRequestId,
        );

        if (!applySettledStatus(settled)) {
          // Still pending - the customer may be mid-payment. The webhook will settle it and
          // reach us over the WS push, so stay on the waiting screen. Declaring failure here
          // would strand a payment the customer just made.
          setStatus("awaiting");
        }
      } catch (err) {
        // Every retry failed. The webhook is the backstop, so don't claim failure - tell the
        // customer we're still confirming and let the WS push resolve it.
        console.error("Could not confirm payment status:", err);
        setErrorMessage(
          "We're still confirming your payment with the bank. Do not pay again - this page will update automatically.",
        );
        setStatus("awaiting");
      } finally {
        /*
          Cleared on every path, including the abandoned-read one, or the guard above would
          latch and silence the poll permanently - which would be worse than the bug it is
          there to fix. This is why the read has a deadline: without one there is a path where
          this `finally` never runs.
        */
        refreshInFlightRef.current = false;
      }
    },
    [applySettledStatus],
  );

  /**
   * Keeps the widget fitted to the card.
   *
   * The viewport div is the box we control (it takes our available width); the canvas div is
   * what the SDK mounts into and is pinned at the widget's intrinsic width. We scale the
   * canvas to fit the viewport and then give the viewport the resulting visual height, since
   * a CSS transform doesn't affect layout - without that the card would keep the unscaled
   * height and leave a gap under the widget.
   */
  useEffect(() => {
    const viewport = checkoutViewportRef.current;
    const canvas = checkoutContainerRef.current;
    if (!viewport || !canvas) return;

    const measure = () => {
      const availableWidth = viewport.clientWidth;

      // Only ever scale down - a 765px widget stretched across a wide desktop card would
      // just look blurry.
      const scale =
        availableWidth > 0
          ? Math.min(1, availableWidth / CHECKOUT_INTRINSIC_WIDTH)
          : 1;
      setCheckoutScale(scale);

      /*
        The SDK sizes its iframe to a height of its own choosing, which is routinely shorter
        than the room this page has - so the customer ends up scrolling inside the iframe to
        reach the payment options while empty card sits below it. We can't read the iframe's
        content height (cross-origin), but we can hand it every pixel we have, which is what
        removes the inner scrollbar in practice.

        The height is set in the canvas's own unscaled units, since the transform shrinks
        whatever we set by `scale`.
      */
      const iframe = canvas.querySelector("iframe");
      if (iframe) {
        const spaceBelowViewport = Math.max(
          0,
          window.innerHeight -
            viewport.getBoundingClientRect().top -
            CHECKOUT_BOTTOM_CHROME,
        );

        const targetHeight = Math.max(
          CHECKOUT_MIN_HEIGHT,
          spaceBelowViewport / scale,
        );
        const next = `${Math.round(targetHeight)}px`;

        /*
          The height has to be forced three ways, because the SDK sets it every one of them
          and a plain `style.height =` simply loses:
            - the `height` HTML attribute, which is what the SDK writes on mount;
            - an `!important` inline style, to beat the SDK's own stylesheet rules;
            - the same treatment on every wrapper div between our canvas and the iframe, since
              a short wrapper clips a tall iframe no matter how tall the iframe is.

          Each write is guarded - assigning unconditionally inside the observer callbacks
          feeds straight back into them and loops.
        */
        const stretch = (el: HTMLElement) => {
          if (el.style.height !== next) {
            el.style.setProperty("height", next, "important");
          }
          if (el.style.maxHeight !== "none") {
            el.style.setProperty("max-height", "none", "important");
          }
        };

        if (iframe.getAttribute("height") !== String(Math.round(targetHeight))) {
          iframe.setAttribute("height", String(Math.round(targetHeight)));
        }
        stretch(iframe);

        // Walk back up from the iframe to our canvas, stretching everything the SDK put in
        // between. `canvas` itself is left alone - its height is ours to measure.
        let parent = iframe.parentElement;
        while (parent && parent !== canvas) {
          stretch(parent);
          parent = parent.parentElement;
        }
      }

      setCheckoutHeight(canvas.scrollHeight);
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(canvas);

    // The iframe is injected asynchronously, well after this effect runs, and that insertion
    // is the moment the height override first has something to apply to.
    const mountObserver = new MutationObserver(measure);
    mountObserver.observe(canvas, { childList: true, subtree: true });

    window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      mountObserver.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // Opens the payment request and mounts the checkout. Re-runs on [attempt] - see retryPayment.
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    /*
      This page has already been paid and acknowledged in this session, so a mount can only be
      a back-press onto a stale history entry. Leave before touching the server: initiating
      would open a payment request only to have the server hand back the settled one.
    */
    /*
      Checked on `spent` itself rather than on its slug, because the slug is only how we leave -
      it is not what makes the page spent. A cancelled or expired payment has had its bill
      deleted server-side, so initiating here answers "Bill record not found" and strands the
      customer on an error for a booking they had already let go.
    */
    /*
      Where this flow began in the tab's history, recorded before anything can add to it.

      Written on every mount but kept only the first time, so the round trips through a hosted
      gateway page - which remount this component - do not move the mark forward past the very
      entries it exists to account for.
    */
    markPaymentFlowStart(billHash);

    const spent = readSpentPaymentPage(billHash);
    if (spent) {
      if (spent.slugName) {
        router.replace(`/${spent.slugName}`);
      } else {
        // Arrived by URL, so there is nowhere of ours to go - but still nothing to initiate.
        window.history.back();
      }
      return;
    }

    let disposed = false;

    const start = async () => {
      try {
        /*
          Fetched before the resume branch below, not after it, and that ordering is the whole
          point.

          The wallet and card flows leave this page and come back, which lands on the resume
          branch - and that branch used to return before the profile was ever read. The Cashfree
          method chooser initialises its phone field from `customerPhone`, so coming back from a
          failed wallet payment left that field empty, which disables the wallet list behind
          "Enter your mobile number, then choose a wallet". The customer had just been sent to
          their wallet with that very number.

          It only ever showed on the failure path, because a payment that succeeded is terminal
          and leaves through the SU branch instead - a failed one is still payable, so it
          resumes.

          Best-effort on both paths: the payment works without it, it only saves retyping.
        */
        const currentProfile = await getMiniUserProfile().catch(() => null);
        if (disposed) return;

        // Bare 10 digits - the profile stores it with a country code (918438284524) and the
        // wallet field wants the national number.
        setCustomerPhone(currentProfile?.phone?.replace(/\D/g, "").slice(-10));

        /*
          Resume the payment this page already opened, rather than opening another.

          This page mounts more than once per booking - the round trip through a gateway's
          hosted checkout is a full navigation away and back, and a refresh does it too - and
          each mount used to initiate afresh, leaving another live payment request against the
          same bill behind it.

          The remembered payment is checked against the server before being trusted: it may
          have been paid on the hosted page (the customer is coming back *because* they paid),
          or cancelled. Only a still-open one is mounted, and that check is a status read, not
          an initiate - it opens nothing.
        */
        const remembered = readOpenPayment(billHash) as PaymentTransactionDto | null;

        if (remembered?.paymentRequestId) {
          const current = await PaymentService.getGatewayPaymentStatus(
            remembered.paymentRequestId,
          ).catch(() => null);
          if (disposed) return;

          if (current && !isTerminalStatus(current.status)) {
            // Still payable: mount the same payment, with the checkout details from when it
            // was opened (the status response carries the status, not the handles).
            setSession(remembered);
            setStatus("awaiting");
            await mountCheckout(remembered);
            return;
          }

          /*
            Settled while we were away - but only two of those outcomes are this visit's
            business, and reporting all of them was a bug.

            SUCCEEDED and FAILED belong to an attempt the customer just made. On the Cashfree
            components checkout a decline arrives exactly this way: `pay()` redirects to
            `returnUrl`, so the failure reaches us as a remount rather than as a callback, and
            the order is still ACTIVE and payable behind it. Those are shown.

            EXPIRED and CANCELLED are not. They describe an order that died in some earlier
            visit - one Cashfree timed out, or one the customer cancelled themselves - and the
            handle for it sits in storage until something clears it. Reporting those greeted a
            customer who had just opened the page with "Payment time expired" for a payment
            they had not made and a window they had never seen. There is nothing to retry and
            nothing to tell them: the order is dead, so it is discarded and a fresh one opened,
            which is what this path did before it learned to report outcomes at all.
          */
          if (current && (current.status === "SU" || current.status === "FA")) {
            setSession(current);
            applySettledStatus(current);
            return;
          }

          // Dead or unreadable - either way it cannot be resumed, so fall through and open a
          // fresh one.
          clearOpenPayment(billHash);
        }

        // Gateway-agnostic: the backend dispatches on the business's pgwChannel and answers
        // with either an in-page checkout (`presentation: "ORDER"` plus a `checkout` block)
        // or a QR. Asking for ORDER only says "this client can host one" - which gateways
        // can actually deliver it is the server's call, and it tells us what it chose.
        const transaction = await PaymentService.initiateGatewayPayment({
          billHash,
          // A preference: this page can host a widget. Gateways without one answer with a
          // link, and `presentation` on the response says which we got.
          mode: "ORDER",
          customerName: currentProfile?.name,
          customerEmail: currentProfile?.email,
          customerPhone: currentProfile?.phone,
          redirectUrl:
            typeof window !== "undefined" ? window.location.href : undefined,
        });
        if (disposed) return;

        setSession(transaction);

        /*
          The payment is already settled, so there is nothing to mount.

          This is the normal way back from a hosted checkout: the gateway redirects here, the
          page mounts, and the server answers initiate with the payment that already succeeded
          rather than opening a second one. A refresh or a second tab lands here too. Mounting
          a checkout over a paid bill would ask the customer to pay again.
        */
        if (transaction.status === "SU") {
          /*
            Paid *and* already acknowledged: this is a back-press onto a spent payment page,
            not an arrival. Send them on rather than replaying a confirmation for a booking
            they finished minutes ago.

            `replace`, so the stale entry is consumed rather than added to - press back again
            and you go further back, instead of bouncing between the two pages. This is the
            only workable answer to that history: the gateway's hosted checkout adds entries
            of its own on the way back, and none of them can be removed.
          */
          const spent = readSpentPaymentPage(billHash);
          if (spent?.slugName) {
            router.replace(`/${spent.slugName}`);
            return;
          }

          setStatus("succeeded");
          return;
        }

        // Settled against us rather than paid - the same three outcomes, with the reason and
        // the expiry/failure split the status endpoint has always made and this path did not.
        if (applySettledStatus(transaction)) return;

        // Remembered before mounting, since mounting can navigate away (a hosted checkout, or
        // Cashfree's in-app-browser redirect) and the way back is a fresh page load.
        saveOpenPayment(billHash, transaction);

        setStatus("awaiting");

        await mountCheckout(transaction);
      } catch (err: unknown) {
        if (disposed) return;

        /*
          The bill this payment belonged to is gone.

          No longer reachable by cancelling or by a failed payment - neither touches the bill
          now - so this is the genuinely deleted case: a bill removed by staff, or a booking
          taken away on the business's side. Rare, and nothing the customer can act on from a
          checkout.

          Marked spent so the next mount stops before initiating rather than making this round
          trip again, and reported as a warning rather than an error: there is nothing left to
          pay for, which is not the same as something having gone wrong.
        */
        if ((err as { code?: string })?.code === "bill_not_found") {
          markPaymentPageSpent(billHash, slugNameRef.current);
        }

        /*
          Failing to *start* a payment is not the same as failing to take one, and this page
          reaches here most often after a payment that already succeeded: the customer pays on
          the gateway's page, comes back, and the storage that remembered the payment is gone -
          a bank app returns into a different webview, or the tab was reopened. With nothing to
          resume the page initiates afresh, and the server refuses because the bill has already
          been settled. The customer is then told "Something went wrong" about money that was
          taken correctly, which is the worst thing this page can say.

          The business page is where they were heading anyway, and it can state the booking's
          real state, so send them there rather than leaving them on a payment page that has
          nothing left to do. Their booking is intact either way - only this page's ability to
          re-open a payment was lost.

          Requires the hand-off to have named a business. Without it there is nowhere to send
          them, so the error stands - a page that says something is better than one that
          silently goes nowhere.
        */
        const destination =
          readSpentPaymentPage(billHash)?.slugName ??
          readPendingBookingConfirmation(billHash)?.slugName ??
          slugNameRef.current;

        if (destination) {
          console.warn(
            "Could not start the payment; continuing to the business page",
            err,
          );
          router.replace(`/${destination}`);
          return;
        }

        const message =
          err instanceof Error ? err.message : "Unable to start the payment";
        setErrorMessage(message);
        setStatus("error");
      }
    };

    /** Puts the gateway's checkout in front of the customer, for a new or resumed payment. */
    const mountCheckout = async (transaction: PaymentTransactionDto) => {
      const checkout = transaction.checkout;

      if (transaction.presentation !== "ORDER" || !checkout) {
          /*
            No in-page checkout available. This page is the customer's own browser, so a QR
            makes no sense here - they would have to scan their own screen. Send them to the
            gateway's hosted checkout page instead; the QR belongs to the staff in-store flow,
            which shows it to someone else.

            `redirectUrl` was passed at initiate, so the gateway returns them here afterwards.
          */
          const hostedCheckoutUrl = resolveHostedCheckoutUrl(transaction);

          if (hostedCheckoutUrl) {
            console.info(
              "No in-page checkout available; continuing on the gateway's hosted page",
            );
            window.location.assign(hostedCheckoutUrl);
            return;
          }

          // Nothing to mount and nowhere to send them. Rather than fall back to a QR the
          // customer can't use, say so - this is a misconfiguration, not a payment method.
          console.error(
            "Gateway returned neither an in-page checkout nor a checkout URL",
            transaction,
          );
          setErrorMessage(
            "This business's payment method isn't available on the web just yet. Please contact them to complete your booking.",
          );
          setStatus("error");
          return;
        }

        if (checkout.provider === "HTP") {
          /*
            Straight to HitPay's own hosted page. The drop-in below reaches the same place -
            it just puts a PayNow QR in front of the customer first, which on their own phone
            is a screen they can't scan, and the way past it was a "Continue to payment" link
            after dismissing the overlay. Skipping it removes a step and a whole class of
            per-merchant misconfiguration (the default-link credential the overlay needs).

            `redirectUrl` was passed at initiate, so HitPay returns them to this page, which
            re-verifies on mount.
          */
          const hitpayCheckoutUrl = resolveHostedCheckoutUrl(transaction);

          if (hitpayCheckoutUrl) {
            window.location.assign(hitpayCheckoutUrl);
            return;
          }

          if (!checkout.initLink) {
            // The server only sets provider HTP when it has the init link, so this shouldn't
            // happen - but mounting without it would fail silently, and the QR is right there.
            console.error("HitPay checkout returned without an initLink");
            return;
          }

          // HitPay's drop-in is an overlay it owns, so there is nothing to mount into and no
          // promise to await for the result - the callbacks are the only signal. As with
          // Cashfree, none of them are trusted: each one just asks our server what happened.
          await openHitPayCheckout({
            initLink: checkout.initLink,
            paymentRequestId: checkout.handle,
            environment: checkout.environment,
            onSuccess: () => {
              if (!disposed) refreshStatus(transaction, true);
            },
            onClose: () => {
              // Closed without paying, or paid and dismissed - the server decides which.
              // Either way the overlay is gone, so the waiting panel would be a lie: mark it
              // dismissed and let the card offer a way back in. `refreshStatus` moves off
              // `awaiting` on its own if the payment did in fact land.
              if (disposed) return;
              setIsOverlayDismissed(true);
              refreshStatus(transaction, false);
            },
            onError: (error) => {
              console.warn("HitPay drop-in reported an error:", error);
              if (!disposed) refreshStatus(transaction, true);
            },
          });

          /*
            The drop-in reports nothing about whether it rendered - `init` and `toggle` both
            return void, and a default link that resolves to nothing inits just as quietly as
            a good one. So we look for its iframe, and if it never appears we stop pretending
            a checkout window is open and offer HitPay's hosted page instead.

            Long enough to cover a slow overlay on a phone; it only ever fires when there is
            genuinely nothing on screen.
          */
          window.setTimeout(() => {
            if (disposed) return;
            if (isHitPayOverlayPresent()) return;

            console.error(
              "HitPay drop-in did not render an overlay - check the checkoutLink credential " +
                "against Dashboard > Payment Links > Default link",
            );
            setIsOverlayDismissed(true);
          }, 6000);

          return;
        }

        /*
          Cashfree renders from our own method chooser (CashfreeMethodsCheckout), not from the
          drop-in, so there is nothing to mount imperatively here: the session is already in
          state and the render below picks it up. The SDK is loaded by that component, against
          the environment the server minted the session in.
        */
        if (checkout.provider === "CFR") {
          return;
        }

        // Any other gateway that answered with an in-page checkout still uses the drop-in.
        const cashfree = await load({
          mode: checkout.environment === "SANDBOX" ? "sandbox" : "production",
        });
        if (disposed) return;

        if (!cashfree || !checkoutContainerRef.current) {
          throw new Error("Could not load the payment module");
        }

        // checkout() only resolves once the payment attempt finishes, so it can't tell us
        // whether the widget actually rendered. Without this watchdog a failed mount leaves
        // the card completely blank - nothing but the cancel button - with no way for the
        // customer to know anything went wrong.
        const mountWatchdog = window.setTimeout(() => {
          if (disposed) return;
          if ((checkoutContainerRef.current?.childElementCount ?? 0) > 0) return;

          console.error("Cashfree checkout did not render into its container");
          setErrorMessage(
            "The payment window didn't load. Please refresh the page and try again.",
          );
          setStatus("error");
        }, 8000);

        // Passing the container element (rather than "_self"/"_modal") is what renders UPI,
        // cards, net banking and wallets inside our own page instead of navigating away.
        const result = await cashfree
          .checkout({
            paymentSessionId: checkout.handle,
            redirectTarget: checkoutContainerRef.current,
          })
          .finally(() => window.clearTimeout(mountWatchdog));
        if (disposed) return;

        if (result.error) {
          // A closed/abandoned widget surfaces here too, so this isn't necessarily a real
          // failure - ask the server what actually happened rather than assuming.
          console.warn("Cashfree checkout reported an error:", result.error);
          await refreshStatus(transaction, true);
          return;
        }

        if (result.redirect) {
          // In-app browsers can't host the iframe; the SDK has navigated away and we'll be
          // brought back to redirectUrl, where this page re-verifies on mount.
          console.info("Cashfree checkout fell back to a full-page redirect");
          return;
        }

      await refreshStatus(transaction, true);
    };

    start();

    return () => {
      disposed = true;
    };
  }, [billHash, refreshStatus, router, attempt, applySettledStatus]);

  /**
   * Opens a fresh attempt after a decline, without leaving the page.
   *
   * A declined payment ends nothing: no money moved, the booking still holds its slot, and the
   * Cashfree order is still payable - which is exactly why FAILED is excluded from the
   * "settled" checks on the server. So retrying re-runs the initiate effect rather than sending
   * the customer away to start again.
   *
   * The server answers that initiate by reusing this bill's existing row and reopening the same
   * order, so a retry costs no new transaction and - because the reused row carries its
   * original `createdOn` - does not extend the slot hold. The countdown carries on from where
   * the failed attempt left it, which is the behaviour that stops a customer holding a slot
   * indefinitely by failing.
   *
   * `startedRef` is the once-per-mount guard on that effect; releasing it is what lets the
   * bumped [attempt] actually re-run it.
   */
  const retryPayment = useCallback(() => {
    setFailureReason(undefined);
    setErrorMessage(undefined);
    setStatus("preparing");

    // The remembered handle belongs to the attempt that just failed. Clearing it sends the
    // effect straight to initiate, which is where the reuse happens.
    clearOpenPayment(billHash);

    startedRef.current = false;
    setAttempt((previous) => previous + 1);
  }, [billHash]);

  // QTickAPI subscribes this user to the bill topic server-side when the payment is
  // initiated, and the webhook's PAYMENT_UPDATE lands on this same per-user queue.
  useEffect(() => {
    if (wsStatus !== "connected") return;

    subscribe("/user/queue/notifications");
    return () => unsubscribe("/user/queue/notifications");
  }, [wsStatus, subscribe, unsubscribe]);

  /*
    The pushes already applied, by message id.

    `messages` from useStomp is a running log - capped at 200, appended to, and consumed by
    nobody - so a push stays findable for the rest of the page's life. This effect re-runs on
    every change to `status`, and "Try again" moves it back through `awaiting`, so the decline
    that was already shown and dismissed was found a second time and shown again. Returning to
    the tab did it too: the visibility check writes `status`, which re-runs this.

    A ref, not state: recording that a push has been dealt with must not itself re-run the
    effect that deals with pushes. Never cleared - a push is only ever handled once, and a
    retry produces new messages with new ids rather than re-delivering old ones.
  */
  const handledPushesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (status !== "awaiting" && status !== "verifying") return;

    /*
      Matched on the bill id, which is the only identifier the push carries - the server has no
      reason to send a hash it would then have to look up. Read from the session rather than
      from the route, which now holds the hash instead.

      Newest first: that is the order useStomp prepends in, and the newest push for this bill is
      the only one that describes where the payment actually stands.
    */
    const forThisBill = messages.filter(
      (m) =>
        m.type === "PAYMENT_UPDATE" &&
        session?.billId != null &&
        m.data?.billId === session.billId,
    );

    const update = forThisBill[0];
    if (!update || handledPushesRef.current.has(update.id)) return;

    /*
      Every push for this bill is marked, not just the one applied. Otherwise the next run
      would skip the newest as handled and fall through to an *older* one - walking backwards
      through the payment's history and re-showing outcomes it had already moved past.
    */
    forThisBill.forEach((m) => handledPushesRef.current.add(m.id));

    // The push carries the same status and reason the status endpoint would, so it is applied
    // through the same mapping - a customer who never polls gets the identical screen.
    applySettledStatus({
      status: update.data?.paymentStatus as string | undefined,
      statusReason: update.data?.statusReason as string | undefined,
    });
  }, [messages, status, applySettledStatus, session?.billId]);

  // Covers the customer switching away to their UPI/banking app and returning: the WS push
  // may have been missed while this tab was backgrounded, so re-check once on focus.
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;

      const current = sessionRef.current;
      if (!current) return;

      /*
        `verifying` as well as `awaiting`, because that is the state the customer is most
        likely to come back into and the one they cannot get out of on their own: the checkout
        is unmounted behind the "Processing" screen. They left for their UPI app mid-verify,
        the request died with the frozen tab, and the only thing that was still watching was a
        WS push the backgrounded socket had already missed.
      */
      const live = statusRef.current;
      if (live !== "awaiting" && live !== "verifying") return;

      // Silent re-check - don't flash the "Processing" banner just because they tabbed back.
      refreshStatus(current, false);
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [refreshStatus]);

  /*
    The backstop for every signal that can go missing - see [PENDING_POLL_INTERVAL_MS].

    Deliberately not gated on which method the customer picked, or on whether we think they
    submitted anything: a redirect back from a UPI app is a brand new document, so the page
    cannot know either. Whatever is pending here is re-read until it settles, which also
    catches a QR paid from a second device.

    Silent (`showVerifying: false`), so a tick never flashes the "Processing" banner over a
    customer who is still filling in the form, and never unmounts the checkout under them -
    `refreshStatus` leaves `awaiting` exactly as it found it when nothing has changed.

    Paused while the tab is hidden: they are in their banking app, the request would be
    queued up and fired in a burst on the way back, and the visibility re-check above already
    owns that moment.
  */
  useEffect(() => {
    if (status !== "awaiting" && status !== "verifying") return;
    if (!session?.paymentRequestId) return;

    const startedAt = Date.now();

    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;

      const current = sessionRef.current;
      if (!current) return;

      // Guarded on the ref as well as the effect's own dependency: a tick that fires in the
      // same frame as a settling push must not re-open a payment that is already terminal.
      const live = statusRef.current;
      if (live !== "awaiting" && live !== "verifying") return;

      if (Date.now() - startedAt > PENDING_POLL_TIMEOUT_MS) {
        window.clearInterval(timer);
        return;
      }

      refreshStatus(current, false);
    }, PENDING_POLL_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [status, session?.paymentRequestId, refreshStatus]);

  /**
   * Picks up the booking details once - and only once - the payment is settled.
   *
   * Read on success rather than on mount so a customer who abandons the payment leaves the
   * hand-off untouched for their next attempt. It's cleared as soon as it's in state, so a
   * refresh of a spent payment page doesn't replay someone's confirmation, and a second
   * booking can never show the first one's details.
   */
  useEffect(() => {
    if (status !== "succeeded") return;

    // Held in a ref, not read straight into state: StrictMode runs this effect twice, and
    // the first pass clears the storage entry. A state updater on the second pass can still
    // see `null` (the first pass's update may not be applied yet) and would then re-read
    // storage that is already empty - which is exactly why the dialog never appeared. The
    // ref survives both passes, so the details are read once and kept.
    if (!confirmationRef.current) {
      confirmationRef.current = readPendingBookingConfirmation(billHash);
      clearPendingBookingConfirmation(billHash);
    }

    // Written as the pending entry is consumed, since that is exactly when this page stops
    // having anything left to do. A later mount - a back-press onto this URL - reads it and
    // moves the customer on instead of showing a spent payment page. The slug comes from the
    // hand-off rather than the `slugName` state, which may not have been read yet on a mount
    // that goes straight to settled.
    markPaymentPageSpent(billHash, confirmationRef.current?.slugName ?? slugName);

    // Paid, so there is no longer a payment to resume.
    clearOpenPayment(billHash);

    setConfirmation(confirmationRef.current);
  }, [status, billHash, slugName]);

  const isTerminal =
    status === "succeeded" ||
    status === "failed" ||
    status === "cancelled" ||
    status === "error";

  // The business's theme and the way back, read once on mount. Deliberately not cleared here
  // - the success effect above owns that, and clearing early would cost the confirmation
  // screen its details.
  useEffect(() => {
    const pending = readPendingBookingConfirmation(billHash);
    if (!pending) return;

    setColorScheme(pending.colorScheme);
    setSlugName(pending.slugName);
    setMerchant({
      name: pending.booking?.bizInfo?.name,
      logo: pending.booking?.bizInfo?.logo || undefined,
    });
  }, [billHash]);

  /**
   * Leaves the payment flow for good, taking its history with it.
   *
   * Two steps, and both are needed.
   *
   * **Step back over everything the flow added.** Not just this page's own sentinels: a hosted
   * gateway page is a cross-origin navigation in the same tab, so Cashfree's screens sit in the
   * same session history and the sentinel count knows nothing about them. `markPaymentFlowStart`
   * recorded how deep history was before any of it, so the difference covers ours and theirs
   * alike. That is why a back-press from the business page could land on Cashfree's own failed
   * payment screen - the entries were behind us the whole time.
   *
   * **Then push, not replace.** `replace` overwrites the current entry and leaves everything in
   * front of it intact, so the gateway's screens survived and stayed reachable. A push after
   * stepping back truncates the forward entries outright, which is what actually removes them.
   *
   * `history.go` is asynchronous, hence waiting for the popstate it causes. The timeout is the
   * safety net: if the traversal produces no event - nothing to unwind, or a browser that fires
   * it differently - the customer still leaves rather than being stranded.
   */
  const leavePage = useCallback(() => {
    leavingRef.current = true;

    /*
      Leaving is what makes this page spent - whatever the customer left for. Belt to the
      history unwind's braces: if any entry pointing here survives, mounting it moves the
      customer on instead of opening a fresh checkout.
    */
    markPaymentPageSpent(billHash, confirmationRef.current?.slugName ?? slugName);

    const goHome = () => {
      if (slugName) {
        /*
          `push`, deliberately - see above. It is what discards the forward entries this flow
          left behind, the gateway's included.
        */
        router.push(`/${slugName}`);
      } else {
        // Arrived here by URL, so there is nowhere of ours to go: one more step back lands on
        // whatever preceded the payment page.
        window.history.back();
      }
    };

    /*
      Everything added since the flow began, falling back to this page's own sentinels when the
      mark was never recorded (storage blocked, or a flow that started before this existed).

      Clamped so a wrong count can never walk the customer out of the site: at most one short of
      the whole history, and never negative.
    */
    const flowStart = readPaymentFlowStart(billHash);
    const added =
      flowStart !== null
        ? window.history.length - flowStart
        : sentinelCountRef.current;
    const steps = Math.max(0, Math.min(added, window.history.length - 1));

    if (steps <= 0) {
      goHome();
      return;
    }

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;

      window.removeEventListener("popstate", finish);
      sentinelCountRef.current = 0;
      goHome();
    };

    window.addEventListener("popstate", finish);
    window.setTimeout(finish, 300);

    window.history.go(-steps);
  }, [router, slugName, billHash]);

  /**
   * Cancels the open payment server-side. The booking is left alone.
   *
   * [leaveImmediately] separates the two ways a customer gets here, which want opposite endings.
   *
   * Pressing back and confirming the exit prompt is a request to *go* - stopping them on a
   * "payment cancelled" screen they never asked for would just make them press back again, so
   * that path leaves at once.
   *
   * Pressing "Cancel payment" in the failure dialog is a request to stop the *payment*. Leaving
   * silently there answers a different question than the one asked, and reads as the button
   * having done nothing - so that path stays and confirms, and the customer leaves when they
   * say so.
   */
  const cancelPayment = useCallback(
    async (leaveImmediately: boolean = true) => {
    if (!session || isCancelling) return;

    setIsCancelling(true);
    try {
      await PaymentService.cancelGatewayPayment(session.paymentRequestId);
      setStatus("cancelled");
      setExitPromptOpen(false);

      // Cancelled at the gateway, so it can never be resumed - a later mount must open a
      // fresh payment rather than mount this dead one.
      clearOpenPayment(billHash);

      /*
        Leave, or stay and say so - see [leaveImmediately]. Staying does not mark the page spent
        or unwind history; that is leavePage's job, and it runs when the customer dismisses the
        dialog.
      */
      if (leaveImmediately) {
        leavePage();
      } else {
        setCancelledDialogOpen(true);
      }
    } catch (err: unknown) {
      // Cancelling failed, so the payment is still open server-side - stay put and say so
      // rather than leaving the customer with an open payment and no way back to it.
      const message =
        err instanceof Error ? err.message : "Unable to cancel the payment";
      setErrorMessage(message);
      setExitPromptOpen(false);
    } finally {
      setIsCancelling(false);
    }
    },
    [session, isCancelling, leavePage, billHash],
  );

  /*
    There is no countdown, and the payment window does not close on its own.

    A hold that expired underneath the customer was removed outright: the page now waits for
    them to either complete the payment or cancel it, and nothing else ends the wait. That is
    why there is no ticking clock, no deadline, and no [expirePayment] - all three were the
    same mechanism and all three are gone.

    Nor is there a gateway deadline any more: `order_expiry_time` is no longer sent, so no
    expiry of ours or Cashfree's ends a checkout. An EX that still arrives - from a gateway
    default, or from HitPay - is reported as a failure, which at least offers "Try again".
  */


  /**
   * Asks the browser to confirm before the customer closes the tab mid-payment.
   *
   * The prompt is the browser's own and cannot be worded by us - Chrome, Firefox and Safari all
   * removed custom text years ago, so this buys a generic "Leave site?" and nothing more. What
   * it does buy is a second chance not to abandon a booking by reflex.
   *
   * Guarded exactly like the `pagehide` release below it, and for the same reasons. The costly
   * mistake here is not a missed prompt but a prompt shown mid-payment: the gateway takes this
   * page deliberately for 3-D Secure, a bank page or a wallet app, and "Leave site?" appearing
   * then invites the customer to abort a payment that was going through. `attemptSubmittedRef`
   * is what keeps it quiet for exactly that, and `leavingRef` for our own exits, which already
   * ask in our own words through PaymentExitDialog.
   *
   * Known and accepted limits, none of which this can work around:
   *
   * - Desktop only in practice. iOS Safari and Android Chrome largely ignore `beforeunload` -
   *   the same reason the release below deliberately uses `pagehide` instead. On a phone the
   *   cancel-on-close path is still the whole protection.
   * - Needs prior interaction. Browsers only honour this once the customer has clicked or
   *   typed on the page, so someone who lands and immediately closes is never asked.
   * - It cannot block anything. Choosing "Leave" simply proceeds to `pagehide`, which cancels
   *   and rewrites the URL as before, so the two compose rather than compete.
   */
  useEffect(() => {
    const confirmClose = (event: BeforeUnloadEvent) => {
      if (attemptSubmittedRef.current) return;
      if (leavingRef.current) return;
      if (!sessionRef.current) return;

      // Only while there is genuinely something to lose. A settled, cancelled or failed
      // payment has nothing left to abandon, and prompting there is pure friction.
      const live = statusRef.current;
      if (live !== "awaiting" && live !== "preparing") return;

      /*
        Both, deliberately. `preventDefault` is the modern spec; `returnValue` is what older
        Chrome and Safari still read, and setting it is what actually triggers the prompt there.
        The string is never displayed - it only has to be non-empty.
      */
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", confirmClose);
    return () => window.removeEventListener("beforeunload", confirmClose);
  }, []);
  /**
   * Cancels the open payment when the customer closes the tab or the browser.
   *
   * `pagehide` rather than `beforeunload` or `visibilitychange`. `beforeunload` is unreliable
   * on mobile and never fires for a backgrounded tab the OS reclaims. `visibilitychange` is
   * the opposite problem and the more dangerous one: it fires every time the customer switches
   * apps, which on a phone is exactly what paying by UPI or bank app *is* - cancelling there
   * would destroy the payment it was meant to protect.
   *
   * Three guards, each covering a different way this could fire on someone who has not left:
   *
   * - `persisted` means the page went into the back/forward cache and can be restored, so the
   *   customer may be seconds from returning to a live checkout.
   * - `attemptSubmittedRef` means the gateway is taking the page for 3-D Secure or a bank.
   *   Indistinguishable from a departure at this level, and the costlier one to get wrong.
   * - `leavingRef` means one of our own exits is already running and has cancelled, or has
   *   decided not to.
   *
   * Best effort by construction - see [PaymentService.cancelGatewayPaymentOnUnload]. A
   * force-quit, a dead network, or a browser that declines the beacon all leave the slot held,
   * so this shortens the window rather than closing it. The hold's own expiry is still what
   * guarantees the slot comes back.
   */
  useEffect(() => {
    const releaseOnClose = (event: PageTransitionEvent) => {
      if (event.persisted) return;
      if (attemptSubmittedRef.current) return;
      if (leavingRef.current) return;

      const current = sessionRef.current;
      if (!current) return;

      // Only a payment that is actually still open. Settled, cancelled and expired ones have
      // nothing to release, and cancelling a succeeded payment would be the worst of all.
      const live = statusRef.current;
      if (live !== "awaiting" && live !== "preparing") return;

      PaymentService.cancelGatewayPaymentOnUnload(current.paymentRequestId);

      /*
        Marked spent for the same reason every deliberate exit is - see leavePage.

        Not because the bill is gone; it survives, and the booking with it. It is because the
        customer closed this page, and a tab the browser later restores must not reopen a
        checkout they walked away from. Written here rather than after the request, since the
        page is going and there is no "after".

        Per-tab, so it travels with the restored tab and with nothing else. The URL rewrite
        below covers the same ground from the other side; either alone is enough, and both are
        best-effort.
      */
      markPaymentPageSpent(billHash, confirmationRef.current?.slugName ?? slugName);

      /*
        And take this URL off the history entry the browser would come back to.

        Closing the tab is a decision, and the entry the browser records still points at this
        checkout. Restore the tab and the customer is dropped back into paying for something
        they had just walked away from. The bill is still payable now, so this is no longer
        about avoiding an error - it is about honouring what closing the tab meant.

        `replaceState` rewrites that entry in place rather than adding one, so the restored tab
        opens the business page instead. It is a URL swap, not a navigation - nothing is
        fetched, and the document is going anyway.

        Best-effort like everything else here: a browser that refuses a history write during
        unload leaves the URL as it was, and the payment is cancelled either way.
        Skipped entirely without a slug, since there is nowhere better to point at.
      */
      const destination = confirmationRef.current?.slugName ?? slugName;

      if (destination) {
        try {
          window.history.replaceState(null, "", `/${destination}`);
        } catch {
          // Nothing to recover: the cancel and the spent marker have already been written.
        }
      }
    };

    window.addEventListener("pagehide", releaseOnClose);
    return () => window.removeEventListener("pagehide", releaseOnClose);
  }, [billHash, slugName]);

  /**
   * Intercepts the browser's back button while a payment is still open.
   *
   * A pushed sentinel entry gives the back press something to pop that isn't this page; the
   * popstate handler immediately pushes it again, so the customer stays put while we ask
   * whether they meant to abandon the payment. Without this they would leave a payment
   * request open server-side with their slot still held.
   *
   * The re-arm interval is what makes this work with Cashfree specifically. Its checkout is a
   * cross-origin iframe, and every step inside it (method list, bank page, OTP) pushes an
   * entry onto the *joint* session history - on top of our sentinel. Back then traverses one
   * of those, and a traversal that only moves a subframe fires popstate in that frame, never
   * on this window: the press does nothing and the button looks broken. Re-pushing keeps a
   * sentinel of ours as the newest entry, so the next back press pops something we own and we
   * hear about it. It also can't be done from the ResizeObserver/MutationObserver above -
   * those don't fire for navigations *inside* the iframe, which is the whole problem.
   *
   * Only armed for the non-terminal states - once the payment has settled (or failed), back
   * is an ordinary navigation and must not be blocked.
   */
  useEffect(() => {
    if (isTerminal) return;

    const arm = () => {
      window.history.pushState({ qtickPaymentGuard: true }, "");
      sentinelCountRef.current += 1;
    };

    arm();

    const handlePopState = () => {
      if (leavingRef.current) return;

      // One of ours was just popped; the re-arm below puts it back, so the count is unchanged
      // overall - but it has to come off first or `leavePage` would over-count and overshoot.
      sentinelCountRef.current = Math.max(0, sentinelCountRef.current - 1);

      // Re-arm before prompting: the entry we just lost has to be back in place, or the
      // *next* back press would leave without asking.
      arm();
      setExitPromptOpen(true);
    };

    /*
      Only for Cashfree's embedded widget, which is the sole reason the interval exists - see
      above. Every sentinel is a history entry that outlives this page and can't be removed, so
      pushing one a second for a HitPay overlay (whose own steps never touch top-level history)
      bought nothing and left a trail of stale payment-page entries behind the customer.

      Paused while the prompt is open - they're answering, not navigating - and while the tab
      is hidden, since they're in their banking app and stacking entries behind their back only
      makes the return worse.
    */
    const rearmTimer = window.setInterval(() => {
      if (leavingRef.current) return;
      if (document.visibilityState !== "visible") return;
      if (exitPromptOpenRef.current) return;
      if (sessionRef.current?.checkout?.provider !== "CFR") return;

      arm();
    }, REARM_INTERVAL_MS);

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.clearInterval(rearmTimer);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [isTerminal]);

  const currencySymbol = session?.currency
    ? (CURRENCY_SYMBOLS[session.currency] ?? `${session.currency} `)
    : "₹";
  const amount = session?.amount ?? 0;
  const money = (value: number) => `${currencySymbol}${value.toFixed(2)}`;

  /*
    Cashfree's checkout is the only one that mounts *into* our page, so it's the only case
    where the card gives up its space to a container. HitPay's drop-in is an overlay it owns:
    the card stays visible underneath, and shows a waiting state rather than competing with
    the overlay for attention.

    Nothing on this page ever renders a QR. This is the customer's own browser - they can't
    scan their own screen. QRs belong to the staff in-store flow, where someone shows the
    code to somebody else.
  */
  const isOverlayCheckout = Boolean(session && session.checkout?.provider === "HTP");

  // Cashfree renders through our own method chooser rather than its drop-in, so the scaled
  // container below - which exists purely to fit the drop-in's fixed canvas - is not used.
  const isComponentCheckout = Boolean(
    session?.checkout && session.checkout.provider === "CFR",
  );

  // True only while Cashfree's own widget is on screen. It renders its own merchant name and
  // amount header, so ours is dropped for exactly this case - that reclaims the last of the
  // vertical space needed to get every payment option above the fold.
  /** Undefined for a customer who arrived by URL - the Tailwind class then stands as-is. */
  const pageBackground =
    colorScheme?.primaryBgVeryLight ?? colorScheme?.primaryBg;

  // Both Cashfree paths render their own merchant/amount header now - the drop-in inside its
  // widget, our own method chooser in its rail - so the card's heading row is dropped for
  // both rather than repeating the amount directly above it.
  const embeddedWidgetVisible =
    !isOverlayCheckout &&
    !isTerminal &&
    status !== "verifying" &&
    status !== "preparing";

  return (
    /*
      Vertical space is the scarce resource here: the checkout widget is ~800px tall on its
      own, so every bit of our own chrome pushes payment options below the fold. Padding is
      therefore kept tight, the page heading is folded into a single compact row with the
      amount, and the duplicate "secured by" footer is dropped - Cashfree renders its own
      inside the widget.
    */
    // pt is the 64px fixed navbar plus a gap, so the card is not pressed against it.
    <main
      className="min-h-screen bg-primary-bgsubtle px-3 pb-4 pt-24 sm:px-4"
      // The business's own page background when the booking flow handed one over, so the
      // payment screen reads as part of their site rather than as a generic app page. The
      // Tailwind class stays as the fallback for a customer who arrived here by URL.
      style={pageBackground ? { backgroundColor: pageBackground } : undefined}
    >
      {/*
        Exactly the checkout canvas (765px) plus the card's own 12px padding either side. Any
        wider and the widget - which never stretches - sits in a pool of dead space; any
        narrower and it gets scaled down for no reason on a desktop that had room for it.
      */}
      {/*
        789px is the drop-in's canvas plus the card's padding. Our own method chooser has no
        such fixed canvas and lays out in two columns, so it gets the extra width it needs -
        at 789px the rail would squeeze the card fields for no reason.
      */}
      <div
        className={[
          "mx-auto w-full",
          isComponentCheckout ? "max-w-[940px]" : "max-w-[789px]",
        ].join(" ")}
      >
        {/*
          The drop-in brings its own internal padding, so the card around it is deliberately
          tight at 12px. Our own method chooser has none of that - at 12px its content runs to
          the card's edge - so it gets real padding instead.
        */}
        <div
          className={[
            "rounded-2xl",
            // The method chooser is itself a bordered card now - the merchant band, the rail and
            // the pane are one enclosed surface - so a second card around it would put two
            // borders and two shadows on the same content. It gets the bare page instead; the
            // drop-in, which brings no chrome of its own, keeps the card.
            isComponentCheckout
              ? ""
              : "bg-white p-3 shadow-sm ring-1 ring-gray-100",
          ].join(" ")}
        >
          {!embeddedWidgetVisible && (
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <h1 className="text-base font-semibold text-gray-900">
                Complete your payment
              </h1>
              <span
                className="text-xl font-bold text-gray-900"
                style={
                  colorScheme?.primary
                    ? { color: colorScheme.primary }
                    : undefined
                }
              >
                {money(amount)}
              </span>
            </div>
          )}

          <PaymentStatusBanner
            status={status}
            errorMessage={errorMessage}
            failureReason={failureReason}
            colorScheme={colorScheme}
          />

          {/*
            Two nested divs on purpose. The outer one is ours: it takes the card's width and
            crops. The inner one is the SDK's: it is pinned at the widget's intrinsic width
            and scaled to fit, because Cashfree lays out its own canvas and ignores (or breaks
            on) any width we force onto it.

            The result is a widget that shrinks to fit a phone instead of being clipped or
            side-scrolled, and a card that ends exactly where the widget ends.
          */}
          {isComponentCheckout && !isTerminal && status !== "verifying" && (
            <CashfreeMethodsCheckout
              paymentSessionId={session!.checkout!.handle}
              environment={session!.checkout!.environment}
              amountLabel={money(amount)}
              customerPhone={customerPhone}
              merchantName={merchant.name}
              merchantLogo={merchant.logo}
              colorScheme={colorScheme}
              // From here on the page may be taken by the gateway, so the unload listener must
              // stop treating a departure as the customer walking away.
              onAttemptStarted={() => {
                attemptSubmittedRef.current = true;
              }}
              // Same confirmation every other exit opens, so the control beside Pay cannot
              // discard a payment on a single tap.
              onCancel={() => setExitPromptOpen(true)}
              // Never treated as "paid": the attempt is over, so ask our own server what
              // actually happened, exactly as the drop-in path does.
              onAttemptFinished={() => {
                if (sessionRef.current) refreshStatus(sessionRef.current, true);
              }}
              onUnavailable={(reason) => {
                setErrorMessage(reason);
                setStatus("error");
              }}
            />
          )}

          <div
            ref={checkoutViewportRef}
            style={
              // Before the widget mounts there is nothing to size against, so leave the
              // height to the loading block below rather than reserving dead space.
              checkoutHeight > 0
                ? { height: checkoutHeight * checkoutScale }
                : undefined
            }
            className={[
              "w-full overflow-hidden",
              isTerminal ||
              status === "verifying" ||
              isOverlayCheckout ||
              isComponentCheckout
                ? "hidden"
                : status === "preparing"
                  ? // Present and laid out (never display:none - the SDK is about to mount an
                    // iframe into it and needs real dimensions), but with no reserved height,
                    // so it doesn't stack under the loading block.
                    ""
                  : "mt-2",
            ].join(" ")}
          >
            <div
              ref={checkoutContainerRef}
              style={{
                width: CHECKOUT_INTRINSIC_WIDTH,
                transform: `scale(${checkoutScale})`,
                transformOrigin: "top left",
              }}
            />
          </div>

          {isOverlayCheckout && !isTerminal && status !== "verifying" && (
            <OverlayCheckoutPanel
              isDismissed={isOverlayDismissed}
              hostedCheckoutUrl={
                session ? resolveHostedCheckoutUrl(session) : undefined
              }
              colorScheme={colorScheme}
            />
          )}

          {status === "preparing" && (
            <PaymentPreparingPanel colorScheme={colorScheme} />
          )}

          {/*
            Cashfree stamps its own "Secured by Cashfree Payments" inside the widget, so this
            line would just be a duplicate costing vertical space. An overlay checkout leaves
            our card bare underneath, so it keeps the badge.
          */}
          {(isOverlayCheckout || isComponentCheckout) && (
            <div className="mt-2 flex items-center justify-center gap-2 text-xs text-gray-500">
              <Lock className="h-3.5 w-3.5" />
              {GATEWAY_LABELS[session?.gateway ?? ""] ?? "Payments are secured"}.
            </div>
          )}

          {/*
            The way out for the checkouts that have no pay button of ours to sit under - the
            hosted overlay and the QR. The embedded one carries its own, directly beneath its
            pay button, which is where the decision not to pay is actually made; rendering this
            as well would put two cancels on the same card.

            Not a second Back button. Back is a navigation and reads as one - people press it to
            go and look at something else, and expect the payment to still be there. This says
            what actually happens.

            It does not cancel on the tap. Every exit opens the same confirmation, which is what
            keeps a mis-tap on a live checkout from throwing away a payment in progress - the
            reason a cancel link on this card was removed once before.

            Hidden while preparing, and not only to keep the loading card tidy. There is no
            session yet at that point, so `cancelPayment` returns on its first line - the button
            offered a way out that did nothing at all, under a spinner, which is the worst place
            to put a dead control. During loading the way out is the back button, which the
            history guard already turns into this same confirmation.
          */}
          {!isComponentCheckout && !isTerminal && status !== "verifying" && status !== "preparing" && (
            <button
              type="button"
              onClick={() => setExitPromptOpen(true)}
              disabled={isCancelling}
              className="mt-3 w-full rounded-xl border border-gray-300 bg-white py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel payment
            </button>
          )}
        </div>
      </div>

      {/*
        The paid-and-done screen: the payment outcome and the booking summary together, since
        once the money is taken there is nothing left to do on this page. The `note` is what
        keeps the "payment successful" message visible - the dialog would otherwise cover the
        banner behind it.

        Only shown when the booking flow actually handed its details over. If it didn't (the
        customer came back through a full-page gateway redirect into a fresh tab, or storage
        was blocked), the success banner on the card behind still states plainly that the
        payment went through - so the worst case is a plainer confirmation, never a lost one.
      */}
      {/*
        The back-out prompt. Reached from the browser's back button (intercepted above) and
        from the card's own cancel link, which is why the confirm handler is told whether to
        continue off the page afterwards.
      */}
      <PaymentExitDialog
        isOpen={exitPromptOpen}
        isCancelling={isCancelling}
        colorScheme={colorScheme}
        onConfirm={() => cancelPayment(true)}
        onDismiss={() => setExitPromptOpen(false)}
      />


      {/*
        Two buttons here where the expiry dialog has one, because a decline leaves the booking
        intact - see the dialog's own note. Cancelling reuses the same path the exit prompt
        does, so giving up releases the slot rather than leaving it held until the timer lapses.
      */}
      <PaymentFailedDialog
        isOpen={status === "failed"}
        failureReason={failureReason}
        isCancelling={isCancelling}
        colorScheme={colorScheme}
        onRetry={retryPayment}
        onCancel={() => cancelPayment(false)}
      />

      {/*
        Only ever opened by the failure dialog's "Cancel payment" - the back-button path leaves
        instead. Dismissing is what finally leaves, through the same exit as everything else.
      */}
      <PaymentCancelledDialog
        isOpen={cancelledDialogOpen}
        colorScheme={colorScheme}
        onDismiss={leavePage}
      />

      {status === "succeeded" && confirmation && (
        <BookingConfirmationDialog
          /*
            Corrected, not replayed.

            The snapshot was taken as the booking was created - before payment, when it was
            still awaiting one - so it carries status PENDING and an additionalDescription
            explaining that the business will review it. Collecting the payment is exactly what
            moves the booking out of that state: the server flips a pending booking to
            QUEUED/BOOKED and marks it PAID. Handing the dialog the untouched snapshot therefore
            titled a paid, confirmed booking "Booking Requested" and told the customer to chase
            the business for confirmation they had just bought.

            Corrected here rather than re-fetched because nothing can turn a bill id back into a
            booking - which is the reason the snapshot exists in the first place.
          */
          booking={{
            ...confirmation.booking,
            status: CONFIRMED_BOOKING_STATUS,
            // Cleared with the status it belonged to; the dialog falls back to its own
            // confirmed wording once this is empty.
            additionalDescription: "",
          }}
          isOpen={true}
          colorScheme={confirmation.colorScheme}
          note="Payment successful. A confirmation is on its way to you."
          // Back to the business page the booking started from, through the same exit as
          // every other one: it unwinds the guard's sentinel entries before replacing, so a
          // back-press from the business page can't return to this spent payment page.
          onClose={leavePage}
        />
      )}
    </main>
  );
}

/**
 * The gap between landing on this page and the gateway's checkout being usable.
 *
 * It is not a short gap - initiating the payment is a server round-trip that itself calls the
 * gateway, and on HitPay it ends in a full navigation to their hosted page. A bare spinner
 * over an empty card reads as a stall during the one moment a customer is most inclined to
 * hit back or refresh, either of which costs them the payment.
 *
 * So the wait is furnished rather than blank: the shape of what's coming (a skeleton of the
 * method rows and the pay button), a line saying what is actually happening, and an explicit
 * "don't close this" - the one instruction that matters here.
 */
function PaymentPreparingPanel({ colorScheme }: { colorScheme?: ColorScheme }) {
  /*
    A round-trip that runs long is usually still going to succeed, but silence past a few
    seconds reads as broken. Naming the delay is what keeps the customer waiting instead of
    reloading - and a reload here re-initiates the payment from scratch.
  */
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsSlow(true), 5000);
    return () => window.clearTimeout(timer);
  }, []);

  const accent = colorScheme?.primary ?? "#1E4174";

  return (
    <div
      className="mt-2 min-h-[420px]"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-3">
        <Loader2 className="h-5 w-5 shrink-0 animate-spin" style={{ color: accent }} />

        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-900">
            Setting up secure checkout
          </p>
          <p className="mt-0.5 text-xs text-gray-500">
            {isSlow
              ? "Still working - this is taking a little longer than usual. Please don't close or refresh this page."
              : "Just a moment. Please don't close or refresh this page."}
          </p>
        </div>
      </div>

      {/*
        A skeleton of the payment options about to appear, not a generic grey block: the card
        keeps the height and rhythm it will have once the widget mounts, so nothing jumps when
        it does. Purely decorative, hence hidden from the announcement above.
      */}
      <div className="mt-4 space-y-3" aria-hidden="true">
        {[0, 1, 2, 3].map((row) => (
          <div
            key={row}
            className="flex items-center gap-3 rounded-xl border border-gray-100 px-4 py-4"
          >
            <div className="h-9 w-9 shrink-0 animate-pulse rounded-lg bg-gray-100" />

            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3 w-1/3 animate-pulse rounded bg-gray-100" />
              <div className="h-2.5 w-1/2 animate-pulse rounded bg-gray-100/80" />
            </div>

            <div className="h-4 w-4 shrink-0 animate-pulse rounded-full bg-gray-100" />
          </div>
        ))}

        <div className="h-12 w-full animate-pulse rounded-xl bg-gray-100" />
      </div>

      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
        <Lock className="h-3.5 w-3.5" />
        Encrypted and processed by our payment provider.
      </div>
    </div>
  );
}

/**
 * What the card shows beneath an overlay checkout (HitPay's drop-in), which owns the screen
 * while it's open.
 *
 * Two states, because the quiet backdrop is only honest while the overlay is actually up.
 * Once it isn't - dismissed, or never rendered because the merchant's default link is
 * misconfigured - "complete your payment in the secure checkout window" points at a window
 * that isn't there, and the customer has nothing to do but leave. The dismissed state says so
 * and hands them the gateway's hosted page, which needs no SDK and no per-merchant config.
 */
function OverlayCheckoutPanel({
  isDismissed,
  hostedCheckoutUrl,
  colorScheme,
}: {
  isDismissed: boolean;
  hostedCheckoutUrl?: string;
  colorScheme?: ColorScheme;
}) {
  if (!isDismissed) {
    return (
      <div className="mt-4 flex min-h-[420px] flex-col items-center justify-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-gray-300" />

        <p className="max-w-xs text-center text-sm text-gray-600">
          Complete your payment in the secure checkout window. This page will update on its
          own once it&apos;s done.
        </p>
      </div>
    );
  }

  const btnVars = {
    "--bg-color": colorScheme?.primary ?? "#1E4174",
    "--text-color": colorScheme?.onPrimary ?? "#FFFFFF",
  } as React.CSSProperties;

  return (
    <div className="mt-4 flex min-h-[420px] flex-col items-center justify-center gap-4 px-4">
      <AlertTriangle className="h-8 w-8 text-amber-500" />

      <p className="max-w-xs text-center text-sm text-gray-600">
        {hostedCheckoutUrl
          ? "The checkout window isn't open. You can continue on the payment provider's own page - your booking is still held."
          : "The checkout window didn't open. Please refresh the page and try again."}
      </p>

      {hostedCheckoutUrl && (
        <a
          href={hostedCheckoutUrl}
          className="rounded-xl bg-[var(--bg-color)] px-6 py-3 font-semibold text-[var(--text-color)] transition hover:opacity-90"
          style={btnVars}
        >
          Continue to payment
        </a>
      )}
    </div>
  );
}

function PaymentStatusBanner({
  status,
  errorMessage,
  failureReason,
  colorScheme,
}: {
  status: PaymentStatus;
  errorMessage?: string;
  /** The gateway's own words for why the payment failed, when it gave any. */
  failureReason?: string;
  colorScheme?: ColorScheme;
}) {
  if (status === "preparing" || status === "awaiting") {
    if (!errorMessage) return null;

    return (
      <Banner
        tone="warning"
        icon={<AlertTriangle className="h-5 w-5" />}
        title="Confirming your payment"
        body={errorMessage}
      />
    );
  }

  if (status === "verifying") {
    return (
      <Banner
        tone="info"
        icon={<Loader2 className="h-5 w-5 animate-spin" />}
        title="Processing"
        body="Confirming your payment with the bank. Please don't close this page."
      />
    );
  }

  if (status === "succeeded") {
    return (
      <Banner
        tone="success"
        icon={<CheckCircle2 className="h-5 w-5" />}
        title="Payment successful"
        body="Your booking is confirmed. A confirmation is on its way to you."
        /*
          The business's own colour rather than the usual green, and only on this one banner.

          It sits behind the confirmation dialog, whose header is `primary` - a green strip
          showing past it read as a stray piece of a different design. The success is carried
          by the tick, the heading and the words either way, so the colour is free to do
          something else.

          Deliberately not extended to the failure and warning banners. Their colour *is* the
          message - it is the first thing read and the only part that survives being skimmed -
          and repainting a payment failure in a cheerful brand colour would be a genuine loss
          of meaning, not a restyle.
        */
        colorScheme={colorScheme}
      />
    );
  }

  if (status === "failed") {
    return (
      <Banner
        tone="error"
        icon={<XCircle className="h-5 w-5" />}
        title="Payment failed"
        /*
          The gateway's reason first, our standing reassurance second - never one or the other.

          "The transaction was cancelled by the cardholder" explains the failure but leaves the
          question every customer actually has, which is whether they have been charged. The
          reassurance answers that and is the same regardless of cause, so it always follows.
          When no reason was reported the sentence still reads correctly on its own.
        */
        body={
          failureReason
            ? `${failureReason} You have not been charged, and you can try again.`
            : "The payment didn't go through and you have not been charged. You can try booking again."
        }
      />
    );
  }

  if (status === "cancelled") {
    return (
      <Banner
        tone="warning"
        icon={<XCircle className="h-5 w-5" />}
        title="Payment cancelled"
        body="Your payment was cancelled and you have not been charged. Your booking is still there - you can pay for it whenever you are ready."
      />
    );
  }


  return (
    <Banner
      tone="error"
      icon={<AlertTriangle className="h-5 w-5" />}
      title="Something went wrong"
      body={errorMessage || "We couldn't start the payment. Please try again."}
    />
  );
}

const BANNER_TONES = {
  info: "bg-blue-50 text-blue-800 ring-blue-100",
  success: "bg-green-50 text-green-800 ring-green-100",
  warning: "bg-amber-50 text-amber-800 ring-amber-100",
  error: "bg-red-50 text-red-800 ring-red-100",
} as const;

function Banner({
  tone,
  icon,
  title,
  body,
  colorScheme,
}: {
  tone: keyof typeof BANNER_TONES;
  icon: React.ReactNode;
  title: string;
  body: string;
  /**
   * Repaints the banner in the business's colours. Passed only where the tone's own colour is
   * not carrying meaning the customer needs - see the success banner above.
   */
  colorScheme?: ColorScheme;
}) {
  /*
    The tinted surface and the text that a scheme states is readable on it. The ring is the
    same tint, which on a band already filled with it reads as a soft edge rather than a
    second colour to choose.
  */
  const themed = colorScheme
    ? {
        backgroundColor: colorScheme.primaryBgVeryLight ?? colorScheme.primaryBg,
        color: colorScheme.onPrimaryBg ?? colorScheme.primary,
        // Tailwind's `ring-1` sets the width; only the colour is ours to override.
        "--tw-ring-color": colorScheme.primaryBg,
      }
    : undefined;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex gap-3 rounded-xl p-4 ring-1 ${colorScheme ? "" : BANNER_TONES[tone]}`}
      style={themed as React.CSSProperties}
    >
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 text-sm opacity-90">{body}</p>
      </div>
    </div>
  );
}
