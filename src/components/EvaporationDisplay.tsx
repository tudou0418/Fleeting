// src/components/EvaporationDisplay.tsx

"use client";

import { TrendingDown } from "lucide-react";
import { RegionConfig } from "@/types";
import { decomposeToAnchors, formatAnchors } from "@/lib/anchors";

interface EvaporationDisplayProps {
  evaporatedAmount: number;
  regionConfig: RegionConfig;
  pulsing?: boolean;
}

export default function EvaporationDisplay({
  evaporatedAmount,
  regionConfig,
  pulsing = false,
}: EvaporationDisplayProps) {
  const decomposed = decomposeToAnchors(
    evaporatedAmount,
    regionConfig.anchors
  );

  // 金额不足以匹配任何锚点时，不显示（避免误导性暗示）
  if (decomposed.length === 0) return null;

  return (
    <p
      className={`text-xs font-mono text-red-500 flex items-center gap-1 mt-1 ${
        pulsing ? "animate-bounce-in" : ""
      }`}
    >
      <TrendingDown className="w-3 h-3 flex-shrink-0" />
      <span>≈ {formatAnchors(decomposed)}</span>
    </p>
  );
}
