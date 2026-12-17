"use client";

/**
 * A checkout built from Cashfree's individual components rather than its drop-in.
 *
 * The drop-in renders every method Cashfree supports in one widget it owns; this renders our
 * own method chooser and mounts only the component for the method chosen. Same order and the
 * same `paymentSessionId` behind it - the difference is entirely in what the customer sees.
 *
 * The component names here were verified against the live v3 SDK. There is deliberately no
 * `card` component: cards are four separate elements we lay out ourselves, which is what keeps
 * the card data inside Cashfree's iframes and this page out of PCI scope. Never replace these
 * with plain inputs.
 *
 * What this file does NOT do is decide whether a payment succeeded. `pay()` resolving means
 * the attempt finished, not that money moved - exactly as with the drop-in - so the outcome is
 * handed back to the caller, which asks our own server.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { load } from "@cashfreepayments/cashfree-js";
import {
  ChevronRight,
  CreditCard,
  Landmark,
  Loader2,
  QrCode,
  Smartphone,
  Wallet as WalletIcon,
} from "lucide-react";
import { ColorScheme } from "@/types/BizInfo";
import { PaymentEnvironment } from "@/types/PaymentDto";

/**
 * The SDK ships no type declarations - the npm package is a loader for
 * sdk.cashfree.com/js/v3/cashfree.js and nothing more - so the surface we use is declared
 * here. Every member below was read off a live instance rather than guessed.
 */
interface CashfreeComponent {
  mount(target: string | HTMLElement): void;
  unmount(): void;
  destroy(): void;
  on(event: string, handler: (data: unknown) => void): void;
  /**
   * Pushes new `values` into a mounted component. Only the keys that component declares as
   * accepted are kept - see the CVV wiring in the mounting effect.
   */
  update(values: Record<string, unknown>): void;
  isComplete(): boolean;
}

interface CashfreeSdk {
  create(component: string, options: Record<string, unknown>): CashfreeComponent;
  pay(options: {
    paymentMethod: CashfreeComponent;
    paymentSessionId: string;
    returnUrl?: string;
  }): Promise<CashfreePayResult>;
}

/**
 * What `pay()` reports, whether it resolves or rejects - both carry this same shape. See
 * `runPayment` for why the distinction between the two matters and why it is erased there.
 */
interface CashfreePayResult {
  error?: { message?: string };
  redirect?: boolean;
}

/**
 * Takes a component off the page AND out of the SDK's books.
 *
 * The second half is the part that matters, and the reason this is a function rather than two
 * lines at the call site.
 *
 * The SDK keeps every component `create()` ever returned in one internal registry, and `pay()`
 * walks that whole registry rather than just the component it was handed: any entry whose name
 * is one of the paying component's dependencies - `cardCvv`, `cardHolder`, `cardExpiry` for a
 * card - and which is not complete fails the payment outright, with `cardCvv is not complete`.
 * `destroy()` is the only thing that removes an entry.
 *
 * And `destroy()` is easy to lose. It reads the component's parent element *before* calling
 * `unmount()`, which is what clears that reference - so the natural-looking `unmount()` then
 * `destroy()` throws on the second call and never reaches the registry. Every torn-down card
 * field then stayed on the books as a permanently-incomplete dependency, so the second card
 * payment of a session - and in development, thanks to StrictMode's double mount, the first -
 * could not be made at all. That is the bug this function exists to prevent recurring.
 *
 * The retry covers the same trap sprung from the other side: the SDK calls `unmount()` itself
 * when a component reports `loaderror`, so a failed component arrives here already detached.
 * Handing it a throwaway parent lets `destroy()` run to the registry, which is all we want
 * from it.
 */
function destroyComponent(component: CashfreeComponent | null | undefined) {
  if (!component) return;

  try {
    component.destroy();
    return;
  } catch {
    /* already unmounted - see above */
  }

  try {
    (component as unknown as { _parent: HTMLElement })._parent =
      document.createElement("div");
    component.destroy();
  } catch (err) {
    // Nothing further to try. Logged rather than swallowed because the consequence is silent
    // and delayed: the entry stays on the SDK's books and fails a later payment.
    console.error("Cashfree component could not be destroyed", err);
  }
}

/**
 * Flattens a component event into one string.
 *
 * The same rule the QR watchdog follows, and for the same reason: Next's dev error overlay
 * renders a logged object as `{}`, so passing the payload as a second console argument hands
 * whoever is debugging an empty pair of braces exactly when they need the reason. That is not
 * hypothetical - it is how `upiQr failed to load: {}` reached a bug report with nothing in it.
 *
 * Read field by field rather than stringified: these payloads carry DOM nodes (`node`), React
 * attaches its fiber to those, and the fiber points back - so `JSON.stringify` throws on the
 * circular structure, from inside the very handler meant to report a failure.
 */
function describeComponentEvent(data: unknown): string {
  const payload = data as {
    error?: { type?: string; code?: string; message?: string };
    kind?: string;
    mounted?: boolean;
    ready?: boolean;
  } | null;

  return (
    `type=${payload?.error?.type ?? "none"} ` +
    `code=${payload?.error?.code ?? "none"} ` +
    `message=${payload?.error?.message ?? "none"} ` +
    `kind=${payload?.kind ?? "none"} ` +
    `mounted=${String(payload?.mounted)} ready=${String(payload?.ready)}`
  );
}

export type CashfreeMethod = "card" | "upi" | "netbanking" | "wallet";

/*
  `upiApp` (the intent hand-off to GPay/PhonePe) is deliberately not offered: it never reaches
  a ready state outside a mobile browser, and an option that silently renders nothing is worse
  than one that isn't there. The QR covers the same customers - they scan it with the very app
  the intent would have opened.
*/

/**
 * Net banking and wallets are NOT selectors.
 *
 * `create("netbanking", {})` emits `loaderror: missing_data_netbankingBankName`, and the wallet
 * equivalent asks for `phone` and `provider`. Each renders the flow for *one* bank or wallet
 * that we name, which means the list the customer picks from has to be ours.
 */
/**
 * A payable brand, and how to draw its mark.
 *
 * Real logos are trademarked files, not something that can be reconstructed in code, so they
 * are loaded from `public/assets/images/payments/` by convention: `<logo>.svg`, lowercased.
 * Drop a file in and it appears; until then the tinted monogram stands in.
 *
 * The fallback is not a placeholder to be tidied away later - it is what keeps the checkout
 * whole when an asset is missing, misnamed, or slow. A payment method that renders as a blank
 * square is one a customer won't press.
 */
interface Brand {
  /**
   * What Cashfree is told. NOT a display name and not ours to invent - see [BANKS].
   */
  code: string;
  label: string;
  /**
   * Our own asset slug, kept separate from [code] so the logo files stay readable
   * (`hdfc.svg`, not `hdfcr.svg`) and survive a bank code being corrected.
   */
  logo: string;
  /** Two or three letters for the monogram fallback. */
  short: string;
  /** The brand's colour, for the fallback tile. */
  tint: string;
}

/**
 * Where a brand's logo lives if it has been added. See [Brand].
 *
 * PNG rather than SVG, which is the opposite of the usual preference and deliberate here. These
 * marks come from Cashfree's own payment-icon set, and most of its "SVG" files are a base64 PNG
 * in an SVG wrapper - ICICI's is 347KB that way against 2.7KB as a 128px PNG. Nothing is drawn
 * larger than 28px, so the raster costs no fidelity and the vector bought none.
 */
const logoPath = (logo: string) =>
  `/assets/images/payments/${logo.toLowerCase()}.png`;

