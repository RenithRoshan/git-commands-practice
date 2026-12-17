import { getBaseUrl } from "@/lib/utils/utils";
import { notFound } from "next/navigation";
import BookingHardcodedUI from "./BookingDetail";
import BookingDetail from "./BookingDetail";
import { BookingData } from "@/types/booking";
import { Metadata } from "next";

async function fetchBooking(hash: string): Promise<BookingData | null> {
  try {
    const baseUrl = getBaseUrl();
    const apiUrl = `${baseUrl}/api/bookings/${hash}`;
    const res = await fetch(apiUrl, { cache: "no-store" });
    if (!res.ok) {
      console.warn(
        `Booking fetch failed with status ${res.status} for hash ${hash}`,
      );
      return null;
    }
    return await res.json();
  } catch (error) {
    console.error("Booking fetch error:", error);
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ hash: string }>;
}): Promise<Metadata> {
  const { hash } = await params;
  const booking = await fetchBooking(hash);

  if (!booking) {
    return {
      title: "Booking Not Found",
      description: "The requested booking could not be found.",
    };
  }

  const baseUrl = getBaseUrl();
  const shareUrl = `${baseUrl}/bookings/${hash}`; 

  const bizName       = booking.bizName || "Business";
  const bookingDate   = booking.bookingDate 
    ? new Date(booking.bookingDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Upcoming";

  const serviceCount  = booking.items?.length || 0;
  const servicesText  = serviceCount > 0 
    ? `${serviceCount} service${serviceCount > 1 ? 's' : ''}`
    : "Appointment";

  const title       = `Booking at ${bizName}`;
  const description = `${servicesText} • ${bookingDate} • View details & status`;


  const imageUrl = booking.image ;

  return {
    title,
    description,

    openGraph: {
      title,
      description,
      url: shareUrl,
      siteName: "QTick Biz Profile",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: `Booking at ${bizName} on ${bookingDate}`,
        },
      ],
      locale: "en_IN", 
      type: "website",
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },

    alternates: {
      canonical: shareUrl,
    },
  };
}

export default async function BookingPreview({
  params,
}: {
  params: Promise<{ hash: string }>;
}) {
  const { hash } = await params;
  const booking = await fetchBooking(hash);

  if (!booking) notFound();

  return (
    <>
      <BookingDetail booking={booking} />
    </>
  );
}
