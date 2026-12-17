import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { InitiateGatewayPaymentRequest } from "@/types/PaymentDto";
import { withAuth, AuthSession } from "@/lib/auth/withAuth";

const handler = async (session: AuthSession | null, req: NextRequest) => {
  try {
    if (!session?.accessToken) {
      return NextResponse.json(
        {
          code: "unauthorized",
          message: "You must be logged in to make a payment",
          severity: "E",
          params: [],
        },
        { status: 401 },
      );
    }

    const body = (await req.json()) as InitiateGatewayPaymentRequest;

    if (!body.billHash) {
      return NextResponse.json(
        {
          code: "validation_error",
          message: "Missing required field: billHash",
          severity: "E",
          params: [],
        },
        { status: 400 },
      );
    }

    // /api/** backend routes authenticate via a Bearer access token, unlike
    // /web/v2/** which uses Authorization: clientId:secret + a separate Token header.
    const url = `${AppLinks.baseApiUrl}/api/payment/gateway/initiate`;

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.accessToken}`,
    };

    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      credentials: "include",
      cache: "no-store",
    });

    const text = await res.text();
    let data;

    try {
      data = JSON.parse(text);
    } catch {
      return NextResponse.json(
        {
          code: "invalid_response",
          message: "Invalid response from payment service",
          severity: "E",
          params: [],
        },
        { status: 500 },
      );
    }

    if (!res.ok) {
      return NextResponse.json(data, { status: res.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Payment initiate API error:", error);
    return NextResponse.json(
      {
        code: "network_error",
        message: "Failed to connect to payment service",
        severity: "E",
        params: [],
      },
      { status: 503 },
    );
  }
};

export const POST = withAuth(handler);
