/**
 * `@cashfreepayments/cashfree-js` ships no type definitions - it is a thin loader that
 * injects Cashfree's hosted SDK at runtime, so the real contract lives on their side.
 * These declarations cover only the surface we use (v3 SDK, `checkout` with an inline
 * `redirectTarget`); widen them if we adopt more of the SDK.
 */
declare module "@cashfreepayments/cashfree-js" {
  export interface CashfreeLoadOptions {
    mode: "sandbox" | "production";
  }

  export interface CashfreeCheckoutOptions {
    /** From our backend's create-order response. Scoped to one order, and short-lived. */
    paymentSessionId: string;

    /**
     * Passing an HTMLElement renders the checkout *inside* that element - this is what
     * keeps payment methods on our own page. The string values are the redirect-based
     * modes we deliberately don't use: "_self" navigates away, "_blank" opens a tab,
     * "_modal" overlays Cashfree's own modal.
     */
    redirectTarget?: HTMLElement | "_self" | "_blank" | "_modal";

    appearance?: Record<string, unknown>;
  }

  export interface CashfreeCheckoutError {
    type?: string;
    code?: string;
    message?: string;
  }

  /**
   * Resolves once the payment attempt finishes, *whatever* the outcome - `paymentDetails`
   * being present does not mean the payment succeeded. Only our server's Get Order
   * verification decides that.
   */
  export interface CashfreeCheckoutResult {
    error?: CashfreeCheckoutError;

    /** True when the SDK had to fall back to a full redirect (e.g. inside an in-app browser). */
    redirect?: boolean;

    paymentDetails?: {
      paymentMessage?: string;
      [key: string]: unknown;
    };
  }

  export interface Cashfree {
    checkout(options: CashfreeCheckoutOptions): Promise<CashfreeCheckoutResult>;
  }

  /** Resolves to null when called in a server environment. */
  export function load(options: CashfreeLoadOptions): Promise<Cashfree | null>;
}