/*
  `code` is Cashfree's own five-character retail net-banking code, and it is the whole reason
  this method used to fail.

  It reads like an abbreviation of the bank's name and is not one: it is the IFSC prefix with a
  trailing R for retail (C for corporate). "SBI" is not a bank Cashfree knows - "SBINR" is - and
  the atom posts whatever it is given straight through as `netbanking_bank_name`, so a plausible
  guess comes back from the gateway as a 503 with "something went wrong" rather than as anything
  that names the real problem. Every code below is Cashfree's, cross-checked against the alias
  table their own logo library ships.

  The retail code is the right one for a customer paying for their own booking; the corporate
  variants (UTIBC, HDFCC, ...) are for business accounts and are deliberately not offered.

  The list is the set Cashfree has activated for this account, not every bank they support -
  offering one that is switched off just hands the customer a refusal. SBI, HDFC, ICICI,
  Kotak and IDFC First are therefore absent; add them back only once Cashfree enables them.
*/
const BANKS: Brand[] = [
  { code: "AUBLR", logo: "aus", label: "AU Small Finance Bank", short: "AU", tint: "#F36F21" },
  { code: "UTIBR", logo: "axis", label: "Axis Bank", short: "AX", tint: "#97144D" },
  { code: "BARBR", logo: "bob", label: "Bank of Baroda", short: "BO", tint: "#F15A22" },
  { code: "BKIDR", logo: "boi", label: "Bank of India", short: "BI", tint: "#00539B" },
  { code: "MAHBR", logo: "bom", label: "Bank of Maharashtra", short: "BM", tint: "#E31E24" },
  { code: "CSBKR", logo: "csb", label: "CSB Bank", short: "CS", tint: "#1C4E9D" },
  { code: "CNRBR", logo: "canara", label: "Canara Bank", short: "CA", tint: "#00694E" },
  { code: "CBINR", logo: "cbi", label: "Central Bank of India", short: "CB", tint: "#D4202B" },
  { code: "DCBLR", logo: "dcb", label: "DCB Bank", short: "DC", tint: "#8A1538" },
  { code: "DEUTR", logo: "deutsche", label: "Deutsche Bank", short: "DB", tint: "#0018A8" },
  { code: "DLXBR", logo: "dhanlakshmi", label: "Dhanlakshmi Bank", short: "DL", tint: "#00796B" },
  { code: "ESFBR", logo: "equitas", label: "Equitas Small Finance Bank", short: "EQ", tint: "#8B1E3F" },
  { code: "IBKLR", logo: "idbi", label: "IDBI Bank", short: "IB", tint: "#00836C" },
  { code: "IDIBR", logo: "indian", label: "Indian Bank", short: "IN", tint: "#1C3F94" },
  { code: "IOBAR", logo: "iob", label: "Indian Overseas Bank", short: "IO", tint: "#003C7E" },
  { code: "INDBR", logo: "indusind", label: "IndusInd Bank", short: "II", tint: "#8B2A33" },
  { code: "KARBR", logo: "karnatka", label: "Karnataka Bank", short: "KB", tint: "#0B4C8C" },
  { code: "KVBLR", logo: "karur", label: "Karur Vysya Bank", short: "KV", tint: "#F58220" },
  { code: "PSIBR", logo: "psb", label: "Punjab & Sind Bank", short: "PS", tint: "#F7941D" },
  { code: "PUNBR", logo: "pnb", label: "Punjab National Bank", short: "PN", tint: "#A6192E" },
  { code: "RATNR", logo: "rbl", label: "RBL Bank", short: "RB", tint: "#21409A" },
  { code: "SRCBR", logo: "saraswat", label: "Saraswat Bank", short: "SA", tint: "#C8102E" },
  { code: "SIBLR", logo: "sib", label: "South Indian Bank", short: "SI", tint: "#E2231A" },
  { code: "TMBLR", logo: "tmb", label: "Tamilnad Mercantile Bank", short: "TM", tint: "#0072BC" },
  { code: "UCBAR", logo: "uco", label: "UCO Bank", short: "UC", tint: "#0B3C8D" },
  { code: "UBINR", logo: "union", label: "Union Bank of India", short: "UN", tint: "#1B3F8B" },
  { code: "YESBR", logo: "yes", label: "Yes Bank", short: "YE", tint: "#00518F" },
];

/*
  Cashfree's `app` provider names, which are not always the brand's own name: Amazon Pay is
  `amazon`, and `amazonpay` - the obvious guess, and what was here - is not a provider they
  recognise.
*/
const WALLETS: Brand[] = [
  { code: "phonepe", logo: "phonepe", label: "PhonePe", short: "Pe", tint: "#5F259F" },
  { code: "mobikwik", logo: "mobikwik", label: "MobiKwik", short: "Mk", tint: "#2D3E50" },
  { code: "ola", logo: "ola", label: "OLA Money", short: "Ol", tint: "#C8D400" },
  { code: "airtel", logo: "airtel", label: "Airtel Money", short: "Ar", tint: "#E40000" },
];

/** Cashfree wants a bare 10-digit number for the wallet's registered phone. */
const PHONE_PATTERN = /^\d{10}$/;

/**
 * How long the QR gets to draw before the customer is offered a way past it.
 *
 * Long enough that a slow phone on a slow connection isn't cut off mid-render, short enough
 * that nobody sits watching a spinner wondering whether the page is broken.
 */
const QR_RENDER_TIMEOUT_MS = 12000;

/**
 * How many extra times the QR is asked to mount after a `mount_timeout`.
 *
 * One. The SDK allows this atom ten seconds to load and then gives up with "please try mounting
 * again" - so a single slow load, on a phone on mobile data, cost the QR for the whole session.
 * A second attempt is cheap and usually enough.
 *
 * Not more than one, deliberately: past that, the failure is not slowness, and retrying a
 * session the atom will not accept just delays the placeholder the customer needs to see.
 */
const QR_MOUNT_RETRIES = 1;

/**
 * How big the QR is asked to be drawn, in CSS pixels.
 *
 * Passed to the component as `values.size`. A `upiQr` created without a size renders an iframe
 * 340px wide and *zero* pixels tall, which is what left this box empty to begin with.
 */
const QR_SIZE = 240;

/**
 * How tall the frame is, and how much it is then shrunk.
 *
 * Two numbers because an iframe's height is a viewport onto its document, not a scaling factor.
 * Making it small does not shrink the code, it crops it - a top slice at 240px, roughly half at
 * 420px. The SDK draws well past the size `values.size` asks for, so the frame is instead given
 * enough height to contain the whole document, and the result is scaled down afterwards.
 *
 * The scaling is `zoom`, and specifically NOT `transform: scale`. A cross-origin iframe inside a
 * transformed, overflow-cropped ancestor paints nothing at all in Chrome - it is promoted to its
 * own compositing layer and never drawn - which is precisely how this box went blank when it was
 * tried. `zoom` scales during layout instead, so the frame is still an ordinary painted box.
 * The other virtue of `zoom` is how it fails: a browser that ignores it renders the QR at full
 * size, which is ugly but scannable, where the transform failed to an empty square.
 *
 * [QR_FRAME_HEIGHT] is deliberately over-generous - surplus height costs only whitespace once
 * zoomed, while too little clips the code and makes it unscannable.
 */
/*
  Trimmed from 900. Cashfree's page is top-aligned - the code sits near the top with a long tail
  of empty space under it - so the frame's height is exactly the bottom padding, and cutting it
  is what both shrinks the box and evens the gaps above and below the code.

  Cut cautiously: surplus is only untidy, while a frame shorter than the document clips the
  bottom of the code and makes it unscannable.
*/
const QR_FRAME_HEIGHT = 400;
/**
 * How much of the frame's top is cut away, in the frame's own pixels.
 *
 * Held at zero deliberately. Cropping from the top looked like the way to close the gap above
 * the code, and it is not: at 220 it ate most of the code itself, which means the empty band is
 * not padding sitting above the QR the way it appears to be. Until the frame has actually been
 * measured, nothing here cuts into it - a code with space around it is merely untidy, a code
 * with its top sliced off cannot be scanned at all.
 */
const QR_TOP_TRIM = 0;

/*
  0.3 rendered the whole code but too small to scan, and 0.42 was still small. Raised again,
  which costs card height: with no trim, zoom is the only thing setting the size.
*/
const QR_ZOOM = 0.65;

/** What the customer actually sees: the frame, less the trimmed band, scaled. */
const QR_DISPLAY_HEIGHT = (QR_FRAME_HEIGHT - QR_TOP_TRIM) * QR_ZOOM;

const METHOD_LABELS: Record<CashfreeMethod, string> = {
  card: "Card",
  upi: "UPI",
  netbanking: "Net Banking",
  wallet: "Wallet",
};

const METHOD_ICONS: Record<CashfreeMethod, typeof CreditCard> = {
  card: CreditCard,
  upi: Smartphone,
  netbanking: Landmark,
  wallet: WalletIcon,
};

/**
 * One line under each label, naming what the method actually is.
 *
 * "Net Banking" and "Wallet" are category names, not recognisable things - a customer scanning
 * the rail is looking for *their* bank or *their* wallet, and the label alone does not say
 * whether it is in there. Kept to a handful of words because the rail is narrow and this is a
 * recognition aid, not a description.
 */
const METHOD_HINTS: Record<CashfreeMethod, string> = {
  upi: "Any UPI app",
  card: "Visa & RuPay cards",
  netbanking: "All major banks",
  wallet: "PhonePe, MobiKwik & more",
};

const METHOD_ORDER: CashfreeMethod[] = ["upi", "card", "netbanking", "wallet"];

/**
 * What to say when Cashfree refuses an instrument as `payment_method_unsupported`.
 *
 * Cashfree enables payments per *instrument*, not per method: a business can accept PhonePe
 * but not Paytm, Visa debit but not Visa credit. So the message names the thing that was
 * actually refused and points at the nearest thing that isn't - staying inside the method
 * wherever the method still has working options, because sending a customer away from a rail
 * where the next row down would have worked is how a refusal turns into an abandoned booking.
 *
 * Cards are the exception: the customer picks the card, not a listed option, so the only useful
 * advice is to try a different one.
 *
 * A module-level function rather than a closure so `runPayment` can call it without taking the
 * current selection as a dependency - see [methodRef].
 */
function unsupportedMessage(
  method: CashfreeMethod,
  wallet: string | undefined,
  bank: string | undefined,
): string {
  switch (method) {
    case "wallet": {
      const name = WALLETS.find((option) => option.code === wallet)?.label;
      return `${name ?? "That wallet"} isn't accepted by this business. Please choose a different wallet.`;
    }
    case "netbanking": {
      const name = BANKS.find((option) => option.code === bank)?.label;
      return `${name ?? "That bank"} isn't accepted by this business. Please choose a different bank.`;
    }
    case "card":
      return "This business doesn't accept that type of card. Please try a different card, or use another payment method.";
    default:
      return `${METHOD_LABELS[method]} isn't available for this business. Please use another payment method.`;
  }
}

/**
 * Mount points. Cashfree mounts into a selector, so each slot needs a stable, unique id -
 * hence ids rather than refs.
 */
const SLOT = {
  cardNumber: "cf-card-number",
  cardExpiry: "cf-card-expiry",
  cardCvv: "cf-card-cvv",
  cardHolder: "cf-card-holder",
  upiQr: "cf-upi-qr",
  upiCollect: "cf-upi-collect",
  netbanking: "cf-netbanking",
  wallet: "cf-wallet",
} as const;

