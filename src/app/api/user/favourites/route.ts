import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { getSessionServer } from "@/lib/auth/server-only";
import { buildWebBizSearchResponse } from "../../biz/search/route";

export async function GET(req: Request) {
  try {
    const session = await getSessionServer();
    const suid = session?.suid ?? 0;

    if (!suid) {
      return NextResponse.json(
        { error: "Unauthorized: No user session found" },
        { status: 401 }
      );
    }

    const db = await getDb();

    const likedBusinesses = await db
      .collection("bizCustomer")
      .find({ suid, liked: true })
      .project({ _id: 0, bizId: 1 })
      .toArray();

    if (!likedBusinesses.length) {
      return NextResponse.json([]);
    }

    const bizIds = likedBusinesses.map((b) => b.bizId);

    const pipeline = [
      {
        $match: {
          bizId: { $in: bizIds },
        },
      },
      {
        $project: {
          _id: 0,
          bizId: 1,
          ogTitle: 1,
          ogImage: 1,
          slug: 1,
          location: 1,
          landmark: 1,
          description: 1,
          allowBooking: 1,
          "business.addressLocality": 1,
          "business.city": 1,
          "business.addressCountry": 1,
          "business.status": 1,
          "business.lastOpen": 1,
          "business.ratingCount": 1,
          "business.ratingValue": 1,
          "business.telephone": 1,
          "business.bizType": 1,
          "business.bizTypeId": 1,
          "business.bizCat": 1,
          "business.priceCat": 1,
          "analytics.favCount": 1,
          "banner.images": 1,
          "business.workDays": 1,
          "business.openTime": 1,
          "business.closeTime": 1,
        },
      },
    ];

    const rawItems = await db
      .collection("bizProfile")
      .aggregate(pipeline)
      .toArray();

    const items = rawItems.map((bizDoc) =>
      buildWebBizSearchResponse(bizDoc, [], true)
    );

    return NextResponse.json(items);
  } catch (err: any) {
    console.error("Error fetching customer favorites:", err);
    return NextResponse.json(
      { error: "Internal Server Error", details: err.message },
      { status: 500 }
    );
  }
}
