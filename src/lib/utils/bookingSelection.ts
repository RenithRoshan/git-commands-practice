import { CartItem } from "@/context/cart_context";

/**
 * Remembers what a customer had chosen, so an unpaid booking can be picked up again.
 *
 * This exists because the choice is destroyed the moment the booking is created. BookingForm
 * calls `resetFields()` on every successful create - including a pending-payment one - and
 * that clears the cart. By the time the customer reaches the payment page their services are
 * already gone, so if the hold then expires there is nothing left to send them back to: they
 * land on the business page with an empty cart and have to reselect everything from scratch.
 *
 * So the selection is copied here on the way out, just before it is cleared.
 *
 * `sessionStorage`, matching pendingBookingConfirmation: this is per-tab, short-lived data
 * about one purchase in progress. It must not leak into another tab or outlive the session.
 */
export interface BookingSelection {
  /** The services themselves, in the shape the cart stores them. */
  items: CartItem[];
  /** Which business's cart they belong to - `addMultipleItems` is keyed by it. */
  bizSlug?: string;
  /** The date that was chosen, in whatever format the picker emits. */
  date?: string;
}

const selectionKey = (billHash: string) => `qtick.bookingSelection.${billHash}`;

/**
 * Where a selection waits between the payment page putting it back and the booking form
 * picking it up.
 *
 * Not keyed by bill, deliberately: the two sides are separated by a full page navigation and
 * the booking form has no bill id to look one up with - the bill is precisely what was
 * abandoned. One slot is enough, because a customer can only be resuming one booking at a
 * time, and it is consumed on read.
 */
const RESUME_KEY = "qtick.resumeSelection";

/** Called just before the cart is cleared, so the choice survives the booking that spent it. */
export function saveBookingSelection(
  billHash: string,
  selection: BookingSelection,
): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.setItem(selectionKey(billHash), JSON.stringify(selection));
  } catch {
    // Storage blocked. The customer reselects, which is the behaviour before this existed.
  }
}

/** What was chosen for this bill, or null if it was never stored or has been cleared. */
export function readBookingSelection(billHash: string): BookingSelection | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(selectionKey(billHash));
    if (!raw) return null;

    const parsed = JSON.parse(raw) as BookingSelection;
    return Array.isArray(parsed?.items) ? parsed : null;
  } catch {
    return null;
  }
}

/** Called once the bill is settled - there is nothing left to resume. */
export function clearBookingSelection(billHash: string): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.removeItem(selectionKey(billHash));
  } catch {
    // Scoped to this tab and gone with the session either way.
  }
}

/**
 * Hands a selection to the booking form across the navigation back to the business.
 *
 * The cart itself is restored directly by the caller - CartProvider wraps the whole app, so
 * the payment page can put the services back without any of this. Only the date needs
 * carrying, because it lives in BookingForm's own state and there is no shared place for it.
 */
export function markSelectionForResume(selection: BookingSelection): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.setItem(RESUME_KEY, JSON.stringify(selection));
  } catch {
    // The services are still restored; only the date prefill is lost.
  }
}

/**
 * Takes the pending selection, if there is one. Consumed on read.
 *
 * Read-and-delete rather than read-then-delete-later, so a customer who resumes and then
 * changes their mind about the date doesn't have it silently reapplied on a later visit.
 */
export function takeSelectionForResume(): BookingSelection | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(RESUME_KEY);
    if (!raw) return null;

    window.sessionStorage.removeItem(RESUME_KEY);
    return JSON.parse(raw) as BookingSelection;
  } catch {
    return null;
  }
}
