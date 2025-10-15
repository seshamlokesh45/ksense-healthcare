import { NextResponse } from "next/server";

export async function POST() {
  const API_KEY = process.env.API_KEY;
  const BASE_URL = process.env.BASE_URL;

  if (!API_KEY || !BASE_URL) {
    return NextResponse.json({ error: "Missing API key or Base URL" }, { status: 500 });
  }

  // Example payload — you will replace these arrays with your own computed IDs later
  const payload = {
    high_risk_patients: ["DEMO002", "DEMO006", "DEMO007", "DEMO008", "DEMO010"],
    fever_patients: ["DEMO005", "DEMO008", "DEMO009"],
    data_quality_issues: ["DEMO004", "DEMO005", "DEMO007"],
  };

  try {
    const response = await fetch(`${BASE_URL}/submit-assessment`, {
      method: "POST",
      headers: {
        "x-api-key": API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to submit assessment", details: error.message }, { status: 500 });
  }
}
