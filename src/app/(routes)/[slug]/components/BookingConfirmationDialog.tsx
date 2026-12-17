"use client";

import Image from "@/app/ui/components/FallbackImage";
import { forwardRef, useState } from "react";
import {
  Calendar,
  Check,
  CheckCircle,
  Clock,
  Clock3,
  Copy,
  MapPin,
  Scissors,
  User,
} from "lucide-react";
import { Dialog, Slide } from "@mui/material";
import type { TransitionProps } from "@mui/material/transitions";
import { BookingConfirmation } from "@/types/ApptSlotsDto";
import { ColorScheme } from "@/types/BizInfo";
import AppColor from "@/lib/config/AppColors";

interface BookingConfirmationDialogProps {
  booking: BookingConfirmation;
  isOpen: boolean;
  onClose: () => void;
  onVerified?: () => void;
  colorScheme?: ColorScheme;
  /**
   * Optional line shown above the booking details. Used by the payment flow to keep the
   * "payment successful" outcome on screen alongside the booking summary, instead of the
   * dialog covering it up. Unset everywhere else, so the plain booking flow is unchanged.
   */
  note?: string;
}

/** PENDING - the business still has to approve this booking. */
const PENDING_APPROVAL_STATUS = "PE";

/**
 * The dialog rises from the bottom rather than fading in place.
 *
 * It arrives at the end of a flow the customer just committed money to, and on a phone that
 * is a sheet coming up - the same gesture language as every other confirmation they've seen.
 * A fade reads as "a thing appeared"; a rise reads as "your booking arrived".
 */
const RiseTransition = forwardRef(function RiseTransition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} timeout={{ enter: 320, exit: 200 }} {...props} />;
});

/**
 * Confetti for the header, drawn once when the booking is actually confirmed.
 *
 * Deterministic rather than random: `Math.random()` here would differ between the server
 * render and the client's, which React reports as a hydration mismatch. The spread is
 * hand-tuned instead, which also stops the pieces from clumping the way a small random sample
 * usually does.
 *
 * Skipped entirely for a pending-approval booking - nothing has been confirmed yet, and
 * celebrating an outcome the business can still decline is worse than staying quiet.
 */
const CONFETTI = [
  { left: "6%", delay: 0, duration: 2600, size: 7 },
  { left: "14%", delay: 260, duration: 3000, size: 5 },
  { left: "23%", delay: 90, duration: 2400, size: 8 },
  { left: "32%", delay: 420, duration: 2800, size: 6 },
  { left: "41%", delay: 150, duration: 3200, size: 5 },
  { left: "50%", delay: 340, duration: 2500, size: 8 },
  { left: "59%", delay: 60, duration: 2900, size: 6 },
  { left: "68%", delay: 470, duration: 2600, size: 7 },
  { left: "77%", delay: 200, duration: 3100, size: 5 },
  { left: "86%", delay: 380, duration: 2700, size: 7 },
  { left: "94%", delay: 120, duration: 2900, size: 6 },
];

