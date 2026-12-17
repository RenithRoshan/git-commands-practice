import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { getSessionServer } from "@/lib/auth/server-only";
import { CartItem } from "@/context/cart_context";
import {
  addNoOfDays,
  getCountryCodeFromPhone,
  getRegionalDayStartInUTC,
  getTimezoneOffset
} from "@/lib/utils/helpers";
import { formatDateSSSZ } from "@/lib/utils/timeUtils";
import { BookingStatus, normalizeStatus, TERMINAL_STATUSES } from "@/lib/utils/bookingStatus";
import { BizInfo } from "@/types/BizInfo";

export interface ReviewBD {
  code: string;
  rating: number;
}

export interface Review {
  rating: number;
  comments: string;
  reply: string;
  status: string;
  reviewBD: ReviewBD[];
}

export interface MyBooking {
  bizName: string;
  landmark: string;
  image: string;
  bizType: string;
  status: string;
  bookingDate: string;
  items: CartItem[];
  bizId: number;
  bizHash: string;
  operId: number;
  bookingId: number;
  code: string;
  phone: string;
  slugName: string;
  countryCode: string;
  allowBooking?: boolean;
  urlHash: string;
  review: Review | null;
  /**
   * What this booking still owes: "U" unpaid, "Y" partially paid, "P" paid. Absent when there
   * is nothing to pay - most bookings.
   */
  payStatus?: "U" | "Y" | "P";
  /**
   * The bill.s public handle, present whenever [payStatus] says something is owed. The card
   * builds its payment URL from this - never from the id, which is sequential.
   */
  billHash?: string;
  earnPoints?:number
}

export async function GET(req: Request) {
  try {
    const session = await getSessionServer();
    const suid = session?.suid ?? 0;

    const db = await getDb();
    const collection = db.collection("customer");

    const currentTime = new Date();
    const timezoneOffsetMins = getTimezoneOffset(getCountryCodeFromPhone(session?.phone ?? ""));

    const todayRegionalStart = getRegionalDayStartInUTC(
      currentTime,
      timezoneOffsetMins
    );

    const dayBefore10DaysRegionalStart  = addNoOfDays(todayRegionalStart, -10);

    const [doc] = await collection.aggregate([
      { $match: { _id: suid } },
      {
        $project: {
          bookings: {
            $filter: {
              input: "$bookings",
              as: "b",
              cond: {
                $gte: ["$$b.startTime", dayBefore10DaysRegionalStart]
              }
            }
          }
        }
      },
      {
        $unwind: "$bookings"
      },
      {
        $sort: { "bookings.startTime": -1 }
      },
      {
        $group: {
          _id: "$_id",
          bookings: { $push: "$bookings" }
        }
      }
    ]).toArray();

    console.log("Fetched bookings document:", doc);

    if (!doc?.bookings?.length) {
      return NextResponse.json([]);
    }

    const slugNames = [...new Set<string>(
      doc.bookings.map((b: any) => b.slugName).filter(Boolean)
    )];

    const bizProfiles = await db.collection('bizProfile').find(
      { _id: { $in: slugNames } } as any,
      {
        projection: {
          ogTitle: 1,
          ogImage: 1,
          landmark: 1,
          "business.streetAddress": 1,
          "business.city": 1,
          "business.addressCountry": 1,
          "business.telephone": 1,
          "business.bizType": 1,
          "business.loyalty.earnPointsPerReview": 1,
          "business.loyalty.earnPointsPerRating": 1,
        }
      }
    ).toArray() as any[];

    const bizInfoMap = Object.fromEntries(bizProfiles.map((b) => [b._id, b]));

    const response = doc.bookings.map((booking: any) =>
      mapBooking(booking, bizInfoMap[booking.slugName] ?? undefined, todayRegionalStart)
    );

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}

export function mapBooking(
  booking: any,
  bizInfo?: any,
  todayRegionalStart?: Date
): MyBooking {

  const originalStatus = normalizeStatus(booking.status);
  const bookingStartTime = new Date(booking.startTime);

  const isTerminal = originalStatus !== null && TERMINAL_STATUSES.has(originalStatus);

  const isPastBooking = todayRegionalStart && bookingStartTime < todayRegionalStart;

  const finalStatus = isPastBooking && !isTerminal
    ? BookingStatus.EXPIRED
    : originalStatus ?? booking.status;

  const storageBaseUrl = process.env.NEXT_PUBLIC_DIGITALOCEAN_BASE_URL;

  let logo = String(bizInfo?.ogImage ?? "");
  if (logo.length <= 0) {
    logo = `${storageBaseUrl}/default/Logo.png`;
  }

  let earnPoints: number | null = null;
  if (finalStatus === BookingStatus.COMPLETED) {
    earnPoints = Number(
      (bizInfo?.business?.loyalty?.earnPointsPerRating ?? 0) + 
      (bizInfo?.business?.loyalty?.earnPointsPerReview ?? 0)
    );
  }

  return {
    bizId: Number(booking.bizId ?? 0),
    bizHash: booking.bizHash != null
      ? String(booking.bizHash)
      : String(booking.bizId ?? "").split("").join("."),
    bookingId: Number(booking.bookingId ?? 0),
    operId: Number(booking.operId ?? 0),
    bizName: String(bizInfo?.ogTitle ?? ""),
    landmark: String(bizInfo?.landmark ?? bizInfo?.business?.streetAddress ?? bizInfo?.business?.city ?? ""),
    image: logo,
    bizType: String(bizInfo?.business?.bizType ?? ""),
    slugName: String(booking.slugName ?? ""),
    status: finalStatus,
    bookingDate: formatDateSSSZ(bookingStartTime),
    code: String(booking.code ?? ""),
    items: Array.isArray(booking.items)
      ? booking.items.map(
          (s: any): CartItem => ({
            id: Number(s.id ?? 0),
            name: String(s.name ?? ""),
            price: s.price,
            duration: Number(s.duration ?? 0),
          })
        )
      : [],
    phone: String(bizInfo?.business?.telephone ?? ""),
    countryCode: String(bizInfo?.business?.addressCountry ?? "IN"),
    allowBooking: Boolean(booking.allowBooking ?? true),
    /*
      Left undefined rather than defaulted, both of them. "" or 0 would read as a real answer
      to "does this owe anything", and the card decides whether to offer payment from exactly
      that - a booking with nothing to pay must be indistinguishable from one whose document
      predates these fields.
    */
    payStatus: booking.payStatus ? String(booking.payStatus) as MyBooking["payStatus"] : undefined,
    billHash: booking.billHash ? String(booking.billHash) : undefined,
    urlHash: String(booking.urlHash ?? ""),
    review: booking.review
      ? {
          rating: Number(booking.review.rating ?? 0),
          comments: String(booking.review.comments ?? ""),
          reply: String(booking.review.reply ?? ""),
          status: String(booking.review.status ?? ""),
          reviewBD: Array.isArray(booking.review.reviewBD)
            ? booking.review.reviewBD.map((r: any) => ({
                code: String(r.code ?? ""),
                rating: Number(r.rating ?? 0),
              }))
            : [],
        }
      : null,
    earnPoints: earnPoints ?? 0,
  };
}
