"use client";

import { useEffect, useState, useMemo } from "react";

interface MoneyBurnerProps {
  lostValue: number;
  formatMoney: (v: number) => string;
}

// 飘落的钞票
interface Bill {
  id: number;
  x: number;
  delay: number;
  rotate: number;
  speed: number;
}

// 火花粒子
interface Spark {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  drift: number;
}

export default function MoneyBurner({ lostValue, formatMoney }: MoneyBurnerProps) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const iv = setInterval(() => setTick((t) => t + 1), 1200);
    return () => clearInterval(iv);
  }, []);

  const hasLoss = lostValue > 0;
  const intensity = Math.min(1, Math.max(0, Math.log10(lostValue + 1) / 6));

  // 钞票：从上方飘落，被烧掉
  const bills = useMemo<Bill[]>(() => {
    if (!hasLoss) return [];
    const count = Math.min(5, Math.max(1, Math.ceil(intensity * 5)));
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: 45 + (i - count / 2) * 18 + Math.random() * 10,
      delay: i * 0.15 + Math.random() * 0.2,
      rotate: -15 + Math.random() * 30,
      speed: 1.2 + Math.random() * 0.5,
    }));
  }, [hasLoss, intensity, tick]);

  // 火花：从精灵身上飞出
  const sparks = useMemo<Spark[]>(() => {
    if (!hasLoss) return [];
    const count = Math.floor(3 + intensity * 8);
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: 90 + (Math.random() - 0.5) * 30,
      y: 40 + Math.random() * 20,
      size: 1.5 + Math.random() * 2,
      delay: Math.random() * 1.5,
      drift: (Math.random() - 0.5) * 20,
    }));
  }, [hasLoss, intensity, tick]);

  return (
    <div className="text-right select-none">
      <svg
        viewBox="0 0 180 100"
        className="w-48 h-auto ml-auto mb-1"
        style={{ overflow: "visible" }}
      >
        <defs>
          {/* 火焰渐变 */}
          <radialGradient id="flameCore" cx="50%" cy="80%" r="60%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="50%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#dc2626" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="flameOuter" cx="50%" cy="70%" r="70%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
          </radialGradient>
          {/* 钞票渐变 */}
          <linearGradient id="billGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
        </defs>

        {/* === 飘落的钞票 === */}
        {bills.map((bill) => (
          <g key={`${bill.id}-${tick}`}>
            {/* 钞票主体 */}
            <rect
              x={bill.x}
              y={-12}
              width={12}
              height={8}
              rx={1.5}
              fill="url(#billGrad)"
              stroke="#16a34a"
              strokeWidth={0.5}
              transform={`rotate(${bill.rotate}, ${bill.x + 6}, -8)`}
              opacity={0.9}
            >
              <animate
                attributeName="y"
                from={-12}
                to={55}
                dur={`${bill.speed}s`}
                begin={`${bill.delay}s`}
                fill="freeze"
                calcMode="spline"
                keySplines="0.25 0.1 0.25 1"
              />
              <animate
                attributeName="opacity"
                values="0.9;0.9;0.4;0"
                keyTimes="0;0.5;0.8;1"
                dur={`${bill.speed}s`}
                begin={`${bill.delay}s`}
                fill="freeze"
              />
            </rect>
            {/* 钞票上的 $ 符号 */}
            <text
              x={bill.x + 6}
              y={-4}
              textAnchor="middle"
              fontSize={5}
              fill="#15803d"
              fontWeight="bold"
              transform={`rotate(${bill.rotate}, ${bill.x + 6}, -8)`}
            >
              $
              <animate
                attributeName="y"
                from={-4}
                to={63}
                dur={`${bill.speed}s`}
                begin={`${bill.delay}s`}
                fill="freeze"
                calcMode="spline"
                keySplines="0.25 0.1 0.25 1"
              />
              <animate
                attributeName="opacity"
                values="0.9;0.9;0.3;0"
                keyTimes="0;0.5;0.8;1"
                dur={`${bill.speed}s`}
                begin={`${bill.delay}s`}
                fill="freeze"
              />
            </text>
            {/* 烧焦痕迹 - 钞票在接近火焰时变黑 */}
            <rect
              x={bill.x}
              y={-12}
              width={12}
              height={8}
              rx={1.5}
              fill="#1c1917"
              opacity={0}
            >
              <animate
                attributeName="y"
                from={-12}
                to={55}
                dur={`${bill.speed}s`}
                begin={`${bill.delay}s`}
                fill="freeze"
                calcMode="spline"
                keySplines="0.25 0.1 0.25 1"
              />
              <animate
                attributeName="opacity"
                values="0;0;0.5;0"
                keyTimes="0;0.6;0.85;1"
                dur={`${bill.speed}s`}
                begin={`${bill.delay}s`}
                fill="freeze"
              />
            </rect>
          </g>
        ))}

        {/* === 火焰外焰光晕 === */}
        <ellipse
          cx={90}
          cy={68}
          rx={22 + intensity * 12}
          ry={35 + intensity * 15}
          fill="url(#flameOuter)"
          opacity={0.3 + intensity * 0.3}
        >
          <animate
            attributeName="ry"
            values={`${35 + intensity * 15};${40 + intensity * 18};${35 + intensity * 15}`}
            dur="1.5s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="rx"
            values={`${22 + intensity * 12};${25 + intensity * 14};${22 + intensity * 12}`}
            dur="1.8s"
            repeatCount="indefinite"
          />
        </ellipse>

        {/* === 火焰精灵身体（水滴形） === */}
        <g
          style={{
            animation: "flameWiggle 0.8s ease-in-out infinite alternate",
            transformOrigin: "90px 65px",
          }}
        >
          {/* 主体火焰 */}
          <path
            d={`M90,${24 - intensity * 8}
                C${80 - intensity * 4},${40} ${68},${55} ${68},${68}
                C${68},${80} ${78},${88} ${90},${88}
                C${102},${88} ${112},${80} ${112},${68}
                C${112},${55} ${100},${40} ${90},${24 - intensity * 8} Z`}
            fill="url(#flameCore)"
            opacity={0.95}
          >
            <animate
              attributeName="d"
              values={`
                M90,${24 - intensity * 8} C${80 - intensity * 4},40 ${68},55 ${68},68 C${68},80 ${78},88 ${90},88 C${102},88 ${112},80 ${112},68 C${112},55 ${100},40 ${90},${24 - intensity * 8} Z;
                M${90 + 2},${22 - intensity * 8} C${82 - intensity * 4},${38} ${70},${53} ${70},${66} C${70},${82} ${80},${90} ${90},${90} C${100},${90} ${110},${82} ${110},${66} C${110},${53} ${98},${38} ${90 + 2},${22 - intensity * 8} Z;
                M90,${24 - intensity * 8} C${80 - intensity * 4},40 ${68},55 ${68},68 C${68},80 ${78},88 ${90},88 C${102},88 ${112},80 ${112},68 C${112},55 ${100},40 ${90},${24 - intensity * 8} Z
              `}
              dur="0.6s"
              repeatCount="indefinite"
            />
          </path>

          {/* 内焰亮核 */}
          <ellipse
            cx={90}
            cy={72}
            rx={10 + intensity * 4}
            ry={8 + intensity * 4}
            fill="#fde68a"
            opacity={0.6}
          >
            <animate
              attributeName="ry"
              values={`${8 + intensity * 4};${10 + intensity * 5};${8 + intensity * 4}`}
              dur="0.4s"
              repeatCount="indefinite"
            />
          </ellipse>

          {/* === 可爱的脸 === */}
          {/* 眼睛 - 开心的弧线 */}
          <path
            d="M80,62 Q83,56 86,62"
            fill="none"
            stroke="#7c2d12"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          <path
            d="M94,62 Q97,56 100,62"
            fill="none"
            stroke="#7c2d12"
            strokeWidth={2.2}
            strokeLinecap="round"
          />

          {/* 嘴巴 - 邪恶大笑 */}
          <path
            d={`M${83},${72} Q${87},${79 + intensity * 3} ${90},${78 + intensity * 3} Q${93},${79 + intensity * 3} ${97},${72}`}
            fill="#7c2d12"
            opacity={0.85}
          >
            <animate
              attributeName="d"
              values={`
                M${83},72 Q${87},${79 + intensity * 3} ${90},${78 + intensity * 3} Q${93},${79 + intensity * 3} ${97},72;
                M${84},73 Q${87},${82 + intensity * 3} ${90},${81 + intensity * 3} Q${93},${82 + intensity * 3} ${96},73;
                M${83},72 Q${87},${79 + intensity * 3} ${90},${78 + intensity * 3} Q${93},${79 + intensity * 3} ${97},72
              `}
              dur="0.8s"
              repeatCount="indefinite"
            />
          </path>

          {/* 腮红 */}
          <circle cx={77} cy={68} r={3.5} fill="#fca5a5" opacity={0.35 + intensity * 0.25} />
          <circle cx={103} cy={68} r={3.5} fill="#fca5a5" opacity={0.35 + intensity * 0.25} />

          {/* 邪恶小尖牙 */}
          <polygon
            points="85,75 87,80 89,75"
            fill="white"
            opacity={0.9}
          />
          <polygon
            points="91,75 93,80 95,75"
            fill="white"
            opacity={0.9}
          />
        </g>

        {/* === 飞溅的火花 === */}
        {sparks.map((spark) => (
          <circle
            key={spark.id}
            cx={spark.x}
            cy={spark.y}
            r={spark.size}
            fill={spark.id % 3 === 0 ? "#fbbf24" : spark.id % 3 === 1 ? "#f97316" : "#ef4444"}
            opacity={0}
          >
            <animate
              attributeName="cy"
              from={spark.y}
              to={spark.y - 30 - Math.random() * 20}
              dur={`${0.8 + Math.random() * 0.6}s`}
              begin={`${spark.delay}s`}
              repeatCount="indefinite"
            />
            <animate
              attributeName="cx"
              from={spark.x}
              to={spark.x + spark.drift}
              dur={`${0.8 + Math.random() * 0.6}s`}
              begin={`${spark.delay}s`}
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0;0.9;0.9;0"
              keyTimes="0;0.15;0.7;1"
              dur={`${0.8 + Math.random() * 0.6}s`}
              begin={`${spark.delay}s`}
              repeatCount="indefinite"
            />
            <animate
              attributeName="r"
              from={spark.size}
              to={spark.size * 0.3}
              dur={`${0.8 + Math.random() * 0.6}s`}
              begin={`${spark.delay}s`}
              repeatCount="indefinite"
            />
          </circle>
        ))}

        {/* === 底部灰烬/烟 === */}
        {hasLoss && (
          <>
            <ellipse cx={90} cy={95} rx={16} ry={3} fill="#78716c" opacity={0.15}>
              <animate attributeName="rx" values="14;18;14" dur="2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.1;0.2;0.1" dur="2s" repeatCount="indefinite" />
            </ellipse>
          </>
        )}

        {/* 睡觉状态 - 没有损失时 */}
        {!hasLoss && (
          <g transform="translate(90, 50)">
            <text x={0} y={0} textAnchor="middle" fontSize={28}>🔥</text>
            <text x={16} y={-10} fontSize={10} opacity={0.5}>z</text>
            <text x={22} y={-18} fontSize={8} opacity={0.3}>z</text>
            <animate
              attributeName="opacity"
              values="0.5;0.7;0.5"
              dur="3s"
              repeatCount="indefinite"
            />
          </g>
        )}
      </svg>

      {/* 金额数字 */}
      <p className={`text-2xl font-mono font-bold tabular-nums ${
        hasLoss ? "text-red-500" : "text-neutral-600"
      }`}>
        {hasLoss ? "- " : ""}{formatMoney(lostValue)}
      </p>
    </div>
  );
}
