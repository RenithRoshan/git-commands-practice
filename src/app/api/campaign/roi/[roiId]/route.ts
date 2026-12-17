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

    const bizId = req.nextUrl.searchParams.get("bizId");

    if (!roiId || !ObjectId.isValid(roiId)) {
      return NextResponse.json(
        { error: "Invalid roiId" },
        { status: 400 }
      );
    }

    if (!bizId) {
      return NextResponse.json(
        { error: "bizId is required" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const roiCollection = db.collection(CAMPAIGN_ROI_COLLECTION);

    const roi = await roiCollection.findOne({
      _id: new ObjectId(roiId),
      bizId: Number(bizId),
    });

    if (!roi) {
      return NextResponse.json(
        { error: "CampaignROI not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: roi._id.toHexString(),
      bizId: roi.bizId ?? 0,
      custId: roi.custId ?? 0,
      bookingId: roi.tokenId ?? 0,
      type: roi.type,
      channel: roi.channel,
      code: roi.code ?? "",
      couponCode: roi.couponCode ?? "",
      status: roi.status,
      scheduledTime: roi.scheduledTime ?? null,
      netAmount: roi.netAmount ?? 0.0,
    });
  } catch (error) {
    console.error("Get CampaignROI error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
