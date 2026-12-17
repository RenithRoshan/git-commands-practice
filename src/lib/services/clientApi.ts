import { CityBusinessSummaryItem, HomeViewModel } from "@/types/HomeViewModel";
import {
  ApptSlotsQueryDto,
  ApptSlotListResponse,
  BookingConfirmation,
  VerifyBookingRequest,
  VerifyBookingResponse,
} from "@/types/ApptSlotsDto";
import {
  InitiateGatewayPaymentRequest,
  PaymentTransactionDto,
  StatusFlagDto,
} from "@/types/PaymentDto";
import { AvailableDay } from "@/types/AvailableDays";
import { BizCardModel } from "@/types/BizCardModel";
import { BizInfo } from "@/types/BizInfo";
import { ProfileResponse } from "@/types/LoginRes";
import { SendEnquiry } from "@/types/EnquiryDto";
import { getBaseUrl } from "../utils/utils";
import { ViewAllReviewProps } from "@/types/ViewAllReviews";
import { PreBookRequest } from "@/app/api/campaign/pre-book/route";
import { CreateNewBizPayload } from "@/types/CreateNewBiz";

// Home & City Data
export const getHomeData = async (): Promise<HomeViewModel> => {
  const res = await fetch("/api/home", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load home data");
  return res.json();
};

// Favourites
export const toggleFavourite = async (
  slug: string,
  offerId = 0,
): Promise<boolean> => {
  const res = await fetch(`/api/favourite?slug=${slug}&offerId=${offerId}`, {
    method: "POST",
    credentials: "include",
  });
  return res.ok;
};

export const removeFavourite = async (
  slug: string,
  offerId = 0,
): Promise<boolean> => {
  const res = await fetch(`/api/favourite?slug=${slug}&offerId=${offerId}`, {
    method: "DELETE",
    credentials: "include",
  });
  return res.ok;
};

export const getAvailableSlots = async (
  request: ApptSlotsQueryDto,
): Promise<ApptSlotListResponse> => {

  const params = new URLSearchParams();

  if (request.roiId !== undefined) {
    params.append("roi", String(request.roiId));
  }

  if (request.campId !== undefined) {
    params.append("campId", String(request.campId));
  }

  const url = `/api/biz/${request.bizId}/booking/available-slots${params.toString() ? `?${params.toString()}` : ""
    }`;
  const slotsRes = await fetch(url, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  const slotsData = await slotsRes.json();

  if (!slotsRes.ok) {
    console.error("getAvailableSlots failed:", slotsData);
    throw new Error(slotsData.message || slotsData.code || "Failed to fetch slots");
  }

  console.log("getAvailableSlots response:", JSON.stringify(slotsData));

  return slotsData;
};

export const getAvailableDays = async (
  bizId: number,
): Promise<AvailableDay[]> => {
  const res = await fetch(`/api/biz/${bizId}/booking/available-days`, {
    credentials: "include",
  });
  if (!res.ok) throw new Error("Failed to fetch days");
  return res.json();
};

export const confirmBooking = async (
  query: ApptSlotsQueryDto,
): Promise<BookingConfirmation> => {
  const params = new URLSearchParams();

  if (query.roiId !== undefined) {
    params.append("roi", String(query.roiId));
  }



  const url = `/api/biz/${query.bizId}/booking${params.toString() ? `?${params.toString()}` : ""
    }`;
  const res = await fetch(url,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(query),
    },
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || data.code || "Booking failed");
  }

  return data;
};

export const onVerifyBooking = async (
  request: VerifyBookingRequest,
): Promise<VerifyBookingResponse> => {
  const res = await fetch(
    `/api/biz/${request.bizId}/booking/verify-booking-otp`,
    {
      method: "POST",
      credentials: "include",
      body: JSON.stringify({
        bookingId: request.bookingId,
        otp: request.otp,
        accessToken: request.accessToken,
        name: request.name,
      }),
    },
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Booking Verify failed");
  }
  return res.json();
};

// Booking Payment (deposit / pay-to-confirm)
export const initiateGatewayPayment = async (
  request: InitiateGatewayPaymentRequest,
): Promise<PaymentTransactionDto> => {
  const res = await fetch(`/api/payments/gateway/initiate`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  const data = await res.json();

  if (!res.ok) {
    /*
      The server's own code is carried alongside the message, because one of them changes what
      the caller should do. `bill_not_found` means the booking behind this payment is gone -
      released, and the bill deleted with it - so retrying can never succeed and the page must
      stop rather than initiate again. Matching on the human-readable message instead would
      break the moment someone reworded it.
    */
    const error = new Error(data.message || data.code || "Failed to initiate payment");
    (error as Error & { code?: string }).code = data.code;
    throw error;
  }

  return data;
};

/**
 * How long a status read is given before it is abandoned.
 *
 * The one call on this page whose caller shows a screen *while it is in flight* - the payment
 * page's "Processing" state - which is why it is the one that needs a deadline. A `fetch` has
 * no timeout of its own, and on a phone it does not reliably fail either: switching to a UPI
 * app freezes the tab mid-request and the radio changes underneath it, so the promise can hang
 * for the rest of the document's life rather than reject. The page was then stuck on
 * "Processing" with the checkout unmounted behind it and no way back.
 *
 * Generous, because the server is not just reading its own row - it re-checks with the gateway
 * (Cashfree's Get Order API) before answering, and a slow answer is still the right one. The
 * point is only that the wait ends.
 */
const STATUS_READ_TIMEOUT_MS = 20000;

/**
 * The deadline as a signal, or nothing where the browser has no `AbortSignal.timeout`.
 *
 * iOS Safari only gained it in 16, and this page's whole problem is older phones. Calling it
 * blind would throw before the request was even made, so every status read would become a
 * read that could not confirm - the exact failure this deadline exists to prevent, on the
 * devices that need it most. Where it is missing the read simply has no timeout, which is
 * what it had before, and the pending poll remains the backstop.
 */
const statusReadSignal = (): AbortSignal | undefined =>
  typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function"
    ? AbortSignal.timeout(STATUS_READ_TIMEOUT_MS)
    : undefined;

export const getGatewayPaymentStatus = async (
  paymentRequestId: string,
): Promise<PaymentTransactionDto> => {
  const res = await fetch(
    `/api/payments/gateway/status/${paymentRequestId}`,
    {
      credentials: "include",
      cache: "no-store",
      // Rejects with an AbortError, which callers already treat as "could not confirm" -
      // never as a failed payment. Only the server may say a payment failed.
      signal: statusReadSignal(),
    },
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || data.code || "Failed to get payment status");
  }

  return data;
};

