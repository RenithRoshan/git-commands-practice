import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";

const COLLECTION = "campaignROI";

export async function GET(req: NextRequest) {
  try {
    const params = req.nextUrl.searchParams;

    const bizId = params.get("bizId");
    if (!bizId) {
      return NextResponse.json({ error: "bizId is required" }, { status: 400 });
    }

    const campIds = params.get("campIds")?.split(",").filter(Boolean);
    const offerId = params.get("offerId");
    const campCode = params.get("campCode");
    const status = params.get("status");
    const channel = params.get("channel");
    const type = params.get("type");
    const transPeriodStart = params.get("transPeriodStart");
    const transPeriodEnd = params.get("transPeriodEnd");
    const pageNo = Number(params.get("pageNo") ?? 0);
    const pageSize = Number(params.get("pageSize") ?? 20);

    const match: any = { bizId: Number(bizId) };

    if (campIds?.length) {
      match.campId = { $in: campIds.map(Number) };
    }

    if (offerId) match.offerId = Number(offerId);

    if (campCode) {
      match.code = { $in: campCode.split(",").map((c) => c.trim()) };
    }

    if (status) {
      match.status = { $in: status.split(",").map((s) => s.trim()) };
    }

    if (channel) {
      match.channel = { $in: channel.split(",").map((c) => c.trim()) };
    }

    if (type) {
      match.type = { $in: type.split(",").map((t) => t.trim()) };
    }

    if (transPeriodStart && transPeriodEnd) {
      match.createdOn = {
        $gte: new Date(transPeriodStart),
        $lte: new Date(transPeriodEnd),
      };
    }

    const db = await getDb();

    const [result] = await db.collection(COLLECTION)
      .aggregate([
        { $match: match },
        { $sort: { createdOn: -1 } },
        {
          $facet: {
            records: [
              { $skip: pageNo * pageSize },
              { $limit: pageSize },
              {
                $project: {
                  _id: 0,
                  custId: 1,
                  custName: { $literal: "" },
                  bookingId: "$tokenId",
                  type: 1,
                  channel: 1,
                  offerId: 1,
                  code: 1,
                  couponCode: 1,
                  status: 1,
                  scheduledTime: 1,
                  createdOn: 1,
                  netAmount: 1,
                },
              },
            ],
            totalCount: [{ $count: "count" }],
          },
        },
      ])
      .toArray();

    const totalRecords = result.totalCount[0]?.count ?? 0;
    const totalPages = pageSize > 0 ? Math.ceil(totalRecords / pageSize) : 0;

    return NextResponse.json({
      totalPages,
      currentPage: pageNo,
      totalRecords,
      records: result.records,
    });
  } catch (e) {
    console.error("Campaign ROI report error:", e);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
