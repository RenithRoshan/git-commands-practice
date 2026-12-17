import { Suspense } from "react";
import ReviewClient from "./ReviewClient";
import { getBaseUrl } from "@/lib/utils/utils";
import { Metadata } from "next";
import { BillData } from "@/types/BillDataVM";
import { BookingData } from "@/types/booking";

async function fetchBillMeta(hash: string): Promise<BillData | null> {
  try {
    const res = await fetch(`${getBaseUrl()}/api/bills/${hash}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function fetchBookingMeta(hash: string): Promise<BookingData | null> {
  try {
    const res = await fetch(`${getBaseUrl()}/api/bookings/${hash}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ h?: string; t?: string; rv?: string }>;
}): Promise<Metadata> {
  const { h, t } = await searchParams;
  const hash = h?.trim();
  const type = t?.trim().toUpperCase();

  const fallback: Metadata = {
    title: "Leave a Review",
    description: "Share your experience with us",
  };

  if (!hash || !["BI", "BK"].includes(type ?? "")) return fallback;

  if (type === "BI") {
    const raw = await fetchBillMeta(hash);
    if (!raw) return fallback;

    const bizName = raw.business?.name ?? "Business";
    const logo = raw.business?.logoUrl ?? "";
    const city = raw.business?.address?.city ?? raw.business?.address?.area ?? "";
    const items = raw.items ?? [];
    const itemNames = items.map((i) => i.name).join(", ");
    const descriptionBase = `Share your experience at ${bizName}${city ? `, ${city}` : ""}`;
    const descriptionItems = itemNames ? ` Your review on items like ${itemNames} will help others.` : "";

    return {
      title: `Review ${bizName}`,
      description: `${descriptionBase}${descriptionItems}`,
      openGraph: {
        title: `Review ${bizName}`,
        description: `${descriptionBase}${descriptionItems}`,
        images: logo ? [{ url: logo }] : [],
      },
    };
  }

  if (type === "BK") {
    const raw = await fetchBookingMeta(hash);
    if (!raw) return fallback;

    const bizName = raw.bizName ?? "Business";
    const logo = raw.image ?? "";
    const landmark = raw.landmark ?? "";
    const bookingDate = raw.bookingDate ? new Date(raw.bookingDate).toLocaleDateString() : "";
    const descriptionBase = `Share your experience at ${bizName}${landmark ? `, ${landmark}` : ""}`;
    const descriptionDate = bookingDate ? ` Your review of your visit on ${bookingDate} will help others.` : "";

    return {
      title: `Review ${bizName}`,
      description: `${descriptionBase}${descriptionDate}`,
      openGraph: {
        title: `Review ${bizName}`,
        description: `${descriptionBase}${descriptionDate}`,
        images: logo ? [{ url: logo }] : [],
      },
    };
  }

  return fallback;
}

export default function Page() {
  return (
    <Suspense fallback={<div className="p-8">Loading review…</div>}>
      <ReviewClient />
    </Suspense>
  );
}