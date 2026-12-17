import { NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { measureApiPerformance } from "@/lib/utils/measureApiPerformance";
import { CreateNewBizPayload } from "@/types/CreateNewBiz";

const secret = process.env.NEXT_PUBLIC_SECRET!;

// export async function POST(request: Request) {
//   return measureApiPerformance("Add Biz", async () => {
//     const url = new URL(request.url);
//     const name = url.searchParams.get("name") || "";
//     const email = url.searchParams.get("email") || "";
//     const message = url.searchParams.get("message") || "";

//     if (!name && !email) {
//       return NextResponse.json({ error: "Missing Required Credentials" }, { status: 400 });
//     }

//     const apiUrl = `${AppLinks.baseApiUrl}/web/v2/add-biz?name=${name}&email=${email}&message=${message}`;

//     const res = await fetch(apiUrl, {
//       method: "POST",
//       headers: {
//         Authorization: secret,
//       },
//     });

//     if (!res.ok) {
//       const error = await res.text();
//       console.error("Add Biz POST failed:", res.status, error);
//       return NextResponse.json(
//         { error: "Failed to Add Biz" },
//         { status: res.status }
//       );
//     }

//     return NextResponse.json({ success: true });
//   });
// }

export async function POST(request: Request) {
  return measureApiPerformance("Add Biz", async () => {
    const body = (await request.json()) as CreateNewBizPayload;

    const apiUrl = `${AppLinks.baseApiUrl}/web/v2/biz`;

    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        Authorization: secret,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Add Biz POST failed:", res.status, data);
      return NextResponse.json(
        { error: "Failed to Add Biz" },
        { status: res.status },
      );
    }

    return NextResponse.json({ success: true, data });
  });
}