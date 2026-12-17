import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";

const COLLECTION = "campaignROI";

export async function GET(req: NextRequest) {
  try {
    const bizId = Number(req.nextUrl.searchParams.get("bizId"));
    const offerId = Number(req.nextUrl.searchParams.get("offerId"));

    if (!bizId || !offerId) {
      return NextResponse.json(
        { error: "bizId and offerId are required" },
        { status: 400 }
      );
    }

    const db = await getDb();

    const result = await db.collection(COLLECTION)
      .aggregate([
        {
          $match: {
            bizId,
            offerId,
            rowStatus: 10,
          },
        },
        {
          $group: {
            _id: "$campId",
            custIds: { $addToSet: "$custId" },
          },
        },
        {
          $project: {
            _id: 0,
            campId: "$_id",
            custCount: { $size: "$custIds" },
          },
        },
      ])
      .toArray();

    return NextResponse.json(result);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
