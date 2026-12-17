import { cookies } from "next/headers";
import AppLinks from "@/lib/config/AppLinks";
import { NextResponse } from "next/server";
import { withAuth, AuthSession } from "@/lib/auth/withAuth";
import { COOKIE_OPTIONS, userSessionCookieName } from "@/lib/auth/cookie-options";

export const GET = withAuth(async (session: AuthSession) => {

  if (!session?.accessToken) {
      return NextResponse.json(
        { error: "Unauthorized: No token found" },
        { status: 401 }
      );
    }


  const res = await fetch(`${AppLinks.baseApiUrl}/api/user/profile/mini`, {
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  let user: any = {};

  if (res.ok) {
    user = await res.json();
    console.info("Fresh profile fetched from backend");
  } else {
    console.warn("Backend profile fetch failed, falling back to cached session");
    user = {
      name: session.name,
      avatarUrl: session.avatarUrl,
      phone: session.phone,
      email: session.email,
      userId: "",
      dob: null,
      birthDate: session.birthDate,
      annivDate: session.annivDate,
      gender: session.gender,
      agreeTAndC: 1,
      suid: session.suid,
    };
  }

  const updatedSession = {
    suid: user.suid || session.suid,
    name: user.name || session.name || "",
    phone: user.phone || session.phone || "",
    avatarUrl: user.avatarUrl || session.avatarUrl || "",
    email: user.email || session.email || "",
    birthDate: user.birthDate ?? session.birthDate ?? 0,
    annivDate: user.annivDate ?? session.annivDate ?? 0,
    gender: user.gender || session.gender || "",
    accessToken: session.accessToken,
    dialCode: user.dialCode || (user.phone ? user.phone.slice(0, 2) : ""),
    savedAt: Date.now(),
    appTestUser: user.appTestUser || session.appTestUser || ""
  };

  const cookieStore = await cookies();

  cookieStore.set(userSessionCookieName, JSON.stringify(updatedSession), COOKIE_OPTIONS);

  return NextResponse.json({
    name: updatedSession.name,
    avatarUrl: updatedSession.avatarUrl,
    phone: updatedSession.phone,
    email: updatedSession.email,
    userId: user.userId || "",
    dob: user.dob || null,
    birthDate: updatedSession.birthDate,
    annivDate: updatedSession.annivDate,
    gender: updatedSession.gender,
    agreeTAndC: user.agreeTAndC ?? 1,
    dialCode: updatedSession.dialCode,
    suid: updatedSession.suid,
    appTestUser: updatedSession.appTestUser,
    bizRoles: user.bizRoles
  });
});