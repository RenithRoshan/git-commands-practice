import { NextRequest, NextResponse } from "next/server";
import { runUserActionsIncremental } from "@/lib/analytics/runUserActionsIncremental";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const bizId = Number(body?.bizId ?? 0);

    const result = await runUserActionsIncremental(bizId);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (err) {
    console.error("Regenerate error:", err);
    return NextResponse.json(
      { error: "Failed to regenerate analytics" },
      { status: 500 }
    );
  }
}
