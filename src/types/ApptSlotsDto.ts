import { CampaignProps } from "./CampaignProps";

export interface ApptSlotsQueryDto {
  bizId?: number;
  itemIds?: number[];
  date?: string;
  dateTime?: string;
  notes?: string;
  bookingId?:number;
  roiId?: string;
  campId?: number;
  joinType?: number;
  requiresPayment?: boolean;
}

export interface ApptSlot {

  startTime?: string;
  endTime?: string;
  amount?: number;
}

export interface ApptSlotListResponse {
  slots: ApptSlot[];
  campInfo?: CampaignProps
}

export interface BookingConfirmation {
  bookingId: number;
  /**
   * The booking's token - what the business calls it out by and what the bill carries as its
   * code. This is the customer's reference; `bookingId` is an internal row id.
   */
  code?: string;
  date: string;
  time: string;
  custName: string;
  status?: string;
  /**
   * What the booking owes, if anything: "U" unpaid, "Y" partially paid, "P" paid. Absent when
   * there is nothing to pay.
   *
   * This is what says a booking needs paying. It replaced a `status === "PP"` test, which broke
   * silently when PENDING_PAYMENT was removed from the booking statuses - the booking was made,
   * a deposit bill was created, and the customer was simply never sent to the payment screen.
   */
  payStatus?: "U" | "Y" | "P";
  bizInfo: {
    name: string;
    logo: string;
    landmark: string;
  };
  items: string[];
  additionalDescription: string;
  accessToken: string;
  firstTimeUser?: number;
  /**
   * The deposit bill.s public handle, present whenever [payStatus] says something is owed.
   *
   * The handle and not the id: it is what the payment URL carries and what initiate resolves
   * against, so the id never needs to reach this client at all.
   */
  billHash?: string;
}

export interface VerifyBookingRequest {
  bizId: number;
  bookingId: number;
  otp: string;
  accessToken: string;
  name?: string;
}

export interface JwtToken {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: string;
  verified: number;
  role: string;
  loginType: string;
  profilePending: number;
  firstTimeUser: number;
  suid: number;
}

export interface VerifyBookingResponse {
  name: string;
  jwt: JwtToken;
}
/**
 * Whether this booking still owes money, and so should send the customer to the checkout
 * rather than straight to a confirmation.
 *
 * One place on purpose. The test this replaced - `status === "PP"` - was written out at four
 * separate call sites, and when PENDING_PAYMENT was removed from the booking statuses all four
 * silently became false together: the booking was created, a deposit bill was raised, and the
 * customer was shown a success toast and never sent to pay. A single predicate is what stops
 * the next change to this rule from having to be found in four places.
 */
export const isPaymentDue = (
  booking: Pick<BookingConfirmation, "billHash" | "payStatus">,
): boolean =>
  Boolean(booking.billHash) &&
  !!booking.payStatus &&
  /*
    Upper-cased before comparing, and not because the server is inconsistent - it sends "P".

    It sent "p" until the enum was re-cased, and this predicate went on returning true for a
    paid booking the whole time, because "P" !== "p". The symptom was a "Pay & Confirm" button
    offered on a booking that had already been paid for, which is the worst way for a casing
    change to show up. A one-character edit on the server should not be able to do that again.
  */
  booking.payStatus.toUpperCase() !== "P";
