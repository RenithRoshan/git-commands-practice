import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { formatDateSSSZ } from "@/lib/utils/timeUtils";
import { BookingStatus, normalizeStatus, TERMINAL_STATUSES } from "@/lib/utils/bookingStatus";
import { CartItem } from "@/context/cart_context";
import { mapBooking } from "../../user/my-bookings/route";
import { BizInfo } from "@/types/BizInfo";

export const runtime = "nodejs";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ hash: string }> }
) {
  try {
    const { hash } = await params;

    if (!hash) {
      return NextResponse.json(
        { error: "Hash is required" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const collection = db.collection("customer");

    const doc = await collection.findOne(
      { "bookings.urlHash": hash },
      { projection: { bookings: { $elemMatch: { urlHash: hash } } } }
    );

    const booking = doc?.bookings?.[0];

    const bizInfo = await db.collection('bizProfile').findOne(
      { _id: booking.slugName } as any,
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
    ) as any;

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      );
    }

  const response = mapBooking(booking, bizInfo ?? undefined);

    console.log("Fetched booking by hash:", response);

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching booking by hash:", error);
    return NextResponse.json(
      { error: "Failed to fetch booking" },
      { status: 500 }
    );
  }
}
