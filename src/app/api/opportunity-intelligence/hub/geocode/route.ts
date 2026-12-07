import { NextRequest, NextResponse } from "next/server";
import { isFloridaZip } from "@/lib/florida-geo";

type PostalPlace = {
  latitude?: string;
  longitude?: string;
  "place name"?: string;
  "state abbreviation"?: string;
};

type PostalLookup = {
  places?: PostalPlace[];
};

export async function GET(request: NextRequest) {
  const zip = request.nextUrl.searchParams.get("zip")?.trim() || "";
  if (!/^\d{5}$/.test(zip) || !isFloridaZip(zip)) {
    return NextResponse.json({ ok: false, error: "Enter a valid 5-digit Florida ZIP code." }, { status: 400 });
  }

  try {
    const response = await fetch(`https://api.zippopotam.us/us/${zip}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 * 60 * 24 * 30 },
      signal: AbortSignal.timeout(5_000),
    });

    if (response.status === 404) {
      return NextResponse.json({ ok: false, error: `ZIP ${zip} was not found.` }, { status: 404 });
    }
    if (!response.ok) throw new Error(`Postal lookup returned ${response.status}`);

    const payload = await response.json() as PostalLookup;
    const place = payload.places?.find((item) => item["state abbreviation"] === "FL") || payload.places?.[0];
    const latitude = Number(place?.latitude);
    const longitude = Number(place?.longitude);
    if (!place || place["state abbreviation"] !== "FL" || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return NextResponse.json({ ok: false, error: `ZIP ${zip} is not a mapped Florida ZIP code.` }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      location: {
        zip,
        label: `${zip} · ${place["place name"] || "Florida"}, FL`,
        placeName: place["place name"] || null,
        latitude,
        longitude,
      },
    });
  } catch (error) {
    console.error("Florida ZIP geocode failed", error);
    return NextResponse.json({ ok: false, error: "ZIP location lookup is temporarily unavailable." }, { status: 502 });
  }
}
