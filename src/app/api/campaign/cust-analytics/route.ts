import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";

const CAMPAIGN_ROI_COLLECTION = "campaignROI";

export async function GET(req: NextRequest) {
  try {
    const bizId = req.nextUrl.searchParams.get("bizId");
    const campId = req.nextUrl.searchParams.get("campId");

    if (!bizId) {
      return NextResponse.json({ error: "bizId is required" }, { status: 400 });
    }
    if (!campId) {
      return NextResponse.json({ error: "campId is required" }, { status: 400 });
    }

    const db = await getDb();
    const roiCollection = db.collection(CAMPAIGN_ROI_COLLECTION);

    const analytics = await roiCollection
      .aggregate([
        { 
          $match: { 
            bizId: Number(bizId), 
            campId: Number(campId) 
          } 
        },
        {
          $group: {
            _id: { custId: "$custId", status: "$status" },
            count: { $sum: 1 },
            totalSales: { $sum: "$netAmount" }
          }
        },
        {
          $project: {
            _id: 0,
            custId: "$_id.custId",
            status: "$_id.status",
            count: 1,
            totalSales: 1
          }
        }
      ])
      .toArray();

    return NextResponse.json(analytics);
  } catch (error) {
    console.error("Error fetching customer camp analytics:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