export interface CashfreeMethodsCheckoutProps {
  paymentSessionId: string;
  environment: PaymentEnvironment;
  /** Rendered on the pay button, e.g. "₹450.00". */
  amountLabel: string;
  /** Prefills the wallet's registered number. Bare 10 digits, or omitted. */
  customerPhone?: string;
  /**
   * Who is being paid, shown in the rail's merchant band. Undefined for a customer who
   * arrived by URL with no booking hand-off - the band then names the action instead.
   */
  merchantName?: string;
  /** The business's logo. Falls back to a monogram when absent or broken. */
  merchantLogo?: string;
  colorScheme?: ColorScheme;
  /**
   * The payment attempt finished. Says nothing about whether it succeeded - the caller
   * re-reads the status from our server, which is the only thing allowed to settle a bill.
   */
  onAttemptFinished: () => void;
  /**
   * The customer may now be paying, and this page may lose them to it. Fires before the SDK is
   * called, and when a QR is revealed, because what comes next may be a full navigation - 3-D
   * Secure, a bank page - or a UPI app on another device. The caller needs to know before the
   * page starts going away, not after.
   */
  onAttemptStarted: () => void;
  /**
   * The customer wants to give up. Sits beside the pay button, where the decision is actually
   * made, so the alternative to paying is in the same place as paying.
   *
   * Does not cancel by itself - the caller opens a confirmation. Directly beside the primary
   * action is precisely where a mis-tap is most likely, and cancelling on the tap would throw
   * away a live checkout.
   */
  onCancel: () => void;
  /** The SDK could not be loaded or a component could not be rendered. */
  onUnavailable: (reason: string) => void;
}

