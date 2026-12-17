import { NextResponse } from "next/server";
import { getAccessTokenServer } from "@/lib/auth/server-only";

/**
 * Returns the current access token so the client can pass it in the
 * STOMP CONNECT Authorization header for WebSocket auth.
 * Secured by the HTTP-only access-token cookie.
 */
export async function GET() {
  const token = await getAccessTokenServer();
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ token });
}
