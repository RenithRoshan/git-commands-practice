import { Metadata } from "next";
import { notFound } from "next/navigation";
import BookingPaymentClient from "./BookingPaymentClient";

export const metadata: Metadata = {
  title: "Complete your payment | QTick",
  description: "Pay for your booking securely.",
  // A payment page has nothing worth indexing.
  robots: { index: false, follow: false },
};

/**
 * Booking payment page. Everything happens client-side: the order has to be opened against
 * the logged-in customer's session, and the Cashfree checkout only mounts in the browser -
 * so there is nothing meaningful to render on the server beyond validating the route param.
 *
 * The route carries the bill's hash rather than its id. Bill ids are sequential, so a URL built
 * from one tells whoever holds it roughly how many bills exist and what the neighbouring ones
 * are called; the hash is opaque and is what the server resolves against.
 */
export default async function BookingPaymentPage({
  params,
}: {
  params: Promise<{ billHash: string }>;
}) {
  const { billHash } = await params;

  /*
    Only an emptiness check. The hash's shape is the server's business - it resolves it or
    answers "bill not found" - and a client-side format guess would only reject valid handles
    the day that shape changes.
  */
  if (!billHash || !billHash.trim()) {
    notFound();
  }

  return <BookingPaymentClient billHash={billHash} />;
}
