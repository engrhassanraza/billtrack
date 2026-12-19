import { Zap, Flame, Droplets, Wifi } from "lucide-react";
import type { Utility } from "@/lib/types";

export const UTILITY_COLOR: Record<Utility, { fg: string; bg: string }> = {
  electricity: { fg: "#b7791f", bg: "#fdf1da" },
  gas: { fg: "#c2512d", bg: "#fde8e0" },
  water: { fg: "#1f78a8", bg: "#dcedf6" },
  internet: { fg: "#5a49c9", bg: "#e8e5fb" },
};

const ICON = { electricity: Zap, gas: Flame, water: Droplets, internet: Wifi } as const;

export function UtilityIcon({ utility, size = 40 }: { utility: Utility; size?: number }) {
  const Icon = ICON[utility];
  const { fg, bg } = UTILITY_COLOR[utility];
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size, background: bg, color: fg, borderRadius: size * 0.3 }}
    >
      <Icon size={size * 0.5} strokeWidth={2.2} />
    </span>
  );
}
