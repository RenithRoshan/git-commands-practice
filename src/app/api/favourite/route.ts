import { NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { withAuth, AuthSession } from "@/lib/auth/withAuth";

export const runtime = "nodejs";
const secret = process.env.NEXT_PUBLIC_SECRET!;

const handleFavourite = async (
  session: AuthSession,
  request: Request,
  method: "POST" | "DELETE"
) => {

if (!session || !session.accessToken) {
    console.warn(" No valid session in favourite handler — likely post-refresh. Client should retry.");
    return NextResponse.json(
      { error: "Session refreshing — please try again" },
      { status: 401 }
    );
  }

  const url = new URL(request.url);
  const slug = url.searchParams.get("slug") || "";
  const offerId = Number(url.searchParams.get("offerId") || 0);

  if (!slug) {
    return NextResponse.json({ error: "Missing slug" }, { status: 400 });
  }

  const apiUrl = `${AppLinks.baseApiUrl}/web/v2/biz/${slug}/fav?offerId=${offerId}`;


  const res = await fetch(apiUrl, {
    method,
    headers: {
      Authorization: secret,
      "Content-Type": "application/json",
      Token: session.accessToken,
    },
  });

  if (!res.ok) {
    const errorText = await res.text();
    console.error(`${method} Favourite failed:`, res.status, errorText);
    return NextResponse.json(
      { error: `Failed to ${method === "POST" ? "save" : "remove"} favourite` },
      { status: res.status }
    );
  }

  return NextResponse.json({ success: true });
};

export const POST = withAuth((session, request) =>
  handleFavourite(session!, request!, "POST")
);

export const DELETE = withAuth((session, request) =>
  handleFavourite(session!, request!, "DELETE")
);