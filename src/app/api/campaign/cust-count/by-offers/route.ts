import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";

const COLLECTION = "campaignROI";

export async function GET(req: NextRequest) {
  try {
    const bizId = Number(req.nextUrl.searchParams.get("bizId"));
    const offerIdsParam = req.nextUrl.searchParams.get("offerIds");

    if (!bizId || !offerIdsParam) {
      return NextResponse.json([]);
    }

    const offerIds = offerIdsParam
      .split(",")
      .map(Number)
      .filter((id) => !isNaN(id));

    const db = await getDb();

    const result = await db.collection(COLLECTION)
      .aggregate([
        {
          $match: {
            bizId,
            offerId: { $in: offerIds },
            rowStatus: 10,
          },
        },
        {
          $group: {
            _id: "$offerId",
            custIds: { $addToSet: "$custId" },
          },
        },
        {
          $project: {
            _id: 0,
            offerId: "$_id",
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
