import { NextResponse } from "next/server";

export async function GET() {
  const API_KEY = process.env.API_KEY;
  const BASE_URL = process.env.BASE_URL;

  if (!API_KEY || !BASE_URL) {
    return NextResponse.json(
      { error: "Missing API_KEY or BASE_URL" },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(`${BASE_URL}/patients?page=1&limit=10`, {
      method: "GET",
      headers: {
        "x-api-key": API_KEY,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Fetch failed:", errText);
      return NextResponse.json(
        { error: "Failed to fetch data", details: errText },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log("✅ Data fetched successfully:", data);
    return NextResponse.json(data);
  } catch (err: any) {
    console.error("❌ API fetch error:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
