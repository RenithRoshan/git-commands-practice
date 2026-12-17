import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongo";
import { getSessionServer } from "@/lib/auth/server-only";
import { CampaignROIStatus } from "@/enums/CampaignROIStatus";

const CAMPAIGN_ROI_COLLECTION = "campaignROI";
const CAMPAIGN_STATS_COLLECTION = "campaignStats";

export interface MarkCampaignBookedRequest {
  roiId: string;
  custId: number;
  bookingId: number;
  scheduledTime?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body: MarkCampaignBookedRequest = await req.json();
    const { roiId, custId, bookingId, scheduledTime } = body;

    if (!roiId || !bookingId) {
      return NextResponse.json(
        { success: false, error: "roiId, custId and bookingId are required" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const roiCol = db.collection(CAMPAIGN_ROI_COLLECTION);
    const statsCol = db.collection(CAMPAIGN_STATS_COLLECTION);

    const session = await getSessionServer();
    const suid = session?.suid ?? 0;

    const campaignROI = await roiCol.findOne({
      _id: new ObjectId(roiId),
    });

    if (!campaignROI) {
      return NextResponse.json(
        { success: false, error: "Campaign ROI not found" },
        { status: 404 }
      );
    }

    const now = new Date();

    if (campaignROI.status === CampaignROIStatus.PRE_BOOK) {
      await statsCol.updateOne(
        { bizId: campaignROI.bizId, campId: campaignROI.campId },
        {
          $inc: { preBookCount: -1, bookedCount: 1 },
          $set: { updatedOn: now },
        }
      );
    }

    await roiCol.updateOne(
      { _id: campaignROI._id },
      {
        $set: {
          custId,
          tokenId: bookingId,
          apptId: bookingId,
          status: CampaignROIStatus.BOOKED,
          scheduledTime: scheduledTime ? new Date(scheduledTime) : now,
          updatedBy: suid,
          updatedOn: now,
        },
      }
    );

    return NextResponse.json({
      success: true,
      data: {
        roiId,
        status: CampaignROIStatus.BOOKED,
      },
    });
  } catch (error) {
    console.error("Campaign book error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