export const cancelGatewayPayment = async (
  paymentRequestId: string,
): Promise<StatusFlagDto> => {
  const res = await fetch(
    `/api/payments/gateway/cancel/${paymentRequestId}`,
    { method: "POST", credentials: "include", cache: "no-store" },
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || data.code || "Failed to cancel payment");
  }

  return data;
};

/**
 * Cancels a payment from inside a page that is going away.
 *
 * The ordinary `cancelGatewayPayment` cannot be used here: a normal `fetch` is cancelled along
 * with the document, so a request started during unload usually never leaves the browser. The
 * two mechanisms below are the only ones specified to outlive the page, which is exactly the
 * guarantee this needs - the whole point is to release the slot for a customer who is no
 * longer around to release it themselves.
 *
 * Fire-and-forget by necessity: there is no page left to hear a reply, so nothing here reports
 * success and nothing throws. Treat it as a best effort. The browser may refuse it outright
 * (`sendBeacon` returns false when the queue is full, and neither path is guaranteed on a
 * force-quit or a lost network), so it must never be the only thing that releases a slot.
 */
export const cancelGatewayPaymentOnUnload = (paymentRequestId: string): void => {
  const url = `/api/payments/gateway/cancel/${paymentRequestId}`;

  // Same-origin, so cookies ride along and the session is authenticated exactly as it is for
  // the ordinary call.
  if (typeof navigator !== "undefined" && navigator.sendBeacon?.(url)) return;

  // `keepalive` makes the same promise for `fetch`. Reached when sendBeacon is unavailable or
  // declined the payload.
  try {
    void fetch(url, {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      keepalive: true,
    });
  } catch {
    // Nothing to report to and nowhere to report it - the page is already going.
  }
};

// User Profile
export const getMiniUserProfile = async (): Promise<ProfileResponse> => {
  const res = await fetch("/api/auth/me", {
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Unauthorized");
  return res.json();
};

export const getUserProfile = async (): Promise<ProfileResponse> => {
  const res = await fetch("/api/user", {
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Unauthorized");
  return res.json();
};

// Business & Search
export const getBizProfile = async (slug: string): Promise<BizInfo> => {
  const res = await fetch(`/api/biz/${slug}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Business not found");
  return res.json();
};

export const searchBusinesses = async (
  term: string,
  city: string,
): Promise<BizCardModel[]> => {
  const res = await fetch("/api/biz/search", {
    method: "POST",
    credentials: "include",
    body: JSON.stringify({ name: term, city, area: "" }),
  });
  if (!res.ok) return [];
  const data = await res.json();
  return data.map((item: any) => BizCardModel.fromJson(item));
};

export const exploreCities = async (
  city: string = "",
  area: string = "",
  latitude: number = 0.0,
  longitude: number = 0.0,
): Promise<CityBusinessSummaryItem[]> => {
  const response = await fetch("/api/home/explore-cities", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      city: city,
      area: area,
      latitude: latitude,
      longitude: longitude,
    }),
  });

  return await response.json();
};

export const sendEnquiry = async (enq: SendEnquiry): Promise<SendEnquiry> => {
  const res = await fetch("/api/biz/sales-enq", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(enq),
  });

  if (!res.ok) {
    let errorMessage = "Send Enquiry failed";
    try {
      const err = await res.json();
      errorMessage = err?.error || err?.message || errorMessage;
    } catch (_) { }

    throw new Error(errorMessage);
  }
  return res.json();
};

// Add Biz
export const postAddBiz = async (
  payload: CreateNewBizPayload,
): Promise<CreateNewBizPayload> => {
  const res = await fetch(`/api/add-biz`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    let errorMessage = "Send Enquiry failed";
    try {
      const err = await res.json();
      errorMessage = err?.error || err?.message || errorMessage;
    } catch (_) {}

    throw new Error(errorMessage);
  }
  return await res.json();
};


export const sendReview = async (review: any): Promise<any> => {
  const res = await fetch("/api/customer/review", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(review),
  });

  if (!res.ok) {
    let errorMessage = "Submit Review failed";
    try {
      const err = await res.json();
      errorMessage = err?.error || err?.message || errorMessage;
    } catch (_) { }

    throw new Error(errorMessage);
  }
  return res.json();
};

//view all reviews
export const viewAllReviews = async (
  rating = 0,
  pageSize = 10,
  pageNo = 1,
  slug: string,
): Promise<ViewAllReviewProps> => {
  const res = await fetch(`/api/reviews`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      rating,
      pageSize,
      pageNo,
      slug,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || "Failed to fetch reviews");
  }

  return res.json();
};
