// src/app/api/user/profile/mini/route.ts
import { cookies } from "next/headers";
import AppLinks from "@/lib/config/AppLinks";
import { NextResponse } from "next/server";
import { withAuth, AuthSession } from "@/lib/auth/withAuth";
import { COOKIE_OPTIONS, userSessionCookieName } from "@/lib/auth/cookie-options";

export const PUT = withAuth(async (session: AuthSession, request: Request) => {
  const body = await request.json();

  const {
    name,
    avatarUrl,
    phone,
    email,
    userId,
    dob,
    birthDate,
    annivDate,
    gender,
    agreeTAndC,
    suid = session.suid,
  } = body;

  if (!name || !name.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const requestBody = {
    name: name.trim(),
    avatarUrl: avatarUrl || "",
    phone: phone || "",
    email: email || "",
    userId: userId || "",
    dob: dob || null,
    birthDate: birthDate || 0,
    annivDate: annivDate || 0,
    gender: gender || null,
    agreeTAndC: agreeTAndC ?? 1,
    suid,
  };

  console.log("Updating profile →", { suid, name: requestBody.name, email });

  const res = await fetch(`${AppLinks.baseApiUrl}/api/user/profile/mini`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    console.error("Profile update failed:", res.status, errorData);
    return NextResponse.json(
      { error: errorData.message || "Failed to update profile" },
      { status: res.status }
    );
  }

  const updatedProfile = await res.json();
  console.info("Profile updated successfully → suid:", suid);

  const cookieStore = await cookies();
  const freshSession = {
    suid,
    name: requestBody.name,
    phone: requestBody.phone,
    avatarUrl: requestBody.avatarUrl,
    email: requestBody.email,
    birthDate: requestBody.birthDate,
    annivDate: requestBody.annivDate,
    gender: requestBody.gender,
    accessToken: session.accessToken,
    savedAt: Date.now(),
  };

  cookieStore.set(userSessionCookieName, JSON.stringify(freshSession), COOKIE_OPTIONS);

  return NextResponse.json({
    success: true,
    data: updatedProfile,
  });
});