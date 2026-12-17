import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { getSessionServer } from "@/lib/auth/server-only";
import { CampaignROIStatus } from "@/enums/CampaignROIStatus";

const CAMPAIGN_ROI_COLLECTION = "campaignROI";
const CAMPAIGN_STATS_COLLECTION = "campaignStats";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { latitude, longitude, waCampaign } = body;

    if (!waCampaign) {
      return NextResponse.json(
        { error: "WACampaign is required" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const roiCollection = db.collection(CAMPAIGN_ROI_COLLECTION);
    const statsCollection = db.collection(CAMPAIGN_STATS_COLLECTION);

    const session = await getSessionServer();
    const suid = session?.suid ?? 0;
    const now = new Date();

    const roiInsert = await roiCollection.insertOne({
      bizId: waCampaign.bizId,
      campId: waCampaign.campId,
      custId: 0,
      type: waCampaign.type,
      channel: waCampaign.channel,
      code: waCampaign.campCode,
      offerId: waCampaign.offerId ?? null,
      couponCode: waCampaign.couponCode ?? "",
      status: CampaignROIStatus.CLICKED,
      latitude: latitude ?? null,
      longitude: longitude ?? null,
      createdBy: suid,
      createdOn: now,
      updatedOn: null,
    });

    await statsCollection.updateOne(
      { bizId: waCampaign.bizId, campId: waCampaign.campId },
      {
        $inc: { clickedCount: 1 },
        $set: { updatedOn: now },
      },
      { upsert: true }
    );

    return NextResponse.json({
      roiId: roiInsert.insertedId.toHexString(),
    });
  } catch (error) {
    console.error("Campaign click error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