export default function CashfreeMethodsCheckout({
  paymentSessionId,
  environment,
  amountLabel,
  customerPhone,
  merchantName,
  merchantLogo,
  colorScheme,
  onAttemptFinished,
  onAttemptStarted,
  onCancel,
  onUnavailable,
}: CashfreeMethodsCheckoutProps) {
  const [sdk, setSdk] = useState<CashfreeSdk | null>(null);
  const [method, setMethod] = useState<CashfreeMethod>("upi");
  const [isMounting, setIsMounting] = useState(true);
  // Two states, not one: `requested` is the customer's tap, `visible` is the code actually
  // having drawn. The gap between them is a spinner rather than an empty box.
  const [isQrRequested, setIsQrRequested] = useState(false);
  const [isQrVisible, setIsQrVisible] = useState(false);
  /**
   * The session's one QR attempt has been used. Mirrors `qrStartedForSessionRef` purely so the
   * render can see it - a ref alone would not re-render the placeholder.
   */
  const [isQrSpent, setIsQrSpent] = useState(false);
  /** The QR was asked for and never drew. See the watchdog below. */
  const [isQrFailed, setIsQrFailed] = useState(false);

  /*
    Which mounted elements currently hold a complete value, keyed by slot.

    State rather than a ref, because the pay button's enabled-ness is derived from it and a ref
    would not re-render. Fed by the SDK's own `change`/`ready` events, which carry a `complete`
    flag per element - the card number knows when it holds sixteen valid digits and we do not,
    since we never see them.
  */
  const [complete, setComplete] = useState<Record<string, boolean>>({});
  const [isPaying, setIsPaying] = useState(false);
  const [payError, setPayError] = useState<string>();

  /*
    A method the account has switched off is reported in words and otherwise left alone.

    It used to be struck through and disabled once `payment_method_unsupported` came back. That
    is accurate and it looks broken - a crossed-out row on a payment screen reads as a fault in
    the page rather than as a choice this business hasn't enabled, and it puts a dead-looking
    control in front of every customer who tried it. The message below the form says the same
    thing without making the checkout look damaged.
  */

  // The bank/wallet the customer picked from our own list, and the phone a wallet is
  // registered to. Nothing is mounted for these methods until a choice exists, because the
  // component is created *for* that choice.
  const [bank, setBank] = useState<string>();
  const [wallet, setWallet] = useState<string>();
  const [phone, setPhone] = useState(customerPhone ?? "");

  const isPhoneValid = PHONE_PATTERN.test(phone);

  /*
    The number the wallet component is actually built with, held apart from the field the
    customer is typing in.

    The mounting effect below tears down and rebuilds every component it owns whenever one of
    its dependencies changes, and with the raw `phone` in that list it did so on every
    keystroke: ten teardowns and ten fresh sets of iframes to enter one number, each rebuild
    also resetting the card fields of anyone who wandered over from that tab. Settling the
    value first means one mount for one number.
  */
  const [committedPhone, setCommittedPhone] = useState(customerPhone ?? "");
  const isCommittedPhoneValid = PHONE_PATTERN.test(committedPhone);

  useEffect(() => {
    // Long enough to cover the gap between digits, short enough that the wallet list doesn't
    // feel like it is lagging behind the number above it.
    const timer = window.setTimeout(() => setCommittedPhone(phone), 400);
    return () => window.clearTimeout(timer);
  }, [phone]);

  /*
    The profile is fetched after this component first renders, so the initial state above is
    usually empty and the prefill has to arrive here. Only fills a field the customer hasn't
    touched - overwriting a number they typed themselves with the one on file would be worse
    than not prefilling at all.
  */
  useEffect(() => {
    if (!customerPhone) return;
    setPhone((current) => current || customerPhone);
  }, [customerPhone]);

  /*
    The components currently on screen, keyed by the slot they were mounted into. Held in a ref
    rather than state: they are imperative objects owned by the SDK, nothing renders from them,
    and putting them in state would re-run the mounting effect that created them.
  */
  const mountedRef = useRef<Record<string, CashfreeComponent>>({});

  /**
   * The component `pay()` is given. For cards that is the card-number element - the group's
   * lead, which the SDK reads the rest of the card fields through.
   */
  const payableRef = useRef<CashfreeComponent | null>(null);

  /*
    The QR is not submitted by the pay button - it pays itself.

    A freshly mounted `upiQr` renders an iframe 340px wide and *zero* pixels tall: the
    component has no idea what to encode until `pay()` hands it the session. That call is what
    draws the code, so it is fired as soon as the component reports ready rather than waiting
    for a button, which is also how the customer expects a QR to behave - it is simply there.

    Guarded by a ref because `pay()` must happen once per mounted component: React re-runs
    effects (StrictMode does it twice on purpose), and a second call against the same session
    is an error the customer would see.
  */
  const qrRef = useRef<CashfreeComponent | null>(null);

  /*
    Keyed by session, not by mount, and deliberately NOT reset when components are torn down.

    A payment session takes one attempt. Anything that re-runs the mounting effect - React
    StrictMode double-invoking it in development, the customer switching to Card and back -
    would otherwise fire a second `pay()` against a session that already has one in flight, and
    the SDK reports that by failing the component. Holding the session id is what makes the
    guard survive a remount, which a boolean cleared on teardown could not.
  */
  const qrStartedForSessionRef = useRef<string | null>(null);

  /*
    Whether the QR's `pay()` has come back yet.

    This is the single most useful thing to know when the code doesn't appear, because it
    splits the problem cleanly in two. Still pending means the session was accepted and the SDK
    is waiting for the customer - so the code should have been drawn and the fault is on our
    side of the iframe. Settled means `pay()` refused, and the reason is in the warning logged
    beside it. The watchdog reports it for exactly that reason.
  */
  const qrPaySettledRef = useRef(false);

  const accent = colorScheme?.primary ?? "#1E4174";
  const onAccent = colorScheme?.onPrimary ?? "#FFFFFF";
  /**
   * The chip behind the selected method's icon.
   *
   * A wash of the accent, taken from the theme's own light background rather than mixed here:
   * the selected row is white, so the accent at full strength would put a second filled block
   * on it and pull the eye off the pay button.
   */
  const methodIconTint = colorScheme?.primaryBg ?? "#E8F0FF";

  /*
    Callbacks kept in refs, and deliberately out of the effect dependencies below.

    Callers pass inline arrows - the natural thing to write - which are a new function on every
    parent render. Depending on them directly would re-run the load effect, hand back a fresh
    SDK instance (`load` builds a new one per call), and through that re-run the mounting
    effect: every parent render would tear down and re-mount the customer's half-filled card
    fields. Refs give the latest callback without making identity a trigger.
  */
  const onAttemptFinishedRef = useRef(onAttemptFinished);
  onAttemptFinishedRef.current = onAttemptFinished;

  const onUnavailableRef = useRef(onUnavailable);
  onUnavailableRef.current = onUnavailable;

  /*
    The selected method, readable from `runPayment` without making it a dependency. Depending on
    `method` there would rebuild the callback on every switch, and through it the mounting effect
    that lists it - tearing down the customer's half-filled card fields for nothing.
  */
  const methodRef = useRef(method);
  methodRef.current = method;

  /*
    The chosen bank and wallet, readable from `runPayment` for the same reason `methodRef` is:
    naming the instrument in an error message must not make the selection a dependency of the
    callback, which the mounting effect lists.
  */
  const walletRef = useRef(wallet);
  walletRef.current = wallet;

  const bankRef = useRef(bank);
  bankRef.current = bank;

  // The server states which world the session id was minted in, so the SDK can't be loaded
  // against the other one.
  useEffect(() => {
    let disposed = false;

    load({ mode: environment === "SANDBOX" ? "sandbox" : "production" })
      .then((instance) => {
        if (disposed) return;
        if (!instance) {
          onUnavailableRef.current("Could not load the payment module");
          return;
        }
        setSdk(instance as unknown as CashfreeSdk);
      })
      .catch(() => {
        if (!disposed) onUnavailableRef.current("Could not load the payment module");
      });

    return () => {
      disposed = true;
    };
  }, [environment]);

  /**
   * Runs one payment attempt and interprets the result.
   *
   * Shared by the pay button and the QR's own start, because the interpretation is the same
   * either way: an abandoned attempt is indistinguishable from a failed one, and neither is
   * allowed to mean "not paid" - only our server decides that.
   *
   * `pay()` reports in two shapes and the difference is not cosmetic. Anything the gateway
   * answered - a decline, an abort, a method the account has switched off - comes back as a
   * *resolved* `{ error }`. Anything the SDK refused before sending - an incomplete card field,
   * a component that never became ready - comes back as a *rejection* carrying the same
   * `{ error }`. Both are normalised here, because treating the second as a thrown transport
   * failure is what put "We couldn't reach the payment provider" in front of customers whose
   * real problem was a half-typed card, and then tore the checkout down underneath them.
   */
  const runPayment = useCallback(
    async (
      component: CashfreeComponent,
      options: { showErrors: boolean; needsReturnUrl?: boolean },
    ) => {
      if (!sdk) return;

      try {
        /*
          Where the customer comes back to, and the reason every method except the QR was
          failing.

          Cards go through 3-D Secure, net banking hands off to the bank, wallets to the
          wallet - all of them leave this page, and `pay()` has nowhere to send them unless it
          is told. The drop-in in BookingPaymentClient solves the same problem with
          `redirectTarget`; the components API takes a `returnUrl` instead.

          The QR is the one method that never redirects - it is approved on the phone, not in
          this browser - which is exactly why it was the only one that worked, and why it is
          left to pass nothing.

          `window.location.href` rather than a constructed path: this page re-verifies the bill
          on mount, so returning to the very URL the customer is on is what picks the flow back
          up. Read at call time, not at render, so it carries whatever query the page currently
          has.
        */
        const result = await sdk
          .pay({
            paymentMethod: component,
            paymentSessionId,
            ...(options.needsReturnUrl ? { returnUrl: window.location.href } : {}),
          })
          /*
            A rejection here is the SDK's own pre-flight check, not a network failure - it
            rejects with the very `{ error }` object it resolves with elsewhere. Folding it back
            into the resolved path is what lets the single interpreter below handle both; a real
            throw (no `error` on it) is re-thrown for the catch.
          */
          .catch((err: unknown): CashfreePayResult => {
            if (err && typeof err === "object" && "error" in err) {
              return err as CashfreePayResult;
            }
            throw err;
          });

        /*
          A shallow sketch of the result, on every attempt.

          A `pay()` that resolves with neither `error` nor `redirect` is the hardest failure to
          read from the outside: the customer sees a processing dialog, then this page again,
          and nothing anywhere says why - which is exactly the shape net banking failed in. The
          two branches below only report the cases the SDK names, so the unnamed one needs this.

          Shallow, and emphatically not `JSON.stringify` of the whole thing: the SDK hands back
          objects holding DOM nodes, React attaches its fiber to those, and the fiber points
          back - so stringifying threw a circular-structure error from *inside* the try below,
          turning every attempt into a reported failure. Diagnostics must never be able to fail
          the thing they are watching.
        */
        console.info(
          "Cashfree pay result | " +
            `keys=${result ? Object.keys(result).join(",") : "none"} ` +
            `error=${result?.error?.message ?? "none"} ` +
            `redirect=${String(result?.redirect)}`,
        );

        // Declared out here because the branches and the early return below all read them.
        if (result?.error) {
          const code = (result.error as { code?: string }).code;
          const type = (result.error as { type?: string }).type;

          /*
            Flattened into one string, for the same reason the QR watchdog below is: Next's dev
            error overlay renders a logged object as `{}`, so passing `result.error` as a second
            argument hands whoever is debugging an empty pair of braces exactly when they need
            the code. `type` and `code` together are what separate a method the account has
            switched off from a payload we got wrong, so they must survive the console.
          */
          console.warn(
            "Cashfree pay reported an error | " +
              `method=${methodRef.current} ` +
              `type=${type ?? "none"} ` +
              `code=${code ?? "none"} ` +
              `message=${result.error.message ?? "none"}`,
          );

          /*
            The SDK's own pre-flight refusals, which never left the browser.

            `componet_not_ready` is Cashfree's spelling, not a typo here. All three mean the
            same thing to a customer - the form isn't finished - and all three used to arrive as
            a rejection and be reported as a failure to reach the payment provider.
          */
          const isPreflightRefusal =
            code === "incomplete_values_found" ||
            code === "componet_not_ready" ||
            code === "atom_not_payable";

          if (options.showErrors && isPreflightRefusal) {
            setPayError("Please check the details above and try again.");
          } else if (options.showErrors) {
            /*
              Cashfree's own wording, except where it is unfit to show a customer.

              "mode not enabled for merchant:paymentCode 11151392:1004" is a merchant-account
              setting spoken in internal codes: this instrument is switched off for this
              business, no retry will ever succeed, and the customer can do nothing about it
              except pick something else. Repeating that at them is both baffling and a small
              leak of the account's internals, so it is replaced.

              Replaced with the *instrument*, not the method, because that is the granularity
              Cashfree actually refuses at - and getting this wrong sends customers away from a
              method that works. On this account PhonePe is enabled and Paytm is not; Visa debit
              is enabled and Visa credit is not. "Wallet isn't available for this business" was
              therefore false in the only way that matters: the customer had a working wallet
              one tap away and was told to go and find another payment method entirely.
            */
            if (code === "payment_method_unsupported") {
              setPayError(
                unsupportedMessage(
                  methodRef.current,
                  walletRef.current,
                  bankRef.current,
                ),
              );
            } else if (type === "api_error") {
              /*
                Cashfree's gateway itself failed - the 503 net banking returns on an account
                where the mode is off. "something went wrong" is all they say, and it is not
                worth repeating verbatim.
              */
              setPayError(
                `${METHOD_LABELS[methodRef.current]} isn't working right now. Please use another payment method.`,
              );
            } else {
              setPayError(
                result.error.message ??
                  "That payment didn't go through. Please try again or use another method.",
              );
            }
          }

          /*
            Refused by Cashfree before any payment could be attempted, so there is nothing for
            our server to find and no reason to go and ask.

            This matters more than it looks. `onAttemptFinished` puts the page into `verifying`,
            and the page unmounts this whole checkout while it verifies - taking with it the
            message just set, and any QR already drawn. For a method the account has switched
            off that is a bad trade twice over: the customer is bounced back to a page that
            looks untouched, learns nothing about why, and loses the one method that did work.

            The pre-flight refusals belong here for the same reason and more strongly still:
            nothing was sent at all, and the customer's half-filled form must survive so they
            can finish it.

            Only these qualify. Anything else - a decline, an abandonment, a timeout - could
            have moved money, and those must still be verified, because this component is never
            the thing that decides whether a bill is paid.
          */
          if (
            isPreflightRefusal ||
            code === "payment_method_unsupported" ||
            type === "api_error"
          ) {
            return;
          }

          onAttemptFinishedRef.current();
          return;
        }

        if (result?.redirect) {
          // 3-D Secure or a bank page: the SDK has navigated away and the customer returns to
          // this page, which re-verifies on mount.
          console.info("Cashfree payment redirected for authentication");
          return;
        }

        onAttemptFinishedRef.current();
      } catch (err) {
        console.error("Cashfree pay threw", err);
        if (options.showErrors) {
          setPayError("We couldn't reach the payment provider. Please try again.");
        }
        onAttemptFinishedRef.current();
      }
    },
    [sdk, paymentSessionId],
  );

  /** Tears down whatever is mounted. Called before every switch and on unmount. */
  const clearMounted = useCallback(() => {
    // `destroy()` alone, never `unmount()` first - see [destroyComponent] for why that
    // ordering silently broke card payments.
    Object.values(mountedRef.current).forEach(destroyComponent);
    mountedRef.current = {};
    payableRef.current = null;
    // The QR is deliberately not in here - it outlives method switches, see its own effect.
  }, []);

  // Mounts the components for the selected method, and re-mounts when it changes.
  useEffect(() => {
    if (!sdk) return;

    let disposed = false;
    setIsMounting(true);
    setPayError(undefined);
    /*
      The QR's state is deliberately NOT reset here.

      It used to be, because this effect destroyed the QR along with everything else and a
      drawn code cannot survive its element. Now the QR is mounted once per session and left
      alone, so clearing these would hide a code that is still sitting there - which is exactly
      what put "Your QR was already generated" in front of a customer who had only stepped over
      to Card and back.
    */
    // The elements these referred to are about to be destroyed; carrying their completeness
    // over would leave the pay button enabled for fields that no longer exist.
    setComplete({});
    clearMounted();

    /**
     * Creates and mounts one component, recording it so it can be torn down later.
     *
     * Returns null rather than throwing on failure: a wallet that isn't enabled on the
     * merchant account should cost the customer that one method, not the whole page.
     */
    const mount = (
      name: string,
      slot: string,
      values: Record<string, unknown> = {},
      /**
       * Runs alongside the completeness tracker on every `change`. Passed as an argument rather
       * than wired with a second `on("change", ...)` at the call site, because `on()` *replaces*
       * the handler for an event instead of adding to it - a second registration would silently
       * unhook the tracker and leave the pay button dead.
       */
      onChange?: (data: unknown) => void,
    ) => {
      const target = document.getElementById(slot);
      if (!target) return null;

      try {
        const component = sdk.create(name, { values });

        /*
          The one signal that matters, and the one this component originally ignored.

          A component created without the values it needs does not throw - `create` and `mount`
          both return normally and simply render nothing, which is exactly how net banking and
          wallets came out blank. The reason only ever arrives here, as
          `missing_data_netbankingBankName` or the like, so it is shown to the customer rather
          than swallowed.
        */
        component.on("loaderror", (data) => {
          if (disposed) return;

          const message = (data as { error?: { message?: string } })?.error?.message;
          console.error(
            `Cashfree component "${name}" failed to load | ${describeComponentEvent(data)}`,
          );

          /*
            The QR is the one component whose failure is not worth a message. It sits above a
            UPI ID box that works on its own, so telling the customer "that option isn't
            available" would be both alarming and untrue - the method is fine, one of its two
            affordances isn't. The console line above is the record; the placeholder simply
            stays put.
          */
          if (name === "upiQr") return;

          setPayError(
            "That option isn't available right now. Please choose another one." +
              (message ? ` (${message})` : ""),
          );
        });

        /*
          Completeness comes from the element, not from us. Card data lives inside Cashfree's
          iframe by design - we cannot see it, so we cannot judge it - and `complete` on these
          events is the only report of whether what's typed is usable yet. Both events are
          wired: `ready` seeds the initial state, `change` tracks every keystroke after it.

          The updater form matters here: several elements report independently and a stale
          closure would have each one clobbering the others' entries.
        */
        const track = (data: unknown) => {
          if (disposed) return;
          const isComplete = Boolean((data as { complete?: boolean })?.complete);
          setComplete((previous) =>
            previous[slot] === isComplete ? previous : { ...previous, [slot]: isComplete },
          );
        };

        component.on("ready", (data) => {
          // One line per component, because "the card form doesn't work" has several very
          // different causes and which components reached ready is the first thing that
          // separates them.
          console.info(`Cashfree component "${name}" ready`);
          track(data);
        });

        component.on("change", (data) => {
          track(data);
          onChange?.(data);
        });

        component.mount(`#${slot}`);
        mountedRef.current[slot] = component;
        return component;
      } catch (err) {
        console.error(`Cashfree component "${name}" could not be mounted`, err);
        return null;
      }
    };

    // Deferred a frame so the slots below have been painted - `mount` resolves a selector, and
    // an element React has not committed yet simply isn't there.
    const frame = window.requestAnimationFrame(() => {
      if (disposed) return;

      if (method === "card") {
        /*
          The CVV field is mounted first because the card number's handler below talks to it.

          Those two are not independent boxes: the CVV atom starts life assuming three digits
          and refuses to report itself complete until exactly that many are typed. Four-digit
          cards - Amex, Diners - therefore sit permanently incomplete, and since the pay button
          is derived from all four fields, the whole card form stays dead with nothing on screen
          saying why.

          The SDK is built for this and we simply were not using it: the card number atom
          publishes `cvvLength` once it recognises the brand, and the CVV atom has an `update`
          handler waiting for exactly that. Passing it across is what makes the CVV box accept
          the fourth digit.
        */
        const cvv = mount("cardCvv", SLOT.cardCvv);

        const number = mount(
          "cardNumber",
          SLOT.cardNumber,
          {},
          (data) => {
            const cvvLength = (data as { value?: { cvvLength?: string | number } })?.value
              ?.cvvLength;
            if (cvvLength === undefined || cvvLength === null || cvvLength === "") return;
            cvv?.update({ cvvLength });
          },
        );

        mount("cardHolder", SLOT.cardHolder);
        mount("cardExpiry", SLOT.cardExpiry);
        payableRef.current = number;
      }

      if (method === "upi") {
        // Both at once, the way an Indian checkout normally presents UPI: a code to scan, and
        // an ID to type for anyone who can't. The QR pays itself; the pay button submits the
        // ID, so they never compete for the same action.
        payableRef.current = mount("upiCollect", SLOT.upiCollect);
        // The QR is not mounted here - it belongs to the session, not to the selected method.
      }

      /*
        Nothing is mounted for these until the customer has chosen, because the component is
        created *for* one bank or wallet. Until then the panel shows our own list and there is
        nothing to pay with - which is why `payableRef` staying null is a normal state here,
        not a failure.
      */
      if (method === "netbanking" && bank) {
        payableRef.current = mount("netbanking", SLOT.netbanking, {
          netbankingBankName: bank,
        });
      }

      if (method === "wallet" && wallet && isCommittedPhoneValid) {
        payableRef.current = mount("wallet", SLOT.wallet, {
          phone: committedPhone,
          provider: wallet,
        });
      }

      setIsMounting(false);
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      clearMounted();
    };
  }, [
    sdk,
    method,
    bank,
    wallet,
    committedPhone,
    isCommittedPhoneValid,
    paymentSessionId,
    clearMounted,
    runPayment,
  ]);

  /*
    The QR is mounted once per session and outlives every method switch.

    It cannot be torn down and rebuilt the way the other components are, because a session
    grants one `pay()` and `pay()` is what draws the code. A rebuilt element is therefore a
    permanently blank one - the customer who looked at Card and came back was shown "Your QR was
    already generated" and had no way to get it back, which is a dead end on a payment screen.

    Keeping it mounted removes the problem rather than reporting it: the code drawn on the first
    tap is still in the element, and switching methods only hides the panel around it. The slot
    itself is never unmounted - the UPI panel is hidden with `hidden`, not removed - so there is
    always something to mount into and always something to come back to.

    Depends on the session and nothing else. `method` is deliberately absent: that is the whole
    point.
  */
  useEffect(() => {
    if (!sdk) return;

    let disposed = false;
    let retryTimer = 0;

    /**
     * Builds and mounts the QR component.
     *
     * [attemptsLeft] is what makes a `mount_timeout` survivable. The SDK gives this atom ten
     * seconds to report ready and then gives up on it - and its own error says "please try
     * mounting again", which is advice we were not taking: one slow load and the QR was gone
     * for the rest of the session, on a connection where a second try would very likely have
     * worked. A timed-out component has already been unmounted by the SDK, so a retry has to
     * build a fresh one rather than re-mount the old.
     */
    const mountQr = (attemptsLeft: number) => {
      if (disposed || !document.getElementById(SLOT.upiQr)) return;

      try {
        /*
          The size is not decoration - it is the difference between a code and an empty box.
          `upiQr` sizes its iframe from `values.size`, and created without one it comes out
          340x0 and paints nothing. See [QR_SIZE].
        */
        const qr = sdk.create("upiQr", {
          values: { size: { width: `${QR_SIZE}px`, height: `${QR_SIZE}px` } },
        });

        /*
          Logged, never shown. The QR sits above a UPI ID box that works on its own, so telling
          the customer "that option isn't available" would be both alarming and untrue - the
          method is fine, one of its two affordances isn't. The watchdog handles what the
          customer sees.
        */
        qr.on("loaderror", (data) => {
          if (disposed) return;

          console.error(
            "Cashfree component \"upiQr\" failed to load | " +
              `${describeComponentEvent(data)} session=${paymentSessionId.slice(-8)} ` +
              `attemptsLeft=${attemptsLeft}`,
          );

          const code = (data as { error?: { code?: string } })?.error?.code;

          // Only a timeout is worth retrying. A rejected session or bad values would fail the
          // same way twice and the second failure would just be noise on top of the first.
          if (code !== "mount_timeout" || attemptsLeft <= 0) return;

          /*
            Off the SDK's books before rebuilding. `pay()` walks the whole component registry,
            so a timed-out entry left behind is exactly the kind of permanently-incomplete
            dependency [destroyComponent] exists to prevent.
          */
          destroyComponent(qrRef.current);
          qrRef.current = null;

          // A beat before retrying, rather than immediately: whatever made the first mount
          // miss a ten-second window is unlikely to have cleared in the same tick.
          retryTimer = window.setTimeout(() => mountQr(attemptsLeft - 1), 1000);
        });

        qr.mount(`#${SLOT.upiQr}`);
        qrRef.current = qr;
      } catch (err) {
        console.error("Cashfree component \"upiQr\" could not be mounted", err);
      }

      /*
        Mounted, but deliberately not paid yet. `pay()` is what draws the code, and it is fired
        from the customer's tap - see [handleShowQr].
      */
    };

    const frame = window.requestAnimationFrame(() => mountQr(QR_MOUNT_RETRIES));

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      window.clearTimeout(retryTimer);

      const qr = qrRef.current;
      qrRef.current = null;
      destroyComponent(qr);
    };
  }, [sdk, paymentSessionId]);

  /**
   * Draws the QR, on the customer's tap.
   *
   * `pay()` is the only thing that fills a `upiQr` element - it is a 0px image until then - so
   * this is a rendering trigger as much as a payment one. Guarded per session because a
   * session accepts one attempt.
   */
  const handleShowQr = () => {
    const qr = qrRef.current;
    if (!qr || isQrRequested) return;

    setIsQrRequested(true);
    setPayError(undefined);

    /*
      A drawn QR is a payment that can complete without this page.

      The caller uses this to stop treating a departure as the customer walking away - and this
      is the case where that matters most. Paying by QR means opening a UPI app, which on a
      phone backgrounds the browser and fires `pagehide`, and on a desktop means the payment
      lands from another device entirely. Neither is abandonment, but both look exactly like it
      from here.

      Fired when the code is revealed rather than when it is paid, because there is no moment
      in between that this page gets to see.
    */
    onAttemptStarted();

    if (qrStartedForSessionRef.current === paymentSessionId) return;
    qrStartedForSessionRef.current = paymentSessionId;
    setIsQrSpent(true);
    qrPaySettledRef.current = false;

    void runPayment(qr, { showErrors: true }).finally(() => {
      qrPaySettledRef.current = true;
    });
  };

  /*
    When the code has actually landed - and when to stop pretending it will.

    The SDK's own `ready` fires while the element is still an empty 0px image, so it cannot be
    the signal for hiding the spinner: it would uncover a blank box. The slot's height is the
    only honest evidence, so that is what is watched - both the slot and the iframe inside it,
    since the SDK resizes the inner frame and the outer div does not always follow.

    The watchdog is the part that matters to a customer. Without it a QR that never draws is an
    indefinite spinner, and the two working alternatives - the UPI ID box below, and three other
    methods - sit there unmentioned. It also logs what it measured, because "still loading" is
    not a diagnosis and the heights say whether the code drew and stayed collapsed, or never
    arrived at all.
  */
  useEffect(() => {
    if (!isQrRequested || isQrVisible) return;

    const slot = document.getElementById(SLOT.upiQr);
    if (!slot) return;

    /*
      The frame's height, from whichever of the three places actually carries it.

      Nothing forces a height onto the iframe any more, so its measured box is honest evidence
      again - but the SDK may report through the `height` attribute or an inline style before
      layout catches up, so all three are taken and the largest wins. A frame that never drew
      reads 0 everywhere.
    */
    const sdkHeight = () => {
      const frame = slot.querySelector("iframe");
      if (!frame) return -1;
      return Math.max(
        Number.parseFloat(frame.getAttribute("height") ?? "0") || 0,
        Number.parseFloat(frame.style.height || "0") || 0,
        frame.getBoundingClientRect().height,
      );
    };

    const check = () => {
      if (slot.querySelector("iframe")) setIsQrVisible(true);
    };

    const observer = new MutationObserver(check);
    observer.observe(slot, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["height", "style"],
    });

    check();

    const watchdog = window.setTimeout(() => {
      if (sdkHeight() > 40) return;

      /*
        Logged as one string, not as an object.

        Next's dev error overlay renders a logged object as `{}` - the values never reach the
        person reading it, which is exactly what happened the first time this fired. A string
        survives the overlay, the browser console and a copy-paste into a bug report alike.
      */
      const frame = slot.querySelector("iframe");
      const inner = slot.firstElementChild;

      console.error(
        "Cashfree UPI QR did not render | " +
          `sdkHeight=${sdkHeight()} ` +
          `heightAttr=${frame?.getAttribute("height") ?? "none"} ` +
          `inlineHeight=${frame?.style.height || "none"} ` +
          `innerH=${Math.round(inner?.getBoundingClientRect().height ?? -1)} ` +
          `iframeCount=${slot.querySelectorAll("iframe").length} ` +
          `htmlLen=${slot.innerHTML.length} ` +
          `paySettled=${qrPaySettledRef.current} ` +
          // A modal is the alternative rendering the SDK has for some flows (its prototype
          // carries _showIframeModal). If one exists, the code was drawn somewhere other than
          // the box we mounted, and no amount of sizing this box will ever reveal it.
          `sdkModals=${document.querySelectorAll('[class*="cashfree"][class*="odal"], iframe[src*="cashfree"]').length} ` +
          `iframeSrc=${frame?.getAttribute("src") ?? "none"}`,
      );

      setIsQrFailed(true);
    }, QR_RENDER_TIMEOUT_MS);

    return () => {
      observer.disconnect();
      window.clearTimeout(watchdog);
    };
  }, [isQrRequested, isQrVisible]);

  /**
   * Arrow-key movement between the methods.
   *
   * `role="tablist"` is a promise to the customer's screen reader and keyboard that arrows move
   * between the tabs and Tab leaves the group - it was being made and not kept, so every method
   * sat in the tab order and the arrows did nothing. Paired with the roving `tabIndex` below,
   * which is the other half of the same contract.
   *
   * Both axes are handled because the rail is a column on desktop and a horizontal strip on
   * mobile, and the keys that make sense follow what is on screen rather than the markup.
   */
  const handleMethodKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const step =
      event.key === "ArrowDown" || event.key === "ArrowRight"
        ? 1
        : event.key === "ArrowUp" || event.key === "ArrowLeft"
          ? -1
          : 0;

    if (step === 0 && event.key !== "Home" && event.key !== "End") return;

    event.preventDefault();

    const at = METHOD_ORDER.indexOf(method);
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? METHOD_ORDER.length - 1
          : // Wraps, which is what makes a four-item rail quick to get around.
            (at + step + METHOD_ORDER.length) % METHOD_ORDER.length;

    setMethod(METHOD_ORDER[next]);
    // Selection follows focus here, so focus has to follow selection too - otherwise the next
    // arrow press would move from wherever focus was left rather than from what is selected.
    document.getElementById(`cf-method-${METHOD_ORDER[next]}`)?.focus();
  };

  const handlePay = async () => {
    const paymentMethod = payableRef.current;
    if (!paymentMethod || isPaying) return;

    setPayError(undefined);
    setIsPaying(true);
    // Before the SDK call, not after: the redirect noted below can take the page away between
    // the two, and a listener told only afterwards would never be told at all.
    onAttemptStarted();
    // Everything the button submits can redirect - cards to 3-D Secure, net banking to the
    // bank, wallets to the wallet, and even a UPI collect request may bounce through one.
    await runPayment(paymentMethod, { showErrors: true, needsReturnUrl: true });
    setIsPaying(false);
  };

  /**
   * Whether there is actually something to submit.
   *
   * Split by method because "filled in" means something different for each. Cards and the UPI
   * ID are typed, so the elements themselves report when the value is usable. Net banking and
   * wallets are chosen rather than typed - the element is created *from* the choice - so the
   * choice is the completeness, and for a wallet the phone number it was created with too.
   */
  const isPayable = (() => {
    switch (method) {
      case "card":
        return Boolean(
          complete[SLOT.cardNumber] &&
            complete[SLOT.cardExpiry] &&
            complete[SLOT.cardCvv] &&
            complete[SLOT.cardHolder],
        );
      case "upi":
        return Boolean(complete[SLOT.upiCollect]);
      case "netbanking":
        return Boolean(bank);
      case "wallet":
        // The committed number, not the typed one: the button must not go live before the
        // component that will carry the number has been built with it.
        return Boolean(wallet && isCommittedPhoneValid);
      default:
        return false;
    }
  })();

  /** What the pay button submits, named so the customer knows before pressing it. */
  const payActionLabel = method === "upi" ? "Pay via UPI ID" : `Pay ${amountLabel}`;

  /**
   * Why the button is off, said plainly. An inert control with no explanation reads as a
   * broken page, and on this screen that costs a booking.
   */
  const payBlockedReason = (() => {
    if (isPayable || isMounting) return undefined;
    switch (method) {
      case "card":
        return "Enter your card details to continue.";
      case "upi":
        return "Enter your UPI ID above, or scan the QR code.";
      case "netbanking":
        return "Choose your bank to continue.";
      case "wallet":
        return isPhoneValid
          ? "Choose a wallet to continue."
          : "Enter your mobile number, then choose a wallet.";
      default:
        return undefined;
    }
  })();

  return (
    /*
      The Razorpay checkout shape: one bordered card split into a tinted method rail and a
      white working pane.

      The rail is not a row of buttons any more - it is the checkout's spine. It carries the
      merchant band at the top (who is being paid, and how much) and below it the methods as
      full-width rows, so the customer's eye runs top-to-bottom through "who / how much / how"
      before it ever reaches a field. That ordering is the whole reason this layout reads as a
      payment page rather than as a form with a sidebar.

      Below `sm` the rail becomes a horizontal strip above the pane, because a vertical list of
      four methods on a phone pushes the form itself off the screen - and the form is what the
      customer came to fill in.
    */
    <div className="mt-4 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm sm:grid sm:grid-cols-[248px_1fr] sm:items-stretch">
      <aside className="bg-[#f7f8fb] sm:border-r sm:border-gray-200">
        {/*
          The merchant band. Drawn in the business's own colour, which is what makes this the
          top of *their* checkout rather than a generic one - and it puts the amount where
          Razorpay puts it, above the methods instead of only on the pay button.

          The logo is optional by design: a business without one gets the monogram, never a
          broken image box on the one screen that has to look trustworthy.
        */}
        <div
          className="flex items-center gap-3 px-4 py-3.5"
          style={{ backgroundColor: accent, color: onAccent }}
        >
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-sm font-bold"
            style={{ backgroundColor: onAccent, color: accent }}
          >
            {merchantLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={merchantLogo}
                alt=""
                className="h-full w-full object-cover"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              (merchantName ?? "Q").trim().charAt(0).toUpperCase()
            )}
          </span>

          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">
              {merchantName ?? "Complete your payment"}
            </span>
            <span className="block text-xs opacity-80">Amount payable</span>
          </span>

          <span className="shrink-0 text-base font-bold">{amountLabel}</span>
        </div>

        <div
          className="flex gap-1 overflow-x-auto p-2 sm:flex-col sm:gap-0.5 sm:overflow-visible"
          role="tablist"
          aria-orientation="vertical"
          aria-label="Payment methods"
          onKeyDown={handleMethodKeyDown}
        >
          {METHOD_ORDER.map((option) => {
            const Icon = METHOD_ICONS[option];
            const isActive = option === method;

            return (
              <button
                key={option}
                id={`cf-method-${option}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                /*
                  Roving: only the selected method is in the tab order, so Tab moves past the
                  whole group in one press and the arrows move within it. The other half of the
                  tablist contract handleMethodKeyDown keeps.
                */
                tabIndex={isActive ? 0 : -1}
                onClick={() => setMethod(option)}
                // Only while a payment is actually in flight. A method the account has switched
                // off stays fully live - see the note beside the error handling above.
                disabled={isPaying}
                /*
                  A selected row here is a *white* row, not a filled one - the rail is the
                  tinted surface and the pane beside it is white, so the selected method reads
                  as the tab the pane belongs to. The accent is spent on the 3px bar down its
                  leading edge and on the icon, which is enough to place it at a glance and
                  leaves the business's colour meaning "this is the live one" in exactly two
                  places per screen: this row and the pay button.
                */
                className={[
                  "group relative flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors",
                  // Left-aligned and full width only once stacked - as a horizontal strip the
                  // buttons size to their labels instead.
                  "sm:w-full sm:justify-start",
                  /*
                    No ring and no outline on this row, in any state.

                    A pressed method row kept a dark box around it: the button stays focused
                    after the click, and the ring utility here carried no colour of its own. On
                    a rail of otherwise borderless rows that reads as damage rather than as
                    focus. `btn-border-remove` is the project's existing way of saying this and
                    is what the rest of the app's buttons use.

                    The selected row is still plainly marked - white fill, accent bar down its
                    leading edge - so arrowing through the rail still shows where you are,
                    which is the job the ring was doing.
                  */
                  "btn-border-remove cursor-pointer outline-none focus:outline-none focus-visible:outline-none",
                  isActive
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-800 hover:bg-white hover:shadow-sm",
                  isPaying ? "cursor-not-allowed opacity-60" : "",
                ].join(" ")}
              >
                {/*
                  The selected marker, on the row's leading edge - the left edge once the rail
                  is vertical, the bottom edge while it is a strip on a phone, which is where a
                  horizontal tab set is marked.
                */}
                <span
                  aria-hidden="true"
                  className={[
                    "absolute rounded-full transition-opacity",
                    "inset-x-2 bottom-0 h-[3px] sm:inset-x-auto sm:inset-y-1.5 sm:left-0 sm:h-auto sm:w-[3px]",
                    isActive ? "opacity-100" : "opacity-0",
                  ].join(" ")}
                  style={{ backgroundColor: accent }}
                />

                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition"
                  style={{
                    // White rather than a grey wash when unselected: the chip is a raised tile
                    // on the tinted rail either way, and only its icon changes colour.
                    backgroundColor: isActive ? methodIconTint : "#FFFFFF",
                    color: isActive ? accent : "#4B5563",
                    boxShadow: isActive ? undefined : "inset 0 0 0 1px #E5E7EB",
                  }}
                >
                  <Icon className="h-4 w-4" />
                </span>

                {/*
                  The hint is desktop-only. On mobile this rail is a horizontal strip where every
                  extra line costs height above the fold, and the labels alone are enough when
                  they are side by side and scannable in one glance.
                */}
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{METHOD_LABELS[option]}</span>
                  <span
                    className="mt-0.5 hidden truncate text-xs font-normal text-gray-500 sm:block"
                  >
                    {METHOD_HINTS[option]}
                  </span>
                </span>

                {/*
                  The affordance the filled buttons used to get from their shadow. A row in a
                  list has to say that pressing it moves the pane along, and on the selected row
                  it points at the pane the customer is already in.
                */}
                <ChevronRight
                  className={[
                    "hidden h-4 w-4 shrink-0 sm:block",
                    isActive ? "" : "text-gray-400",
                  ].join(" ")}
                  style={isActive ? { color: accent } : undefined}
                />
              </button>
            );
          })}
        </div>
      </aside>

      <div className="min-w-0 bg-white p-4 sm:p-6">
        {/*
          The pane's own header. It names the method the rail selected - which on a phone is
          the only place that is stated, since the strip above truncates to labels - and repeats
          the amount, because the merchant band scrolls away on a long form and the amount is
          the one number a customer re-checks before pressing pay.
        */}
        <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-gray-100 pb-3">
          <span className="text-sm font-semibold text-gray-900">
            {METHOD_LABELS[method]}
          </span>
          <span className="text-sm font-semibold text-gray-500 sm:hidden">
            {amountLabel}
          </span>
        </div>

        {/*
          Every slot is rendered at all times and hidden with `hidden` rather than unmounted.
          Cashfree mounts into a selector, so an element React has not committed cannot be
          mounted into - and switching methods would race the SDK against React's render.
        */}
        {/*
          Taller for the list-style methods than for cards. A bank list, a wallet list and the
          UPI app chooser are full panels Cashfree sizes itself, not single-line inputs, and
          giving them an input's height left them crushed against the top of a mostly empty
          card. Cards keep the shorter box - four stacked fields already fill it.
        */}
        <div
          className={[
            "relative",
            method === "card" ? "min-h-[260px]" : "min-h-[400px]",
          ].join(" ")}
        >
          {isMounting && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70">
              <Loader2 className="h-6 w-6 animate-spin" style={{ color: accent }} />
            </div>
          )}

          <div className={method === "card" ? "space-y-4" : "hidden"}>
            <Field label="Card number" slot={SLOT.cardNumber} />
            <Field label="Name on card" slot={SLOT.cardHolder} />

            <div className="grid grid-cols-2 gap-4">
              <Field label="Expiry" slot={SLOT.cardExpiry} />
              <Field label="CVV" slot={SLOT.cardCvv} />
            </div>
          </div>

          <div className={method === "upi" ? "" : "hidden"}>
            {/*
              Scan first, type second - the order an Indian checkout is read in, and the reason
              both are on screen at once rather than behind tabs.

              The box holds [QR_DISPLAY_HEIGHT] from the start even though the code only arrives
              after `pay()`, so revealing it doesn't shunt the UPI ID box down the page.
            */}
            <div className="rounded-2xl border border-gray-200 p-5">
              <p className="text-sm font-semibold text-gray-900">
                Scan with any UPI app
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                Google Pay, PhonePe, Paytm, BHIM and any other UPI app.
              </p>

              {/*
                The slot itself is never hidden or unmounted - the component is mounted into it
                on entry and only filled later - so the placeholder sits *over* it. Swapping
                them would unmount the element the SDK holds a reference to.
              */}
              <div
                className="relative mt-4 flex items-center justify-center"
                style={{ minHeight: QR_DISPLAY_HEIGHT }}
              >
                {!isQrVisible && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white">
                    {isQrFailed ? (
                      /*
                        The QR did not draw within the watchdog. Nothing here can rescue it -
                        the session's attempt is spent - so the honest thing is to say so and
                        point at the UPI ID box directly below, which needs no QR at all.
                      */
                      <div className="px-6 text-center">
                        <QrCode className="mx-auto h-10 w-10 text-gray-300" strokeWidth={1.5} />
                        <p className="mt-3 text-sm font-medium text-gray-700">
                          The QR code didn&apos;t load
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Enter your UPI ID below instead, or pick another payment method.
                        </p>
                      </div>
                    ) : isQrRequested ? (
                      <>
                        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                        <span className="text-xs text-gray-500">
                          Generating your QR code...
                        </span>
                      </>
                    ) : isQrSpent ? (
                      /*
                        Came back to UPI after leaving it. The element that held the code was
                        destroyed on the way out and the session's single attempt is spent, so
                        there is honestly no way to put it back - say so and point at the two
                        things that do still work.
                      */
                      <div className="px-6 text-center">
                        <QrCode className="mx-auto h-10 w-10 text-gray-300" strokeWidth={1.5} />
                        <p className="mt-3 text-sm font-medium text-gray-700">
                          Your QR was already generated
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Approve it in your UPI app, or pay using your UPI ID below.
                        </p>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleShowQr}
                        disabled={isMounting}
                        className="group flex flex-col items-center gap-3 rounded-xl px-6 py-4 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {/*
                          A blurred stand-in for the code, which is how this reads at a glance:
                          the QR is there, it just isn't sharp until you ask for it. Cheaper
                          and clearer than an icon, and it sets the box's size before the real
                          one arrives so nothing shifts.
                        */}
                        <span className="relative block">
                          <QrCode
                            className="h-28 w-28 text-gray-300 blur-[3px]"
                            strokeWidth={1.5}
                          />
                          <span
                            className="absolute inset-0 flex items-center justify-center"
                            aria-hidden="true"
                          >
                            <span
                              className="rounded-full px-3 py-1 text-xs font-semibold text-white"
                              style={{ backgroundColor: accent }}
                            >
                              Tap to reveal
                            </span>
                          </span>
                        </span>

                        <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                          Show QR code
                        </span>
                      </button>
                    )}
                  </div>
                )}
                {/*
                  Three boxes: zoom, crop, frame.

                  The outer shrinks everything during layout - `zoom`, never `transform`, see
                  [QR_FRAME_HEIGHT]. The middle is the window the card gives up, and is the only
                  thing here that hides anything. The inner holds the frame and is pulled up by
                  [QR_TOP_TRIM] so Cashfree's top padding rides above that window rather than
                  sitting in the card.

                  `overflow-hidden` is safe on this one because it is paired with `zoom` and not
                  a transform: the frame stays an ordinary painted box, which is the difference
                  between cropping it and losing it entirely.

                  The 520px below is [QR_FRAME_HEIGHT] written out - Tailwind reads arbitrary
                  values from source at build time, so this class cannot be interpolated. Keep
                  the two in step. It is a floor rather than a fixed height, so the SDK's own
                  resize can still ask for more and the code can never come out clipped.

                  The border-0 guard is for the SDK's default frame border, which reads as a
                  stray line around the code.
                */}
                <div style={{ zoom: QR_ZOOM }}>
                  <div
                    className="overflow-hidden"
                    style={{ height: QR_FRAME_HEIGHT - QR_TOP_TRIM, paddingTop: 50 }}
                  >
                    <div
                      id={SLOT.upiQr}
                      className="w-full [&_iframe]:!min-h-[520px] [&_iframe]:!w-full [&_iframe]:!border-0"
                      style={{ marginTop: -QR_TOP_TRIM }}
                    />
                  </div>
                </div>
              </div>

              {isQrVisible && (
                <p className="text-center text-xs text-gray-500">
                  This page updates on its own once you approve the payment.
                </p>
              )}
            </div>

            <div className="my-5 flex items-center gap-3">
              <span className="h-px flex-1 bg-gray-200" />
              <span className="text-xs font-medium uppercase tracking-wide text-gray-400">
                or
              </span>
              <span className="h-px flex-1 bg-gray-200" />
            </div>

            <div className="rounded-2xl border border-gray-200 p-5">
              <p className="mb-3 text-sm font-semibold text-gray-900">Pay using UPI ID</p>
              <Field label="Your UPI ID" slot={SLOT.upiCollect} />
              <p className="mt-2 text-xs text-gray-500">
                You&apos;ll get a request in your UPI app to approve.
              </p>
            </div>
          </div>

          <div className={method === "netbanking" ? "" : "hidden"}>
            <ChoiceGrid
              label="Select your bank"
              options={BANKS}
              selected={bank}
              onSelect={setBank}
              onClear={() => setBank(undefined)}
              accent={accent}
              selectedBg={colorScheme?.primaryBgVeryLight ?? methodIconTint}
              hoverBg={colorScheme?.primaryBg ?? "#e8f0ff"}
              hoverText={colorScheme?.onPrimaryBg ?? "#000000"}
              disabled={isPaying}
            />
            {/*
              Cashfree's `netbanking` element, mounted but not shown.

              It renders the chosen bank back at the customer - a logo and a name they just
              picked from the grid directly above, and which the pay button now carries too.
              Three copies of one fact, and the only one they cannot act on.

              Clipped rather than hidden: the element still has a real box inside a wrapper of
              zero height, because this component is what `pay()` is called on and a `display:
              none` subtree is the one state Cashfree's atoms have already proved fragile in -
              see the QR's size note. Same technique the QR frame uses, for the same reason.
            */}
            <div className={bank ? "h-0 overflow-hidden" : "hidden"} aria-hidden="true">
              <div id={SLOT.netbanking} className="min-h-[80px]" />
            </div>
          </div>

          <div className={method === "wallet" ? "" : "hidden"}>
            <label className="mb-4 block">
              <span className="mb-1.5 block text-xs font-medium text-gray-500">
                Mobile number registered with the wallet
              </span>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                disabled={isPaying}
                onChange={(event) =>
                  setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))
                }
                placeholder="10-digit mobile number"
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-gray-400"
              />
              {phone.length > 0 && !isPhoneValid && (
                <span className="mt-1 block text-xs text-red-600">
                  Enter the full 10-digit number.
                </span>
              )}
            </label>

            <ChoiceGrid
              label="Select a wallet"
              options={WALLETS}
              selected={wallet}
              onSelect={setWallet}
              onClear={() => setWallet(undefined)}
              accent={accent}
              selectedBg={colorScheme?.primaryBgVeryLight ?? methodIconTint}
              hoverBg={colorScheme?.primaryBg ?? "#e8f0ff"}
              hoverText={colorScheme?.onPrimaryBg ?? "#000000"}
              disabled={isPaying || !isPhoneValid}
            />
            {/*
              Cashfree's `wallet` element, mounted but not shown - same treatment and same
              reasoning as the netbanking element above.

              It has even less to say here than that one does: the provider came from the grid
              directly above, and the phone number it pays with is the one the customer typed
              into our own field two elements up. Nothing it renders is new, and none of it is
              actionable.

              Clipped rather than hidden, because this is what `pay()` is called on.
            */}
            <div
              className={wallet && isCommittedPhoneValid ? "h-0 overflow-hidden" : "hidden"}
              aria-hidden="true"
            >
              <div id={SLOT.wallet} className="min-h-[80px]" />
            </div>
          </div>
        </div>

        {payError && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {payError}
          </p>
        )}

        {payBlockedReason && (
          <p className="mt-4 text-center text-xs text-gray-500">{payBlockedReason}</p>
        )}

        {/*
          Cancel left, pay right, on one row.

          Not equal halves: pay takes twice the width and carries the accent, while cancel
          stays a bordered neutral. That weighting is what keeps a glance - and a mis-tap -
          landing on the action almost everyone on this screen wants, with the two controls
          still side by side where the decision is made. The confirmation dialog behind cancel
          is the backstop for the rest.

          Cancel is disabled while an attempt is running: by then the gateway may already have
          the payment, and cancelling underneath it is the one thing this button must never do.
        */}
        <div className="mt-4 flex items-stretch gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isPaying}
            className="flex-1 rounded-xl border border-gray-300 bg-white py-3.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handlePay}
            disabled={isPaying || isMounting || !isPayable}
            className="btn-shimmer btn-border-remove flex flex-[2] items-center justify-center gap-2 rounded-xl py-3.5 font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
            style={{ backgroundColor: accent, color: onAccent }}
          >
            {isPaying ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              payActionLabel
            )}
          </button>

        </div>
      </div>
    </div>
  );
}

/**
 * A labelled mount point for a single-line element - the card fields and the UPI ID box.
 *
 * The border and padding are ours; everything inside is an iframe Cashfree owns, which is the
 * whole point - we never see a card number.
 */
function Field({ label, slot }: { label: string; slot: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-gray-500">{label}</span>
      <div
        id={slot}
        className="min-h-[48px] rounded-xl border border-gray-200 px-3 py-2.5 focus-within:border-gray-400"
      />
    </label>
  );
}

/**
 * A brand's logo, or its monogram when there is no logo to show.
 *
 * A plain `<img>` rather than `next/image`: these are small static marks with no need for
/**
 * The bank or wallet logo.
 *
 * The plate is white *always*, never only when the row behind it is filled.
 *
 * These are real brand marks drawn for white paper, and most of the files carry their own
 * white or transparent background. Plating only the selected one meant the same logo changed
 * shape as the customer moved down the grid - a bare mark on a white tile, then a boxed one on
 * a coloured tile - and any logo whose own background is opaque white sat on a coloured button
 * as a white rectangle regardless. One plate on every mark, on every tile and on the pay
 * button, is what makes a row of them read as one set: same size, same corner, same ground,
 * whatever the tile behind it is doing.
 *
 * The hairline ring is what stops the plate from disappearing into an unselected white tile
 * and leaving the marks looking uneven again.
 */
function BrandMark({ brand }: { brand: Brand }) {
  const [hasLogo, setHasLogo] = useState(true);

  if (!hasLogo) {
    return (
      <span
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white text-[11px] font-bold ring-1 ring-black/5"
        style={{ color: brand.tint }}
        aria-hidden="true"
      >
        {brand.short}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={logoPath(brand.logo)}
      alt=""
      aria-hidden="true"
      width={28}
      height={28}
      loading="lazy"
      onError={() => setHasLogo(false)}
      className="h-7 w-7 shrink-0 rounded-md bg-white object-contain p-0.5 ring-1 ring-black/5"
    />
  );
}

/**
 * The bank / wallet picker.
 *
 * This is ours rather than Cashfree's because Cashfree has no such component: `netbanking` and
 * `wallet` each render the flow for one named bank or wallet, so something has to do the
 * naming. Selecting is what causes that component to be created.
 *
 * Selecting again clears, so a customer who picks the wrong bank can get back to the list
 * without leaving the method.
 */
function ChoiceGrid({
  label,
  options,
  selected,
  onSelect,
  onClear,
  accent,
  selectedBg,
  hoverBg,
  hoverText,
  disabled,
}: {
  label: string;
  options: Brand[];
  selected?: string;
  onSelect: (code: string) => void;
  onClear: () => void;
  accent: string;
  /** The wash behind a selected tile. Light enough that a brand mark still reads on it. */
  selectedBg: string;
  hoverBg: string;
  hoverText: string;
  disabled: boolean;
}) {
  return (
    <div>
      <span className="mb-2 block text-xs font-medium text-gray-500">{label}</span>

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
        {options.map((option) => {
          const isSelected = option.code === selected;

          return (
            <button
              key={option.code}
              type="button"
              aria-pressed={isSelected}
              disabled={disabled}
              onClick={() => (isSelected ? onClear() : onSelect(option.code))}
              /*
                Selected is a light tint inside a two-tone accent border, not a solid fill.

                A solid fill is right for the method rail and the pay button, where the content
                is our own text and icon and takes `onPrimary` with it. It is wrong here: every
                tile carries somebody else's trademark, so filling the tile puts a plated logo
                on a coloured ground while its neighbours sit on white, and the grid stops
                reading as one set of brands. The tint keeps every mark on near-white and moves
                the selection signal into the border and the label instead - which is also how
                a bank picker is marked on the checkouts this screen is modelled on.
              */
              className={[
                "flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left text-sm transition-all",
                isSelected
                  ? "font-semibold shadow-sm"
                  : "border-border bg-white text-gray-700 hover:bg-[var(--hover-bg-color)] hover:text-[var(--hover-text-color)]",
                disabled ? "cursor-not-allowed opacity-50" : "",
              ].join(" ")}
              style={
                {
                  "--hover-bg-color": hoverBg,
                  "--hover-text-color": hoverText,
                  ...(isSelected
                    ? {
                        backgroundColor: selectedBg,
                        color: accent,
                        borderColor: accent,
                        // The second tone: the border alone is a hairline at this size, and a
                        // ring on top reads as a deliberate 2px edge without shifting the
                        // tile's box and nudging the grid.
                        boxShadow: `0 0 0 1px ${accent}`,
                      }
                    : {}),
                } as React.CSSProperties
              }
              title={option.label}
            >
              <BrandMark brand={option} />
              <span className="truncate">{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
