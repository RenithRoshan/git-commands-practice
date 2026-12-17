import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongo";
import { getSessionServer } from "@/lib/auth/server-only";
import { CampaignROIStatus } from "@/enums/CampaignROIStatus";

const CAMPAIGN_ROI_COLLECTION = "campaignROI";
const CAMPAIGN_STATS_COLLECTION = "campaignStats";

export interface CampaignProgressRequest {
  bookingId: number;
  progress: CampaignROIStatus;
  netAmount?: number | undefined;
}

export async function POST(req: NextRequest) {
  try {
    const body: CampaignProgressRequest = await req.json();
    const { bookingId, progress, netAmount } = body;

    if (!bookingId || bookingId <= 0) {
      return NextResponse.json({ success: false });
    }

    const db = await getDb();
    const roiCollection = db.collection(CAMPAIGN_ROI_COLLECTION);
    const statsCollection = db.collection(CAMPAIGN_STATS_COLLECTION);

    const session = await getSessionServer();
    const suid = session?.suid ?? 0;

    const campaignROI = await roiCollection.findOne({ tokenId: bookingId });
    if (!campaignROI) {
      return NextResponse.json({ success: false });
    }

    const now = new Date();

    if (
      campaignROI.status === CampaignROIStatus.SERVED && 
      netAmount != null &&
      netAmount > 0.0
    ) {
      await roiCollection.updateOne(
        { _id: new ObjectId(campaignROI._id) },
        {
          $set: {
            netAmount: netAmount,
            updatedBy: suid,
            updatedOn: now,
          },
        }
      );

      await statsCollection.updateOne(
        { bizId: campaignROI.bizId, campId: campaignROI.campId },
        {
          $inc: { totalSales: netAmount },
          $set: { updatedOn: now },
        }
      );
    } else if (campaignROI.status === CampaignROIStatus.BOOKED && progress) {
      await roiCollection.updateOne(
        { _id: new ObjectId(campaignROI._id) },
        {
          $set: {
            status: progress,
            updatedBy: suid,
            updatedOn: now,
          },
        }
      );

      if (progress === CampaignROIStatus.SERVED) {
        await statsCollection.updateOne(
          { bizId: campaignROI.bizId, campId: campaignROI.campId },
          {
            $inc: { bookedCount: -1, servedCount: 1 },
            $set: { updatedOn: now },
          }
        );
      } else if (progress === CampaignROIStatus.NO_SHOW) {
        await statsCollection.updateOne(
          { bizId: campaignROI.bizId, campId: campaignROI.campId },
          {
            $inc: { bookedCount: -1, noShowCount: 1 },
            $set: { updatedOn: now },
          }
        );
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(`Unable to update campaign progress.`, error);
    return NextResponse.json({ success: false });
  }
}
