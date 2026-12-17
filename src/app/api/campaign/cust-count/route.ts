import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";

const CAMPAIGN_ROI_COLLECTION = "campaignROI";

export async function GET(req: NextRequest) {
  try {
    const bizIdParam = req.nextUrl.searchParams.get("bizId");
    const campIdsParam = req.nextUrl.searchParams.get("campIds");

    if (!bizIdParam || !campIdsParam) {
        return NextResponse.json([]);
    }

    const bizId = Number(bizIdParam);
    if (Number.isNaN(bizId)) {
      return NextResponse.json([]);
    }

    const campIds = campIdsParam
      .split(",")
      .map((id) => Number(id))
      .filter((id) => !Number.isNaN(id));

    if (campIds.length === 0) {
      return NextResponse.json([]);
    }

    const db = await getDb();
    const roiCollection = db.collection(CAMPAIGN_ROI_COLLECTION);

    const result = await roiCollection
      .aggregate([
        {
          $match: {
            bizId,
            campId: { $in: campIds },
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
  } catch (error) {
    console.error("Get cust count by campId error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
