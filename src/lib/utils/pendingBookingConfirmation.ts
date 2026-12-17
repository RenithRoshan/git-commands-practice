import { BookingConfirmation } from "@/types/ApptSlotsDto";
import { ColorScheme } from "@/types/BizInfo";

/**
 * Carries a booking's confirmation details across the hand-off to the payment page.
 *
 * The booking flow already holds the full `BookingConfirmation` when it routes to
 * `/booking/payment/{billHash}`, but the payment page is reached by URL and only knows the
 * bill id - there is no endpoint that turns a bill back into a confirmation. So the booking
 * flow parks the details here on its way out, and the payment page picks them up once the
 * payment settles.
 *
 * `sessionStorage`, not `localStorage`: this is per-tab, short-lived data about one purchase
 * in progress, and it must not leak into another tab or outlive the session.
 */
export interface PendingBookingConfirmation {
  booking: BookingConfirmation;
  /** Needed for the "Done" button - the payment page has no other way back to the business. */
  slugName?: string;
  /** So the confirmation screen keeps the business's theme after the hand-off. */
  colorScheme?: ColorScheme;
}

const storageKey = (billHash: string) => `qtick.pendingBooking.${billHash}`;

const spentKey = (billHash: string) => `qtick.paidBill.${billHash}`;

const openPaymentKey = (billHash: string) => `qtick.openPayment.${billHash}`;

/**
 * How long a remembered payment is offered back to the customer.
 *
 * A gateway handle is short-lived - Cashfree's payment_session_id in particular expires - so
 * past this the page opens a fresh payment rather than mounting one the gateway may already
 * have forgotten. Well inside any gateway's window, and far longer than a customer takes to
 * come back from a hosted checkout.
 */
const OPEN_PAYMENT_TTL_MS = 10 * 60 * 1000;

interface StoredOpenPayment {
  transaction: unknown;
  savedAt: number;
}

/**
 * Remembers the payment this page opened, so returning to the page reuses it.
 *
 * The payment page initiates on mount, and it mounts again on every way back to it - most
 * obviously the round trip through a gateway's hosted checkout, which is a full navigation
 * away and back. Without this, each return opens another payment request against the same
 * bill. Per-tab (sessionStorage) because that is exactly the scope of "this customer, still
 * paying for this booking".
 */
export function saveOpenPayment(billHash: string, transaction: unknown): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.setItem(
      openPaymentKey(billHash),
      JSON.stringify({ transaction, savedAt: Date.now() }),
    );
  } catch {
    // Storage blocked. The page falls back to initiating each time, which the server's own
    // supersede guard already keeps to one live payment.
  }
}

/** The remembered payment, or null when there is none or it has aged out. */
export function readOpenPayment(billHash: string): unknown | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(openPaymentKey(billHash));
    if (!raw) return null;

    const parsed = JSON.parse(raw) as StoredOpenPayment;
    if (!parsed?.transaction) return null;

    if (Date.now() - parsed.savedAt > OPEN_PAYMENT_TTL_MS) {
      clearOpenPayment(billHash);
      return null;
    }

    return parsed.transaction;
  } catch {
    return null;
  }
}

/** Called once the payment is settled or cancelled - it can no longer be resumed. */
export function clearOpenPayment(billHash: string): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.removeItem(openPaymentKey(billHash));
  } catch {
    // Scoped to this tab and gone with the session either way.
  }
}

/**
 * Records that a payment page has done its job - paid, and the confirmation already shown.
 *
 * Needed because a spent payment page stays reachable. Its URL sits in history behind the
 * business page, and behind however many entries the gateway's own hosted checkout added on
 * the way back, and none of those can be removed. So rather than trying to erase the page,
 * this marks it as finished: on its next mount it sends the customer on instead of showing a
 * checkout - or a confirmation - for a booking they already completed.
 *
 * Separate from the pending entry rather than reusing it, because that one is deliberately
 * cleared as soon as the confirmation is displayed - the exact moment this needs to start
 * being true.
 */
export function markPaymentPageSpent(billHash: string, slugName?: string): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.setItem(spentKey(billHash), JSON.stringify({ slugName }));
  } catch {
    // Storage blocked. The page then behaves as it did before: reachable, and showing the
    // settled payment rather than bouncing. Not worth failing anything over.
  }
}


/**
 * Forgets that this payment page was ever finished with.
 *
 * The spent marker is written by every exit from the payment page, so that a back-press cannot
 * land the customer back on a checkout they had walked away from. That is right for a *stray*
 * return - and wrong for a deliberate one. Asking to pay a bill from My Bookings is precisely
 * the statement that this page is not finished after all, and without clearing the marker the
 * payment page redirected straight back out and the button looked broken.
 *
 * Deliberately does not touch the remembered open payment: if one is still live it should be
 * resumed rather than replaced, and if it was cancelled it has already been cleared.
 */
export function clearSpentPaymentPage(billHash: string): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.removeItem(spentKey(billHash));
  } catch {
    // Scoped to this tab and gone with the session either way.
  }
}
/** Null when this payment page hasn't been completed-and-acknowledged in this session. */
export function readSpentPaymentPage(
  billHash: string,
): { slugName?: string } | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(spentKey(billHash));
    return raw ? (JSON.parse(raw) as { slugName?: string }) : null;
  } catch {
    return null;
  }
}

/** Called by the booking flow immediately before routing to the payment page. */
export function savePendingBookingConfirmation(
  billHash: string,
  pending: PendingBookingConfirmation,
): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.setItem(storageKey(billHash), JSON.stringify(pending));
  } catch {
    // Private mode, a full quota, or storage blocked outright. The confirmation screen has a
    // fallback for missing details, so this must never break the payment itself.
  }
}

/** Called by the payment page once the payment is confirmed settled. */
export function readPendingBookingConfirmation(
  billHash: string,
): PendingBookingConfirmation | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(storageKey(billHash));
    if (!raw) return null;

    const parsed = JSON.parse(raw) as PendingBookingConfirmation;

    // Anything without a booking is a half-written or stale entry, not something to render.
    return parsed?.booking ? parsed : null;
  } catch {
    return null;
  }
}

export function clearPendingBookingConfirmation(billHash: string): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.removeItem(storageKey(billHash));
  } catch {
    // Nothing to do - a leftover entry is scoped to this tab and expires with the session.
  }
}

const flowStartKey = (billHash: string) => `qtick.paymentFlowStart.${billHash}`;

/**
 * Records how deep the tab's history was when this payment flow began.
 *
 * Written once per bill and never overwritten, because the payment page mounts several times
 * per flow - every gateway round trip is a full navigation away and back - and only the first
 * mount marks where the flow actually started.
 *
 * The point is the entries this flow adds that are *not ours*. A hosted gateway page is a
 * cross-origin navigation in the same tab, so it lands in the same session history and cannot
 * be counted by the sentinel bookkeeping the payment page does for its own pushes. The
 * difference between `history.length` now and at the start covers both.
 */
export function markPaymentFlowStart(billHash: string): void {
  if (typeof window === "undefined") return;

  try {
    if (window.sessionStorage.getItem(flowStartKey(billHash)) !== null) return;
    window.sessionStorage.setItem(
      flowStartKey(billHash),
      String(window.history.length),
    );
  } catch {
    // Storage blocked. leavePage falls back to unwinding its own sentinels, which is the
    // behaviour before this existed rather than a new failure.
  }
}

/** How deep history was when the flow began, or null if it was never recorded. */
export function readPaymentFlowStart(billHash: string): number | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(flowStartKey(billHash));
    if (raw === null) return null;

    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
