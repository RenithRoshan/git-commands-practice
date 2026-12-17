/**
 * Loader for HitPay's drop-in checkout (hitpay.js).
 *
 * HitPay has no npm package equivalent to `@cashfreepayments/cashfree-js`, so the script is
 * injected once and driven through `window.HitPay`. See
 * https://docs.hitpayapp.com/apis/guide/online-payments
 *
 * Unlike Cashfree's checkout - which mounts into a container element we nominate - HitPay's
 * drop-in is a full-page overlay it owns. There is nothing to size or fit; it covers the
 * page and calls back when it closes.
 */

import { PaymentEnvironment } from "@/types/PaymentDto";

interface HitPayCallbacks {
  onClose?: () => void;
  onSuccess?: () => void;
  onError?: (error?: unknown) => void;
}

interface HitPayInitOptions {
  closeOnError?: boolean;
  /**
   * Which HitPay world the drop-in talks to. Both keys are what HitPay's own sample passes;
   * omitting them leaves the SDK on production, which is wrong for a sandbox payment request
   * and fails without saying so.
   */
  domain?: string;
  apiDomain?: string;
}

interface HitPaySdk {
  init(
    initLink: string,
    options: HitPayInitOptions,
    callbacks: HitPayCallbacks,
  ): void;
  toggle(options: { paymentRequest: string }): void;
}

declare global {
  interface Window {
    HitPay?: HitPaySdk;
  }
}

/**
 * The environment is the server's to state, not the client's to configure: it comes back on
 * the checkout block, derived from the credentials that created the payment request. A
 * build-time env var here could disagree with those credentials, and did.
 */
const HITPAY_HOSTS: Record<PaymentEnvironment, string> = {
  PRODUCTION: "hit-pay.com",
  SANDBOX: "sandbox.hit-pay.com",
};

/**
 * Resolves once `window.HitPay` is usable. Safe to call repeatedly: the script is injected
 * at most once and later callers reuse the same in-flight promise, so two payment attempts
 * in one session don't load it twice.
 */
let loader: Promise<HitPaySdk> | null = null;

function loadScript(environment: PaymentEnvironment): Promise<HitPaySdk> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("HitPay drop-in requires a browser"));
  }

  if (window.HitPay) return Promise.resolve(window.HitPay);

  if (!loader) {
    loader = new Promise<HitPaySdk>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `https://${HITPAY_HOSTS[environment]}/hitpay.js`;
      script.async = true;

      script.onload = () => {
        if (window.HitPay) {
          resolve(window.HitPay);
        } else {
          // The script loaded but didn't publish the global - treat as a failed load so the
          // caller falls back to the QR rather than hanging on a widget that never appears.
          loader = null;
          reject(new Error("HitPay script loaded without exposing window.HitPay"));
        }
      };

      script.onerror = () => {
        // Cleared so a retry can attempt a fresh load rather than reusing this rejection.
        loader = null;
        reject(new Error("Could not load the HitPay payment module"));
      };

      document.head.appendChild(script);
    });
  }

  return loader;
}

/**
 * Opens the drop-in for one payment request.
 *
 * Resolves as soon as the overlay has been opened - not when the payment finishes. The
 * outcome arrives through the callbacks, and (as with Cashfree) none of them are treated as
 * authoritative: the caller re-reads the payment status from our own server afterwards.
 */
export async function openHitPayCheckout(options: {
  initLink: string;
  paymentRequestId: string;
  environment: PaymentEnvironment;
  onClose?: () => void;
  onSuccess?: () => void;
  onError?: (error?: unknown) => void;
}): Promise<void> {
  const hitpay = await loadScript(options.environment);
  const host = HITPAY_HOSTS[options.environment];

  /*
    Logged because every way this can fail is invisible from the page: a wrong `initLink`
    (the merchant's Dashboard > Payment Links > Default link) still inits and toggles without
    complaint, and simply renders nothing. These two lines are what turn "the screen just sits
    there" into a diagnosable state - the link and host we used are right there in the console
    to compare against the dashboard.
  */
  console.info("HitPay drop-in init", { initLink: options.initLink, host });

  hitpay.init(
    options.initLink,
    { closeOnError: false, domain: host, apiDomain: host },
    {
      onClose: options.onClose,
      onSuccess: options.onSuccess,
      onError: options.onError,
    },
  );

  hitpay.toggle({ paymentRequest: options.paymentRequestId });

  console.info("HitPay drop-in toggled", {
    paymentRequestId: options.paymentRequestId,
  });
}

/**
 * Whether HitPay's drop-in actually put something on screen.
 *
 * The SDK gives no signal for this - `init` and `toggle` both return void and neither
 * complains about a default link that resolves to nothing. The overlay is an iframe pointed
 * at a HitPay host, so its presence is the only evidence available, and the caller uses it as
 * a watchdog before falling back to the hosted checkout page.
 */
export function isHitPayOverlayPresent(): boolean {
  if (typeof document === "undefined") return false;

  return document.querySelector('iframe[src*="hit-pay.com"]') !== null;
}
