import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongo";
import { getSessionServer } from "@/lib/auth/server-only";
import AppLinks from "@/lib/config/AppLinks";
import { CampaignROIStatus } from "@/enums/CampaignROIStatus";

const CAMPAIGN_ROI_COLLECTION = "campaignROI";
const CAMPAIGN_STATS_COLLECTION = "campaignStats";

const secret = process.env.NEXT_PUBLIC_SECRET!;

export interface PreBookRequest {
  bizId: number;
  roiId?: string;
  campId?: number;
  waCampaign?: any;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bizId, roiId, campId, waCampaign: waCampaignFromBody }: PreBookRequest = body;

    if (!bizId || (!roiId && !campId)) {
      return NextResponse.json(
        { error: "bizId and (roiId or campId) are required" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const roiCollection = db.collection(CAMPAIGN_ROI_COLLECTION);
    const statsCollection = db.collection(CAMPAIGN_STATS_COLLECTION);

    const session = await getSessionServer();
    const suid = session?.suid ?? 0;
    const token = session?.accessToken;

    let campaignROI: any = null;
    let waCampaign: any = waCampaignFromBody ?? null;

    if (roiId) {
      campaignROI = await roiCollection.findOne({
        _id: new ObjectId(roiId),
      });

      if (!campaignROI) {
        return NextResponse.json(
          { error: "Invalid roiId" },
          { status: 404 }
        );
      }
    }

    if (!waCampaign && (campaignROI?.campId || campId)) {
      const waRes = await fetch(
        `${AppLinks.baseApiUrl}/web/v2/biz/${campaignROI?.bizId ?? bizId}/campaigns/${campaignROI?.campId ?? campId}/info`,
        {
          headers: token
            ? { Authorization: secret, Token: token }
            : { Authorization: secret },
        }
      );

      waCampaign = waRes.ok ? await waRes.json() : null;
    }

    if (!waCampaign) {
      return NextResponse.json(
        { error: "Campaign not found" },
        { status: 404 }
      );
    }

    const now = new Date();

    if (!campaignROI) {
      const insertRes = await roiCollection.insertOne({
        bizId,
        campId: waCampaign.campId,
        custId: waCampaign.custId,
        type: waCampaign.type,
        channel: waCampaign.channel,
        code: waCampaign.campCode,
        offerId: waCampaign.offerId ?? null,
        couponCode: waCampaign.couponCode ?? "",
        status: CampaignROIStatus.VIEWED,
        createdBy: suid,
        createdOn: now,
        updatedOn: null,
      });

      campaignROI = {
        _id: insertRes.insertedId,
        bizId,
        campId: waCampaign.campId,
        custId: 0,
        status: CampaignROIStatus.VIEWED,
      };

      await statsCollection.updateOne(
        { bizId, campId: waCampaign.campId },
        {
          $inc: { viewCount: 1, clickedCount: 1 },
          $set: { updatedOn: now },
        },
        { upsert: true }
      );
    }

    if (campaignROI.status === CampaignROIStatus.VIEWED) {
      await statsCollection.updateOne(
        { bizId, campId: waCampaign.campId },
        {
          $inc: { viewCount: -1, preBookCount: 1 },
          $set: { updatedOn: now },
        }
      );

      if (campaignROI.custId <= 0 && waCampaign.custId > 0) {
          campaignROI.custId = waCampaign.custId;
      }

      await roiCollection.updateOne(
        { _id: campaignROI._id },
        {
          $set: {
            status: CampaignROIStatus.PRE_BOOK,
            custId: campaignROI.custId,
            updatedBy: suid,
            updatedOn: now,
          },
        }
      );
    }

    return NextResponse.json({
      roiId: campaignROI._id.toHexString()
    });
  } catch (error) {
    console.error("Pre-book error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
