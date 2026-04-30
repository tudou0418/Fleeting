"use client";

import type { MiniPetProps } from "./types";
import { lerp } from "./types";

/**
 * 迷你数字指示器
 * 显示健康度百分比，颜色随健康度变化
 * 动态效果：呼吸脉冲，速度随健康度变化
 */
export default function NumberCompanion({ health, size = 40 }: MiniPetProps) {
  const isSleeping = health < 0;
  const h = isSleeping ? 0 : Math.max(0, Math.min(1, health));

  // 健康度色相插值：红(0°) → 黄(50°) → 绿(145°)
  const hue = h <= 0.5
    ? h * 2 * 50
    : 50 + (h - 0.5) * 2 * 95;
  const color = `hsl(${hue}, 80%, 55%)`;

  // 脉冲动画参数
  const pulseDur = lerp(3, 1.5, h).toFixed(1);
  const pulseScale = lerp(1.03, 1.12, h).toFixed(2);

  return (
    <div
      className="flex items-center justify-center select-none"
      style={{ width: size, height: size }}
    >
      {isSleeping ? (
        <span className="text-xs font-mono font-bold text-neutral-600">—</span>
      ) : (
        <span
          className="text-xs font-mono font-bold tabular-nums inline-block"
          style={{
            color,
            animation: `numberPulse ${pulseDur}s ease-in-out infinite`,
          }}
        >
          {(h * 100).toFixed(0)}%
        </span>
      )}
    </div>
  );
}
