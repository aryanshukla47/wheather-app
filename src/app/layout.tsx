import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/layout/providers";

export const metadata: Metadata = {
  title: "Aether Weather | Smart Forecasting",
  description: "Immersive authenticated weather intelligence with real-time forecasts.",
  keywords: ["weather", "forecast", "nextjs", "dashboard", "openweather"],
  openGraph: {
    title: "Aether Weather",
    description: "A premium weather dashboard with authentication and favorites."
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
