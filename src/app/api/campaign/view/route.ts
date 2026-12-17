import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { BizInfo } from "@/types/BizInfo";
import AppLinks from "@/lib/config/AppLinks";
import { getSessionServer } from "@/lib/auth/server-only";
import { CampOfferInfo } from "@/types/CampaignProps";
import { CampaignROIStatus } from "@/enums/CampaignROIStatus";
import { ObjectId } from "mongodb";

const CAMPAIGN_ROI_COLLECTION = "campaignROI";
const CAMPAIGN_STATS_COLLECTION = "campaignStats";
const BIZ_PROFILE_COLLECTION = "bizProfile";

const secret = process.env.NEXT_PUBLIC_SECRET!;

export async function POST(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;

    const slug = searchParams.get("slug");
    const campIdParam = searchParams.get("campId");

    if (!slug || !campIdParam) {
      return NextResponse.json(
        { error: "slug and campId are required" },
        { status: 400 }
      );
    }

    const campId = Number(campIdParam);
    const latitudeParam = searchParams.get("latitude");
    const longitudeParam = searchParams.get("longitude");
    const offerDetailsParam = searchParams.get("od");

    const latitude = latitudeParam ? Number(latitudeParam) : undefined;
    const longitude = longitudeParam ? Number(longitudeParam) : undefined;
    const offerDetails = offerDetailsParam === "true";

    const roiId = searchParams.get("roiId");

    const body = await req.json().catch(() => ({}));
    let { waCampaign } = body;

    const db = await getDb();
    const roiCollection = db.collection(CAMPAIGN_ROI_COLLECTION);
    const statsCollection = db.collection(CAMPAIGN_STATS_COLLECTION);
    const bizProfileCollection = db.collection<BizInfo>(BIZ_PROFILE_COLLECTION);

    const bizRes = await bizProfileCollection.findOne(
      { _id: slug },
      { projection: { bizId: 1 } }
    );
    const bizId = bizRes?.bizId;
    if (!bizId) {
      return NextResponse.json(
        { error: "Invalid business slug" },
        { status: 404 }
      );
    }

    const session = await getSessionServer();
    const suid = session?.suid ?? 0;
    const currentToken = session?.accessToken;

    if (!waCampaign) {
      const waRes = await fetch(
        `${AppLinks.baseApiUrl}/web/v2/biz/${bizId}/campaigns/${campId}/info`,
        {
          headers: currentToken
            ? {
                Authorization: secret!,
                Token: currentToken,
                "Content-Type": "application/json",
              }
            : {
                Authorization: secret!,
                "Content-Type": "application/json",
              },
        }
      );

      if (!waRes.ok) {
        return NextResponse.json(
          { error: "Invalid campaign ID" },
          { status: 404 }
        );
      }

      waCampaign = await waRes.json();
    }

    const now = new Date();
    let roiObjectId: ObjectId;

    if (roiId) {
      roiObjectId = new ObjectId(roiId);

      await roiCollection.updateOne(
        { _id: roiObjectId },
        {
          $set: {
            status: CampaignROIStatus.VIEWED,
            updatedBy: suid,
            updatedOn: now,
          },
        }
      );

      await statsCollection.updateOne(
        { bizId, campId },
        {
          $inc: { viewCount: 1 },
          $set: { updatedOn: now },
        },
        { upsert: true }
      );
    } else {
      const roiInsert = await roiCollection.insertOne({
        bizId,
        campId: waCampaign.campId,
        custId: waCampaign.custId,
        type: waCampaign.type,
        channel: waCampaign.channel,
        code: waCampaign.campCode,
        offerId: waCampaign.offerId ?? null,
        couponCode: waCampaign.couponCode ?? "",
        status: CampaignROIStatus.VIEWED,
        latitude: latitude ?? null,
        longitude: longitude ?? null,
        createdBy: suid,
        createdOn: now,
        updatedOn: null,
      });

      roiObjectId = roiInsert.insertedId;

      await statsCollection.updateOne(
        { bizId, campId },
        {
          $inc: { clickedCount: 1, viewCount: 1 },
          $set: { updatedOn: now },
        },
        { upsert: true }
      );
    }

    let offerInfo: CampOfferInfo | null = null;

    if (offerDetails && waCampaign.offerId) {
      const offerPipeline = [
        { $unwind: "$offers" },
        { $match: { "offers.id": Number(waCampaign.offerId) } },
        {
          $project: {
            _id: 0,
            itemId: { $ifNull: ["$offers.itemId", 0] },
            header: { $ifNull: ["$offers.header", ""] },
            image: { $ifNull: ["$offers.image", ""] },
            details: { $ifNull: ["$offers.details", ""] },
            offerPrice: "$offers.offerPrice",
            regularPrice: "$offers.regularPrice",
          },
        },
        { $limit: 1 },
      ];

      const offerDocs = await db
        .collection("bizProfile")
        .aggregate<CampOfferInfo>(offerPipeline)
        .toArray();

      offerInfo = offerDocs[0] ?? null;
    }

    return NextResponse.json({
      success: true,
      data: {
        roiId: roiObjectId.toHexString(),
        offerId: waCampaign.offerId ?? 0,
        offerInfo,
      },
    });
  } catch (error) {
    console.error("Campaign view error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
