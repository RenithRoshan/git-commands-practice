import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";

export async function GET(req: NextRequest) {
  try {
    const db = await getDb();
    const collection = db.collection("dayCampaignReport");

    const { searchParams } = new URL(req.url);

    const bizIdParam = searchParams.get("bizId");
    const campIdsParam = searchParams.get("campIds");

    if (!bizIdParam || !campIdsParam) {
      return NextResponse.json([]);
    }

    const bizId = parseInt(bizIdParam, 10);
    const campIds = campIdsParam.split(",").map((id) => parseInt(id, 10));

    const reports = await collection
      .find({
        bizId: bizId,
        campId: { $in: campIds },
        rowStatus: 10,
      })
      .toArray();

    return NextResponse.json(reports);
  } catch (error) {
    console.error("Error fetching day campaign reports:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
