import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";

export function WeatherCard({ label, value }: { label: string; value: string }) {
  return (
    <motion.div whileHover={{ y: -4, rotateX: 4 }} transition={{ duration: 0.2 }}>
      <Card className="min-h-28 bg-gradient-to-b from-white/20 to-white/5">
        <p className="text-xs uppercase tracking-wider text-slate-200/70">{label}</p>
        <p className="mt-3 text-2xl font-semibold">{value}</p>
      </Card>
    </motion.div>
  );
}
