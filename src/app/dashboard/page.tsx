import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { WeatherDashboard } from "@/components/weather/weather-dashboard";
import { authOptions } from "@/lib/auth";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/auth/login");

  return <WeatherDashboard />;
}
