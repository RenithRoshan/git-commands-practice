export type PaymentTransactionStatus = "CR" | "PE" | "SU" | "FA" | "CA" | "EX";

/** PaymentGateway.dbVal on the backend, which is what @JsonValue puts on the wire. */
export type PaymentGatewayCode = "HTP" | "NET" | "CFR" | "RZP" | "PTM" | "";

/**
 * How the payment is put in front of the customer - the one vocabulary all gateways are
 * described in.
 *
 * `ORDER` is an in-page checkout (`paymentSessionId`, mounted by the gateway's SDK);
 * `LINK` is a hosted page or QR (`qrPayload` / `qrImageBase64`). Sent as a *preference* on
 * the request and returned on the response as a statement of what was actually given -
 * only Cashfree supports ORDER today, so asking for it on HitPay or NETS yields LINK.
 */
export type PaymentPresentation = "LINK" | "ORDER";

/**
 * Everything needed to mount an in-page checkout, in gateway-neutral terms. Present only
 * when `presentation === "ORDER"`.
 *
 * Switch on `provider` to pick the SDK; pass `handle` to it. This is what keeps the choice
 * driven by what the server sent rather than by the client knowing which gateway each
 * business runs on.
 */
export interface PaymentCheckoutDto {
  provider: PaymentGatewayCode;
  /** Cashfree's payment_session_id, HitPay's payment_request_id. */
  handle: string;
  /** HitPay's merchant "default link", required by `HitPay.init`. Null for Cashfree. */
  initLink?: string;
  /**
   * Which of the gateway's worlds `handle` was minted in, derived server-side from the
   * credentials that minted it. Load the SDK from this rather than from a build-time env
   * var: the two are set independently, and a client pointed at the wrong world is handed a
   * handle the SDK cannot use, with nothing in the failure saying why.
   */
  environment: PaymentEnvironment;
}

/** Mirrors the backend `PaymentEnvironment` enum. */
export type PaymentEnvironment = "SANDBOX" | "PRODUCTION";

export interface InitiateGatewayPaymentRequest {
  /**
   * Which bill to pay, as its public handle.
   *
   * This client sends the handle and never the id. Bill ids are sequential, so a URL or payload
   * built from one advertises roughly how many bills exist and what the neighbouring ones are
   * called; the server resolves the handle instead.
   */
  billHash: string;
  amount?: number;
  currency?: string;
  customerEmail?: string;
  customerPhone?: string;
  customerName?: string;
  redirectUrl?: string;
  custId?: number;
  suid?: number;

  /**
   * The presentation this client would like. Leave unset (or "LINK") for the staff in-store
   * flow, which needs a QR on screen to show the customer. Always read `presentation` off
   * the response rather than assuming the request was honoured.
   */
  mode?: PaymentPresentation;
}

export interface PaymentTransactionDto {
  id: number;
  billId: number;
  paymentRequestId: string;
  status: PaymentTransactionStatus;
  statusReason?: string;
  amount: number;
  currency: string;
  qrPayload?: string;
  qrImageBase64?: string;
  gateway?: PaymentGatewayCode;

  /**
   * Present only when `presentation === "ORDER"` - the handle the gateway's SDK mounts
   * against. Branch on `presentation`, not on this being set.
   */
  paymentSessionId?: string;

  /**
   * When this checkout stops being payable, as epoch milliseconds, or absent where there is
   * no hold window.
   *
   * An absolute instant rather than a remaining duration, because the customer leaves this
   * page and comes back - to a UPI app, to a wallet, or by refreshing - and a duration would
   * restart the clock every time, holding the slot for several times the intended window.
   *
   * The server enforces the same deadline at the gateway. Reaching zero here is a prompt to
   * ask the server what happened, never a licence to declare the payment dead.
   */
  expiresAt?: number;

  /**
   * What the customer is actually being given, whatever was requested. This is the field to
   * branch on: "ORDER" means mount the in-page widget, anything else means the customer goes
   * to a hosted page (or, for the staff flow, the QR).
   *
   * Optional because an API predating this field simply won't send it - which reads as
   * "not ORDER", the correct interpretation for a server that has no in-page checkout.
   */
  presentation?: PaymentPresentation;

  /** Set exactly when `presentation === "ORDER"`. */
  checkout?: PaymentCheckoutDto;

  /**
   * The gateway's hosted checkout page, when it has one (Cashfree `link_url`, HitPay `url`).
   * Null for NETS, which is QR-only. This is what a browser uses when no in-page checkout is
   * available - a real payment page beats asking the customer to scan their own screen.
   */
  checkoutUrl?: string;
  urlHash?: string;
  billInfo?: unknown;
}

export const isTerminalPaymentStatus = (status: PaymentTransactionStatus) =>
  status === "SU" || status === "FA" || status === "CA" || status === "EX";

export interface StatusFlagDto {
  status: boolean;
}

/*
  The Cashfree-specific create-order / verify shapes lived here. They went with the endpoints
  they described: initiateGatewayPayment (mode "ORDER") returns the same payment session in
  PaymentTransactionDto's `checkout` block, and getGatewayPaymentStatus covers the verify.
*/
