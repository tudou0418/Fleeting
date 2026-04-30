"use client";

import type { MiniPetProps } from "./types";
import { lerp } from "./types";

/**
 * 像素风迷你植物
 * 16×16 像素网格，用 <rect> 方块绘制
 * 动态效果：茎叶摇曳，幅度随健康度变化
 */
export default function PlantCompanion({ health, size = 40 }: MiniPetProps) {
  const isSleeping = health < 0;
  const h = isSleeping ? 0.5 : Math.max(0, Math.min(1, health));
  const isDead = h < 0.12;

  // 颜色
  const pot = "#a0714d";
  const potDark = "#7c5535";
  const soil = "#5c3d2e";
  const leafGreen = h >= 0.3 ? "#4ade80" : h >= 0.12 ? "#a3a832" : "#8B6914";
  const stemGreen = h >= 0.3 ? "#22c55e" : h >= 0.12 ? "#7a7d1a" : "#5c4033";
  const flower1 = "#f472b6";
  const flower2 = "#fb923c";
  const flowerCenter = "#fbbf24";

  const showFlower = h >= 0.6 && !isDead;
  const showLeaves = h >= 0.2 && !isDead;
  const showDead = isDead && !isSleeping;
  const showSleeping = isSleeping;

  if (showSleeping) {
    // 种子态
    return (
      <svg
        viewBox="0 0 16 16"
        width={size}
        height={size}
        className="select-none"
        style={{ imageRendering: "pixelated" as React.CSSProperties["imageRendering"] }}
      >
        {/* 花盆 */}
        <rect x={4} y={10} width={8} height={1} fill={potDark} />
        <rect x={5} y={11} width={6} height={4} fill={pot} />
        <rect x={4} y={15} width={8} height={1} fill={potDark} />
        {/* 土壤 */}
        <rect x={5} y={10} width={6} height={1} fill={soil} />
        {/* 种子 */}
        <rect x={7} y={9} width={2} height={1} fill="#8B6914" />
        {/* 小芽 */}
        <rect x={7} y={8} width={1} height={1} fill="#4ade80" opacity={0.5}>
          <animate attributeName="opacity" values="0.3;0.6;0.3" dur="3s" repeatCount="indefinite" />
        </rect>
        {/* Zzz */}
        <rect x={11} y={7} width={1} height={1} fill="#737373" opacity={0.4}>
          <animate attributeName="opacity" values="0.4;0.1;0.4" dur="3s" repeatCount="indefinite" />
        </rect>
      </svg>
    );
  }

  // 茎高随健康度变化
  const stemHeight = Math.round(lerp(2, 6, h));
  const stemTop = 9 - stemHeight;

  // 摇曳动画参数：越健康幅度越大、速度越快
  const swayAmp = lerp(1, 4, h).toFixed(1);
  const swayDur = lerp(4, 2, h).toFixed(1);

  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      className="select-none"
      style={{ imageRendering: "pixelated" as React.CSSProperties["imageRendering"] }}
    >
      {/* === 花盆（静止不动） === */}
      <rect x={4} y={10} width={8} height={1} fill={potDark} />
      <rect x={5} y={11} width={6} height={4} fill={pot} />
      <rect x={4} y={15} width={8} height={1} fill={potDark} />
      {/* 土壤 */}
      <rect x={5} y={10} width={6} height={1} fill={soil} />

      {showDead ? (
        // 枯萎态（无摇曳）
        <>
          <rect x={7} y={7} width={1} height={3} fill="#5c4033" />
          <rect x={8} y={6} width={1} height={1} fill="#5c4033" />
          <rect x={6} y={6} width={1} height={1} fill="#5c4033" opacity={0.5} />
        </>
      ) : (
        // 茎叶摇曳动画（以土壤中心为轴心）
        <g>
          <animateTransform attributeName="transform" type="rotate"
            values={`${swayAmp} 8 10;-${swayAmp} 8 10;${swayAmp} 8 10`}
            dur={`${swayDur}s`} repeatCount="indefinite" />

          {/* === 茎 === */}
          <rect x={7} y={stemTop} width={1} height={stemHeight} fill={stemGreen} />
          {h >= 0.5 && <rect x={7} y={stemTop} width={1} height={1} fill={stemGreen} />}

          {/* === 叶片 === */}
          {showLeaves && (
            <>
              <rect x={5} y={stemTop + 2} width={2} height={1} fill={leafGreen} />
              <rect x={4} y={stemTop + 1} width={1} height={1} fill={leafGreen} opacity={0.7} />
              <rect x={9} y={stemTop + 3} width={2} height={1} fill={leafGreen} />
              <rect x={11} y={stemTop + 2} width={1} height={1} fill={leafGreen} opacity={0.7} />
            </>
          )}

          {/* 顶部额外叶子 */}
          {h >= 0.5 && (
            <>
              <rect x={5} y={stemTop + 1} width={2} height={1} fill={leafGreen} opacity={0.6} />
              <rect x={9} y={stemTop + 1} width={2} height={1} fill={leafGreen} opacity={0.6} />
            </>
          )}

          {/* === 花 === */}
          {showFlower && (
            <>
              <rect x={6} y={stemTop - 1} width={1} height={1} fill={flower1} />
              <rect x={8} y={stemTop - 1} width={1} height={1} fill={flower2} />
              <rect x={7} y={stemTop - 2} width={1} height={1} fill={flower1} opacity={0.8} />
              <rect x={7} y={stemTop - 1} width={1} height={1} fill={flowerCenter} />
              {h >= 0.85 && (
                <>
                  <rect x={5} y={stemTop} width={1} height={1} fill={flower2} opacity={0.6} />
                  <rect x={9} y={stemTop} width={1} height={1} fill={flower1} opacity={0.6} />
                </>
              )}
            </>
          )}

          {/* 水滴（不健康时） */}
          {h < 0.5 && h >= 0.12 && (
            <rect x={11} y={8} width={1} height={1} fill="#60a5fa" opacity={0.4}>
              <animate attributeName="opacity" values="0.4;0.1;0.4" dur="2s" repeatCount="indefinite" />
            </rect>
          )}
        </g>
      )}
    </svg>
  );
}
