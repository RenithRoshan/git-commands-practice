import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { ObjectId } from "mongodb";

const CAMPAIGN_ROI_COLLECTION = "campaignROI";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ roiId: string }> }
) {
  try {
    const { roiId } = await context.params;

    if (!roiId) {
      return NextResponse.json(
        { error: "roiId is required" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const roiCollection = db.collection(CAMPAIGN_ROI_COLLECTION);

    const campaignROI = await roiCollection.findOne({
      _id: new ObjectId(roiId),
    });

    if (!campaignROI) {
      return NextResponse.json(
        { error: "ROI not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      campId: campaignROI.campId,
    });
  } catch (error) {
    console.error("Error getting campId by roiId:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
