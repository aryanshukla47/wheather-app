"use client";

import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { MapPin, Search, Star } from "lucide-react";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WeatherCard } from "@/components/weather/weather-card";
import { WeatherSkeleton } from "@/components/weather/weather-skeleton";

type WeatherResponse = {
  current: any;
  forecast: any;
};

export function WeatherDashboard() {
  const [query, setQuery] = useState("Tokyo");
  const [data, setData] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState("clouds");

  const loadWeather = async (search: string) => {
    setLoading(true);
    const res = await fetch(`/api/weather?city=${encodeURIComponent(search)}`);
    const payload = await res.json();
    setData(payload);
    setLoading(false);

    const condition = payload?.current?.weather?.[0]?.main;
    const themeRes = await fetch(`/api/theme?condition=${condition}`);
    const themeData = await themeRes.json();
    setTheme(themeData.theme);
  };

  useEffect(() => {
    loadWeather(query);
  }, []);

  const daily = useMemo(() => {
    if (!data?.forecast?.list) return [];
    const map = new Map<string, any>();
    for (const item of data.forecast.list) {
      const day = item.dt_txt.split(" ")[0];
      if (!map.has(day)) map.set(day, item);
      if (map.size >= 5) break;
    }
    return Array.from(map.values());
  }, [data]);

  const detectLocation = () => {
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      setLoading(true);
      const res = await fetch(`/api/weather?lat=${coords.latitude}&lon=${coords.longitude}`);
      const payload = await res.json();
      setData(payload);
      setLoading(false);
    });
  };

  const saveFavorite = async () => {
    if (!data?.current?.name) return;
    await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ city: data.current.name, country: data.current.sys?.country })
    });
  };

  return (
    <main className={`weather-bg ${theme} min-h-screen p-4 md:p-8`}>
      <section className="mx-auto max-w-6xl space-y-6">
        <div className="glass flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
          <div className="flex w-full items-center gap-2 md:max-w-xl">
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search city" />
            <Button onClick={() => loadWeather(query)}><Search className="size-4" /></Button>
            <Button variant="ghost" onClick={detectLocation}><MapPin className="size-4" /></Button>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={saveFavorite}><Star className="mr-1 size-4" /> Favorite</Button>
            <Button variant="ghost" onClick={() => signOut({ callbackUrl: "/auth/login" })}>Logout</Button>
          </div>
        </div>

        {loading || !data ? (
          <WeatherSkeleton />
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <WeatherCard label="Temperature" value={`${Math.round(data.current.main.temp)}°C`} />
              <WeatherCard label="Condition" value={data.current.weather[0].description} />
              <WeatherCard label="Humidity" value={`${data.current.main.humidity}%`} />
              <WeatherCard label="Wind" value={`${data.current.wind.speed} m/s`} />
              <WeatherCard label="Sunrise" value={format(new Date(data.current.sys.sunrise * 1000), "p")} />
              <WeatherCard label="Sunset" value={format(new Date(data.current.sys.sunset * 1000), "p")} />
            </div>

            <div className="glass p-4">
              <h2 className="mb-3 text-lg font-semibold">5-Day Forecast</h2>
              <div className="grid gap-3 md:grid-cols-5">
                {daily.map((item: any) => (
                  <div key={item.dt} className="rounded-xl border border-white/10 bg-black/20 p-3 text-center">
                    <p className="text-sm">{format(new Date(item.dt * 1000), "EEE")}</p>
                    <img
                      className="mx-auto"
                      src={`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`}
                      alt={item.weather[0].description}
                    />
                    <p className="text-sm">{Math.round(item.main.temp)}°C</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </section>
    </main>
  );
}
