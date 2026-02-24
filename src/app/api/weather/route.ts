import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";

const weatherCache = new Map<string, { data: unknown; expiresAt: number }>();

export async function GET(req: NextRequest) {
  const city = req.nextUrl.searchParams.get("city");
  const lat = req.nextUrl.searchParams.get("lat");
  const lon = req.nextUrl.searchParams.get("lon");

  if (!city && (!lat || !lon)) {
    return NextResponse.json({ error: "Provide city or coordinates" }, { status: 400 });
  }

  const key = city ?? `${lat},${lon}`;
  const limit = rateLimit(`${req.ip ?? "anon"}:${key}`, 20, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const cached = weatherCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(cached.data);
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Missing API key" }, { status: 500 });

  const search = city
    ? `q=${encodeURIComponent(city)}`
    : `lat=${encodeURIComponent(lat!)}&lon=${encodeURIComponent(lon!)}`;

  const [currentRes, forecastRes] = await Promise.all([
    fetch(`https://api.openweathermap.org/data/2.5/weather?${search}&units=metric&appid=${apiKey}`, { next: { revalidate: 300 } }),
    fetch(`https://api.openweathermap.org/data/2.5/forecast?${search}&units=metric&appid=${apiKey}`, { next: { revalidate: 300 } })
  ]);

  if (!currentRes.ok || !forecastRes.ok) {
    return NextResponse.json({ error: "Unable to fetch weather" }, { status: 502 });
  }

  const payload = {
    current: await currentRes.json(),
    forecast: await forecastRes.json()
  };

  weatherCache.set(key, { data: payload, expiresAt: Date.now() + 1000 * 60 * 5 });
  return NextResponse.json(payload);
}
