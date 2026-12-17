import { NextRequest, NextResponse } from "next/server";

export const GET = async (request: NextRequest) => {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");

  if (!lat || !lng) {
    return NextResponse.json({ error: "Missing lat/lng" }, { status: 400 });
  }

  const latitude = parseFloat(lat);
  const longitude = parseFloat(lng);

  if (isNaN(latitude) || isNaN(longitude)) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=14&addressdetails=1`,
      {
        headers: {
          "User-Agent": "QTick/1.0 (+https://qtick.biz)",
          Referer: "https://qtick.biz",
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const text = await res.text();
      console.error("Nominatim failed:", res.status, text);
      throw new Error(`Nominatim ${res.status}`);
    }

    const data = await res.json();
    console.log(`Nominatim data: ${JSON.stringify(data)}`);

    const address = data.address || {};

    const result = {
      locality: extractLocality(address),

      city: extractCity(address),

      state: address.state || address.state_district || null,

      country: address.country || "India",
      country_code: (address.country_code || "in").toUpperCase(),

      postcode: address.postcode || address.postal_code || null,

      formatted_address: formatAddress(address),

      latitude: parseFloat(data.lat),
      longitude: parseFloat(data.lon),

      raw_address: data.display_name || null,
    };

    if (!result.city) {
      throw new Error("Unable to determine city");
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Reverse geocoding failed:", error);

    return NextResponse.json(
      {
        error: "Location detection failed",
        fallback: true,
        locality: "Unknown Area",
        city: "Chennai",
        state: "Tamil Nadu",
        country: "India",
        country_code: "IN",
        postcode: null,
        formatted_address: "Chennai, Tamil Nadu, India",
        latitude: parseFloat(lat),
        longitude: parseFloat(lng),
      },
      { status: 200 }
    );
  }
};


function extractLocality(address: any): string | null {
  return (
    address.hamlet ||
    address.village ||
    address.locality ||
    address.neighbourhood ||
    address.suburb ||
    address.residential ||
    address.road ||
    null
  );
}


function extractCity(address: any): string {
  return (
    address.county ||
    address.city ||
    address.town ||
    address.municipality ||

    address.state_district ||
    "Unknown City"
  );
}


function formatAddress(address: any): string {
  const parts: string[] = [];

  const locality = extractLocality(address);
  const city = extractCity(address);
  const state = address.state || address.state_district;
  const country = address.country || "India";

  if (locality && locality !== city) {
    parts.push(locality);
  }
  if (city) {
    parts.push(city);
  }
  if (state) {
    parts.push(state);
  }
  if (country) {
    parts.push(country);
  }

  return parts.join(", ");
}

export const dynamic = "force-dynamic";
export const revalidate = 0;