function HeaderConfetti({ color }: { color: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {CONFETTI.map((piece, i) => (
        <span
          key={i}
          className="qt-confetti absolute top-0 block rounded-[1px]"
          style={{
            left: piece.left,
            width: piece.size,
            height: piece.size * 1.6,
            backgroundColor: color,
            // Alternating opacity is what gives a single-colour confetti depth; a second hue
            // can't be picked safely here, since the only colour guaranteed to read on the
            // header is `onPrimary`.
            opacity: i % 2 === 0 ? 0.9 : 0.55,
            animationDelay: `${piece.delay}ms`,
            animationDuration: `${piece.duration}ms`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * The confirmation tick, drawn on rather than simply present.
 *
 * An SVG stroke animation instead of the static lucide icon: the ring sweeps closed and the
 * check writes itself into it, which is the half-second that makes the outcome feel earned.
 * The pending-approval variant keeps the plain lucide clock - there is nothing to celebrate.
 */
function AnimatedCheck({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 52 52"
      className="h-9 w-9"
      fill="none"
      stroke={color}
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle className="qt-check-ring" cx="26" cy="26" r="22" />
      <path className="qt-check-mark" d="M15 27.5 L23 35 L38 19" />
    </svg>
  );
}

/**
 * The booking reference, as something the customer can actually take with them.
 *
 * It used to be plain text at the foot of the dialog, which is the one place a reference is no
 * use: it is needed later - read out on the phone, typed into a message, shown at the counter -
 * and the only way to get it off this screen was to memorise it or photograph it.
 *
 * So it is set in a monospaced, letter-spaced chip and the whole row copies on tap. Monospace
 * is not decoration here: a reference is read one character at a time, and it is where the
 * difference between `0`/`O` and `1`/`l` actually costs somebody a phone call.
 *
 * Its own component because of the copied-state hook - the dialog returns early when it is
 * closed, so a hook added there would run conditionally.
 */
function BookingReference({
  code,
  accent,
  tint,
}: {
  code: string;
  accent: string;
  tint: string;
}) {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setIsCopied(true);
      // Long enough to be noticed, short enough that the button is offering to copy again by
      // the time anyone looks back at it.
      window.setTimeout(() => setIsCopied(false), 2000);
    } catch {
      /*
        Clipboard access is refused outside a secure context and in some in-app browsers - the
        very browsers a customer arrives from a payment in. Nothing is claimed in that case:
        the code is on screen and readable, which is the state this row was in before.
      */
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy booking reference ${code}`}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-dashed px-3 py-3 text-left transition hover:bg-white"
      style={{ borderColor: tint }}
    >
      <span className="min-w-0">
        <span className="block text-xs text-gray-500">Booking reference</span>
        <span className="mt-0.5 block truncate font-mono text-base font-semibold tracking-[0.12em] text-gray-900">
          {code}
        </span>
      </span>

      <span
        className="flex shrink-0 items-center gap-1.5 text-xs font-semibold"
        style={{ color: accent }}
      >
        {isCopied ? (
          <>
            <Check className="h-4 w-4" />
            Copied
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            Copy
          </>
        )}
      </span>
    </button>
  );
}

export default function BookingConfirmationDialog({
  booking,
  isOpen,
  onClose,
  onVerified,
  colorScheme,
  note,
}: BookingConfirmationDialogProps) {
  if (!isOpen) return null;

  const handleDone = () => {
    onVerified?.();
    onClose();
  };

  const headerBg = colorScheme?.primary ?? AppColor.primary;
  const headerText = colorScheme?.onPrimary ?? AppColor.white;

  /*
    The header badge sits *on* the primary colour, so it can't be drawn in it. `primaryBg` is
    a tint meant for light surfaces - on this header it renders as a barely-there darkening,
    and a `primary` tick on top of it is the header colour on the header colour: invisible.

    `onPrimary` is the one colour a scheme guarantees to contrast with `primary`, so the badge
    is that, with the tick in `primary` - readable for any business's palette, not just the
    ones whose tint happens to be light.
  */
  const badgeBg = colorScheme?.onPrimary ?? AppColor.white;
  const badgeColor = colorScheme?.primary ?? AppColor.primary;

  // The tinted tiles further down sit on the light card, which is what primaryBg is for.
  const iconBg = colorScheme?.primaryBg ?? AppColor.primaryLightest;
  const iconColor = colorScheme?.primary ?? AppColor.primary;

  /*
    The payment note's band. `onPrimaryBg` rather than `primary`, because that is the colour a
    scheme states as readable *on* its own tint - `primary` on `primaryBg` is only legible for
    schemes whose tint happens to be pale, and this line has to be read.
  */
  const noteBg = colorScheme?.primaryBg ?? AppColor.primaryLightest;
  const noteColor =
    colorScheme?.onPrimaryBg ?? colorScheme?.primary ?? AppColor.primary;
  const btnVars = {
    "--bg-color": colorScheme?.primary ?? AppColor.primary,
    "--text-color": colorScheme?.onPrimary ?? AppColor.white,
    "--bg-hover-color": colorScheme?.primaryLight ?? AppColor.primaryBase,
  } as React.CSSProperties;
  const btnClassName =
    "bg-[var(--bg-color)] text-[var(--text-color)] hover:bg-[var(--bg-hover-color)]";

  /*
    A booking awaiting the business's approval is not confirmed, and saying "Booking
    Confirmed!" to someone whose slot might still be declined is the kind of thing they only
    discover later. The copy follows the actual status; `additionalDescription` from the
    server already explains the wait, and is rendered below.
  */
  const isPendingApproval = booking.status === PENDING_APPROVAL_STATUS;
  const title = isPendingApproval ? "Booking Requested" : "Booking Confirmed!";

  // The logo is optional in practice - a business that never uploaded one sends "" - and
  // next/image throws on an empty src, so the monogram is a real fallback, not a nicety.
  const logo = booking.bizInfo.logo?.trim();

  return (
    <Dialog
      open={true}
      onClose={handleDone}
      maxWidth="xs"
      fullWidth
      aria-labelledby="booking-confirmation-title"
      TransitionComponent={RiseTransition}
      /*
        MUI owns the backdrop, centering, focus trap and Escape. The previous version nested
        its own `fixed inset-0` overlay inside all of that - two stacking contexts fighting
        over the same job, which is what made this awkward to scroll on a phone.
      */
      PaperProps={{
        /*
          The width has to be set alongside the margin: `fullWidth` hardcodes
          `calc(100% - 64px)`, which assumes MUI's own 32px margin and would otherwise leave
          the paper 40px narrower than its 12px gutters on a phone.
        */
        className:
          "!m-3 !w-[calc(100%-24px)] !rounded-2xl !overflow-hidden !max-h-[92vh]",
      }}
    >
      <div className="flex max-h-[92vh] flex-col">
        <div
          className="relative shrink-0 overflow-hidden px-6 py-5"
          style={{ backgroundColor: headerBg, color: headerText }}
        >
          {!isPendingApproval && <HeaderConfetti color={badgeBg} />}

          <div className="relative mb-3 flex items-center justify-center">
            {/*
              The badge lands with a settle rather than appearing at full size, and on the
              confirmed path a ring pulses out from under it once. Both are on the badge, not
              the header, so the animation reads as the tick arriving - not as the dialog
              still moving after it has come to rest.
            */}
            {!isPendingApproval && (
              <span
                className="qt-badge-pulse absolute h-[60px] w-[60px] rounded-full"
                style={{ backgroundColor: badgeBg }}
                aria-hidden="true"
              />
            )}

            <div
              className="qt-badge-pop relative rounded-full p-3"
              style={{ backgroundColor: badgeBg }}
            >
              {isPendingApproval ? (
                <Clock3 className="h-9 w-9" style={{ color: badgeColor }} />
              ) : (
                <AnimatedCheck color={badgeColor} />
              )}
            </div>
          </div>

          <h2
            id="booking-confirmation-title"
            className="qt-rise relative text-center text-2xl font-bold"
            style={{ color: headerText, ["--qt-delay" as string]: "120ms" }}
          >
            {title}
          </h2>

          <p
            className="qt-rise relative mt-1 text-center text-sm"
            style={{
              color: headerText,
              ["--qt-delay" as string]: "200ms",
              // Carried as a variable rather than `opacity-90`, because the rise animation
              // settles on `--qt-opacity` and a utility class would lose to its fill mode.
              ["--qt-opacity" as string]: "0.9",
            }}
          >
            {booking.additionalDescription ||
              (isPendingApproval
                ? "We've sent your request to the business"
                : "Your appointment is scheduled")}
          </p>
        </div>

        {/*
          Drawn in the business's own colour rather than the usual success green.

          It sits directly under a header painted in `primary`, and a green band there read as
          a piece of another design that had wandered in - the one strip on the whole dialog
          that belonged to nobody. The outcome is already unmistakable from the header, the
          tick and the words, so the colour is not carrying the "it worked" meaning on its own
          and can go to matching the business instead.

          The success tokens remain the fallback, for a customer who arrived without a scheme.
        */}
        {note && (
          <div
            className={[
              "qt-rise flex shrink-0 items-center justify-center gap-2 px-6 py-3 text-sm font-medium",
              colorScheme ? "" : "bg-success-subtle text-success",
            ].join(" ")}
            style={{
              ["--qt-delay" as string]: "280ms",
              ...(colorScheme
                ? { backgroundColor: noteBg, color: noteColor }
                : undefined),
            }}
          >
            <CheckCircle className="h-4 w-4 shrink-0" />
            <span>{note}</span>
          </div>
        )}

        <div className="flex-1 space-y-5 overflow-y-auto bg-gray-50 p-6">
          <div
            className="qt-rise flex items-center gap-4"
            style={{ ["--qt-delay" as string]: "340ms" }}
          >
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-4 border-white shadow-md">
              {logo ? (
                <Image
                  src={logo}
                  alt={booking.bizInfo.name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              ) : (
                <div
                  className="flex h-full w-full items-center justify-center text-xl font-semibold"
                  style={{ backgroundColor: iconBg, color: iconColor }}
                >
                  {booking.bizInfo.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div className="min-w-0">
              <h3 className="truncate text-lg font-semibold">
                {booking.bizInfo.name}
              </h3>
              {booking.bizInfo.landmark && (
                <p className="flex items-center gap-1 text-sm text-gray-600">
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span className="truncate">{booking.bizInfo.landmark}</span>
                </p>
              )}
            </div>
          </div>

          <div
            className="qt-rise space-y-4 border-t pt-5"
            style={{ ["--qt-delay" as string]: "420ms" }}
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg p-2" style={{ backgroundColor: iconBg }}>
                  <Calendar className="h-5 w-5" style={{ color: iconColor }} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Date</p>
                  <p className="truncate font-medium">{booking.date}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-lg p-2" style={{ backgroundColor: iconBg }}>
                  <Clock className="h-5 w-5" style={{ color: iconColor }} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Time</p>
                  <p className="truncate font-medium">{booking.time}</p>
                </div>
              </div>
            </div>

            {/*
              Who the booking is under, which the payload has always carried and this dialog
              has never shown. It matters most in the case the dialog is least likely to be
              read carefully: an account used for a family, where the name at the counter is
              the only thing distinguishing this booking from somebody else's.
            */}
            {booking.custName && (
              <div className="flex items-center gap-3">
                <div className="rounded-lg p-2" style={{ backgroundColor: iconBg }}>
                  <User className="h-5 w-5" style={{ color: iconColor }} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Booked for</p>
                  <p className="truncate font-medium">{booking.custName}</p>
                </div>
              </div>
            )}

            {booking.items.length > 0 && (
              <div className="flex items-start gap-3">
                <div className="rounded-lg p-2" style={{ backgroundColor: iconBg }}>
                  <Scissors className="h-5 w-5" style={{ color: iconColor }} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-500">
                    {booking.items.length > 1
                      ? `Services (${booking.items.length})`
                      : "Service"}
                  </p>
                  <ul className="mt-2 space-y-2">
                    {booking.items.map((s, i) => (
                      <li key={i} className="flex items-start gap-2 text-gray-700">
                        <div
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: iconColor }}
                        />
                        <span className="font-medium">{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/*
            The one thing the customer needs when they contact the business or turn up. Last,
            because it matters at the counter rather than while reading - but copyable, because
            "later" is exactly when this screen is gone. See [BookingReference].
          */}
          {booking.code && (
            <div
              className="qt-rise border-t pt-4"
              style={{ ["--qt-delay" as string]: "500ms" }}
            >
              <BookingReference
                code={booking.code}
                accent={iconColor}
                tint={iconBg}
              />
            </div>
          )}

          {/*
            What happens next, which is the question a confirmation screen actually leaves
            people with and the one this dialog answered only by implication.

            Two versions, because the two states owe the customer different things: a pending
            booking owes them the wait, a confirmed one owes them the practical detail.

            Both are deliberately limited to what this component can actually know. Anything
            about money is left to the payment flow's own `note` - it is the only thing here
            that knows whether a payment happened - and nothing is promised about where the
            booking can be found later, since that is a route, not a fact.
          */}
          <p
            className="qt-rise text-center text-xs leading-relaxed text-gray-500"
            style={{ ["--qt-delay" as string]: "540ms" }}
          >
            {isPendingApproval
              ? "We'll let you know as soon as the business responds."
              : "Please arrive a few minutes early and quote your reference."}
          </p>
        </div>

        <div className="shrink-0 bg-gray-50 p-3 pt-0">
          <button
            onClick={handleDone}
            className={`btn-shimmer btn-border-remove qt-rise w-full rounded-xl py-3 font-semibold transition ${btnClassName}`}
            style={{ ...btnVars, ["--qt-delay" as string]: "560ms" }}
          >
            Done
          </button>
        </div>
      </div>

      {/*
        Scoped to this dialog rather than added to global.css: nothing else uses them, and the
        confetti in particular is specific enough that a global name would be a trap for the
        next person who reaches for it.

        Every animation is off under `prefers-reduced-motion` - not merely faster. Confetti and
        a pulsing ring are exactly what that setting exists to suppress, and the dialog has to
        read identically without them, so each rule resets to the settled state rather than
        leaving an element mid-animation at opacity 0.
      */}
      <style jsx global>{`
        @keyframes qtBadgePop {
          0% {
            transform: scale(0.4);
            opacity: 0;
          }
          60% {
            transform: scale(1.08);
            opacity: 1;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        @keyframes qtBadgePulse {
          0% {
            transform: scale(0.8);
            opacity: 0.45;
          }
          100% {
            transform: scale(2.1);
            opacity: 0;
          }
        }

        @keyframes qtCheckRing {
          to {
            stroke-dashoffset: 0;
          }
        }

        @keyframes qtCheckMark {
          to {
            stroke-dashoffset: 0;
          }
        }

        @keyframes qtRise {
          from {
            transform: translateY(10px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: var(--qt-opacity, 1);
          }
        }

        .qt-badge-pop {
          animation: qtBadgePop 420ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }

        .qt-badge-pulse {
          animation: qtBadgePulse 900ms ease-out 260ms both;
        }

        /* 2*pi*22, so the ring starts fully retracted and sweeps closed. */
        .qt-check-ring {
          stroke-dasharray: 139;
          stroke-dashoffset: 139;
          animation: qtCheckRing 520ms ease-out 180ms forwards;
        }

        /* Comfortably longer than the path, which is all the dash offset needs to be. */
        .qt-check-mark {
          stroke-dasharray: 48;
          stroke-dashoffset: 48;
          animation: qtCheckMark 340ms ease-out 560ms forwards;
        }

        .qt-rise {
          animation: qtRise 420ms cubic-bezier(0.22, 1, 0.36, 1) var(--qt-delay, 0ms) both;
        }

        .qt-confetti {
          animation-name: confettiFall;
          animation-timing-function: linear;
          animation-fill-mode: both;
        }

        @media (prefers-reduced-motion: reduce) {
          .qt-badge-pop,
          .qt-rise {
            animation: none;
            opacity: var(--qt-opacity, 1);
            transform: none;
          }

          .qt-badge-pulse,
          .qt-confetti {
            display: none;
          }

          .qt-check-ring,
          .qt-check-mark {
            animation: none;
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </Dialog>
  );
}
