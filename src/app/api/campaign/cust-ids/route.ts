import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";

const CAMPAIGN_ROI_COLLECTION = "campaignROI";

export async function GET(
  req: NextRequest
) {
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

    const custIds = await roiCollection.distinct("custId", {
      bizId: Number(bizId),
      campId: Number(campId),
      rowStatus: 10
    });

    return NextResponse.json({ custIds });
  } catch (error) {
    console.error("Get CampaignROI custIds error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
