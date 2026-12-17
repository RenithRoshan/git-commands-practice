import { NextResponse } from "next/server";
import { AuthSession, withAuth } from "@/lib/auth/withAuth";

export const GET = withAuth(async (session: AuthSession | null) => {
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }
  
  return NextResponse.json({
    suid: session.suid,
    name: session.name,
    phone: session.phone,
    avatarUrl: session.avatarUrl,
    email: session.email,
    birthDate: session.birthDate,
    annivDate: session.annivDate,
    gender: session.gender,
  });
});