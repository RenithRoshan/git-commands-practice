import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { HomeViewModel } from "@/types/HomeViewModel";

export const runtime = "nodejs";

export async function GET() {
  const t0 = performance.now();

  const db = await getDb();
  const t1 = performance.now();

  const doc = await db
    .collection<HomeViewModel>("bizProfileHome")
    .findOne({ _id: "home" });

  const t2 = performance.now();

  // if (!doc) {
  //   const res404 = NextResponse.json({ error: "Failed to fetch home data" }, { status: 404 });
  //   res404.headers.set("Server-Timing", `conn;dur=${(t1 - t0).toFixed(1)},db;dur=${(t2 - t1).toFixed(1)}`);
  //   return res404;
  // }
  
   if (!doc) {
  const res = NextResponse.json(null);
  res.headers.set(
    "Server-Timing",
    `conn;dur=${(t1 - t0).toFixed(1)},db;dur=${(t2 - t1).toFixed(1)}`
  );
  return res;
}

  const res = NextResponse.json(doc);

  const t3 = performance.now();

  // Show timings in DevTools → Timing
  res.headers.set("Server-Timing", `conn;dur=${(t1 - t0).toFixed(1)},db;dur=${(t2 - t1).toFixed(1)},toJson;dur=${(t3 - t2).toFixed(1)}`);
  return res;
}
