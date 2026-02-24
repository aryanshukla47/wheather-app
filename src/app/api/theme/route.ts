import { NextRequest, NextResponse } from "next/server";

const map: Record<string, string> = {
  Clear: "sunny",
  Rain: "rain",
  Clouds: "clouds",
  Thunderstorm: "thunder"
};

export async function GET(req: NextRequest) {
  const condition = req.nextUrl.searchParams.get("condition") ?? "Clear";
  return NextResponse.json({ theme: map[condition] ?? "clouds" });
}
