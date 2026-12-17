import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";

export const runtime = "nodejs";

export async function DELETE(req: Request, context: any) {
  const params = await context.params;
  const slug = params?.slug;

  if (!slug) {
    return NextResponse.json({ error: "Slug is required" }, { status: 400 });
  }

  const db = await getDb();

  const result = await db
    .collection("bizProfile")
    .deleteOne({ _id: slug });

  if (result.deletedCount === 0) {
    return NextResponse.json(
      { error: "Business profile not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, deleted: slug });
}
