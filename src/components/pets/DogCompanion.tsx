"use client";

import type { MiniPetProps } from "./types";
import { lerp } from "./types";

/**
 * 像素风迷你狗（坐姿）
 * 16×16 像素网格，用 <rect> 方块绘制
 * 坐姿：大头 + 圆润身体 + 尾巴翘起 + 前爪
 * 动态效果：身体微弹 + 尾巴摇摆，速度随健康度变化
 */
export default function DogCompanion({ health, size = 40 }: MiniPetProps) {
  const isSleeping = health < 0;
  const h = isSleeping ? 0.5 : Math.max(0, Math.min(1, health));
  const isDead = h < 0.12;

  const body = "#f5d0a9";
  const dark = "#c8956c";
  const belly = "#fae8d0";
  const eye = "#1e1b4b";
  const nose = "#1a1a1a";
  const blush = "#fca5a5";
  const tear = "#60a5fa";
  const tongue = "#f87171";

  const showHappy = h >= 0.65;
  const showSad = h < 0.3 && !isDead;
  const showBlush = h >= 0.5;
  const showTongue = h >= 0.75;
  const showDead = isDead;

  // 动画速度
  const bobDur = lerp(3, 1, h).toFixed(1);
  const wagDur = lerp(2.5, 0.8, h).toFixed(1);
  const bobAmp = lerp(0.3, 1, h).toFixed(1);
  const wagAmp = lerp(2, 6, h).toFixed(0);

  if (isSleeping) {
    return (
      <svg viewBox="0 0 16 16" width={size} height={size} className="select-none"
        style={{ imageRendering: "pixelated" as React.CSSProperties["imageRendering"] }}>
        {/* 身体 */}
        <rect x={3} y={8} width={10} height={4} fill={body} />
        <rect x={2} y={9} width={1} height={2} fill={body} />
        <rect x={13} y={9} width={1} height={2} fill={body} />
        <rect x={5} y={9} width={6} height={2} fill={belly} opacity={0.6} />
        {/* 头 */}
        <rect x={9} y={5} width={4} height={3} fill={body} />
        <rect x={8} y={6} width={1} height={1} fill={body} />
        {/* 耷拉耳朵 */}
        <rect x={8} y={5} width={1} height={3} fill={dark} />
        <rect x={13} y={5} width={1} height={3} fill={dark} />
        {/* 闭眼 */}
        <rect x={10} y={6} width={2} height={1} fill={dark} opacity={0.5} />
        <rect x={12} y={7} width={1} height={1} fill={nose} />
        {/* 尾巴 */}
        <rect x={1} y={8} width={2} height={1} fill={body} />
        {/* Zzz */}
        <rect x={14} y={3} width={1} height={1} fill="#737373" opacity={0.4}>
          <animate attributeName="opacity" values="0.4;0.1;0.4" dur="3s" repeatCount="indefinite" />
        </rect>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 16 16" width={size} height={size} className="select-none"
      style={{ imageRendering: "pixelated" as React.CSSProperties["imageRendering"] }}>

      {/* 身体微弹动画 */}
      <g>
        <animateTransform attributeName="transform" type="translate"
          values={`0,0;0,${bobAmp};0,0`} dur={`${bobDur}s`} repeatCount="indefinite" />

        {/* === 耳朵 === */}
        {showHappy ? (
          <>
            <rect x={3} y={0} width={2} height={2} fill={dark} />
            <rect x={10} y={0} width={2} height={2} fill={dark} />
            <rect x={3} y={0} width={1} height={1} fill={blush} opacity={0.3} />
            <rect x={11} y={0} width={1} height={1} fill={blush} opacity={0.3} />
          </>
        ) : (
          <>
            <rect x={3} y={1} width={2} height={3} fill={dark} />
            <rect x={10} y={1} width={2} height={3} fill={dark} />
          </>
        )}

        {/* === 头 === */}
        <rect x={4} y={2} width={8} height={4} fill={body} />
        <rect x={5} y={1} width={6} height={1} fill={body} />
        <rect x={6} y={5} width={4} height={1} fill={belly} opacity={0.5} />

        {/* === 眼睛 === */}
        {showDead ? (
          <>
            <rect x={5} y={3} width={1} height={1} fill={eye} />
            <rect x={6} y={4} width={1} height={1} fill={eye} />
            <rect x={6} y={3} width={1} height={1} fill={eye} />
            <rect x={5} y={4} width={1} height={1} fill={eye} />
            <rect x={9} y={3} width={1} height={1} fill={eye} />
            <rect x={10} y={4} width={1} height={1} fill={eye} />
            <rect x={10} y={3} width={1} height={1} fill={eye} />
            <rect x={9} y={4} width={1} height={1} fill={eye} />
          </>
        ) : showHappy ? (
          <>
            <rect x={5} y={4} width={2} height={1} fill={eye} />
            <rect x={9} y={4} width={2} height={1} fill={eye} />
          </>
        ) : (
          <>
            <rect x={5} y={3} width={2} height={2} fill={eye} />
            <rect x={6} y={3} width={1} height={1} fill="white" opacity={0.8} />
            <rect x={9} y={3} width={2} height={2} fill={eye} />
            <rect x={10} y={3} width={1} height={1} fill="white" opacity={0.8} />
          </>
        )}

        {/* 鼻子 */}
        <rect x={7} y={5} width={2} height={1} fill={nose} />

        {/* === 身体 === */}
        <rect x={3} y={7} width={10} height={4} fill={body} />
        <rect x={2} y={8} width={1} height={2} fill={body} />
        <rect x={13} y={8} width={1} height={2} fill={body} />
        <rect x={5} y={8} width={6} height={2} fill={belly} opacity={0.6} />

        {/* === 前爪 === */}
        <rect x={5} y={11} width={2} height={1} fill={body} />
        <rect x={9} y={11} width={2} height={1} fill={body} />
        <rect x={5} y={11} width={2} height={1} fill={belly} opacity={0.3} />
        <rect x={9} y={11} width={2} height={1} fill={belly} opacity={0.3} />

        {/* 项圈 */}
        <rect x={5} y={7} width={6} height={1} fill="#3b82f6" opacity={0.6} />

        {/* === 嘴巴 === */}
        {showDead ? (
          <rect x={7} y={7} width={2} height={1} fill={tongue} opacity={0.6} />
        ) : showHappy ? (
          <>
            <rect x={6} y={6} width={1} height={1} fill={dark} opacity={0.5} />
            <rect x={9} y={6} width={1} height={1} fill={dark} opacity={0.5} />
            {showTongue && (
              <rect x={7} y={7} width={2} height={1} fill={tongue} opacity={0.7}>
                <animate attributeName="height" values="1;2;1" dur="1.5s" repeatCount="indefinite" />
              </rect>
            )}
          </>
        ) : showSad ? (
          <rect x={6} y={6} width={4} height={1} fill={dark} opacity={0.4} />
        ) : (
          <rect x={7} y={6} width={2} height={1} fill={dark} opacity={0.3} />
        )}

        {/* 泪滴 */}
        {showSad && (
          <>
            <rect x={4} y={5} width={1} height={2} fill={tear} opacity={0.5}>
              <animate attributeName="opacity" values="0.5;0.1;0.5" dur="1.5s" repeatCount="indefinite" />
            </rect>
            <rect x={11} y={5} width={1} height={2} fill={tear} opacity={0.5}>
              <animate attributeName="opacity" values="0.5;0.1;0.5" dur="1.5s" begin="0.3s" repeatCount="indefinite" />
            </rect>
          </>
        )}

        {/* 腮红 */}
        {showBlush && (
          <>
            <rect x={4} y={5} width={1} height={1} fill={blush} opacity={0.4} />
            <rect x={11} y={5} width={1} height={1} fill={blush} opacity={0.4} />
          </>
        )}
      </g>

      {/* 尾巴摇摆（右侧翘起，以尾根为轴心） */}
      {!showDead && (
        <g>
          <animateTransform attributeName="transform" type="rotate"
            values={`${wagAmp} 13 7;-${wagAmp} 13 7;${wagAmp} 13 7`}
            dur={`${wagDur}s`} repeatCount="indefinite" />
          <rect x={13} y={6} width={2} height={1} fill={body} />
          <rect x={14} y={4} width={1} height={3} fill={body} />
          <rect x={13} y={4} width={2} height={1} fill={body} />
        </g>
      )}
    </svg>
  );
}
