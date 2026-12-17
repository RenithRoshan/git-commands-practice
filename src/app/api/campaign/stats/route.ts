import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";

const CAMPAIGN_STATS_COLLECTION = "campaignStats";

interface CampaignStatsDto {
  campId: number;
  clickedCount: number;
  viewCount: number;
  preBookCount: number;
  bookedCount: number;
  servedCount: number;
  noShowCount: number;
  totalSales: number;
}

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const bizIdParam = url.searchParams.get("bizId");
    const campIdsParam = url.searchParams.get("campIds");

    if (!bizIdParam || !campIdsParam) {
      return NextResponse.json([]);
    }

    const bizId = parseInt(bizIdParam, 10);
    const campIds = campIdsParam.split(",").map((id) => parseInt(id, 10));

    const db = await getDb();
    const collection = db.collection(CAMPAIGN_STATS_COLLECTION);

    const analyticsList = await collection
      .find({
        bizId,
        campId: { $in: campIds },
      })
      .project({
        _id: 0,
        campId: 1,
        clickedCount: 1,
        viewCount: 1,
        preBookCount: 1,
        bookedCount: 1,
        servedCount: 1,
        noShowCount: 1,
        totalSales: 1,
      })
      .toArray();

    const result: CampaignStatsDto[] = analyticsList.map((item: any) => ({
      campId: item.campId,
      clickedCount: item.clickedCount ?? 0,
      viewCount: item.viewCount ?? 0,
      preBookCount: item.preBookCount ?? 0,
      bookedCount: item.bookedCount ?? 0,
      servedCount: item.servedCount ?? 0,
      noShowCount: item.noShowCount ?? 0,
      totalSales: item.totalSales ?? 0,
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching campaign stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
