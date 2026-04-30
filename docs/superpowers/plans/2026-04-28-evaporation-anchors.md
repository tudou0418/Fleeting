# 蒸发等价物锚点系统实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将抽象的金额蒸发数字映射为具体消费品锚点，增强用户对拖延代价的体感冲击力。

**Architecture:** 纯展示层增强，新增 `anchors.ts`（锚点定义+映射算法）、`region.ts`（区域检测+配置）、`EvaporationDisplay.tsx`（展示组件），修改 `page.tsx` 和 `archived/page.tsx` 集成锚点展示。核心折现逻辑 `calculateCurrentValue` 不动。

**Tech Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS 3, Lucide React

---

### Task 1: 共享类型定义

**Files:**
- Create: `src/types/index.ts`

- [ ] **Step 1: 创建类型文件**

```typescript
// src/types/index.ts

export type IdeaStatus = "unstarted" | "planning" | "executing" | "completed";

export type RegionCode = "US" | "CN";

export interface Anchor {
  name: string;
  value: number;
}

export interface DecomposedAnchor {
  anchor: Anchor;
  count: number;
}

export interface RegionMessages {
  anchorGap: (gap: string, name: string) => string;
}

export interface RegionConfig {
  code: RegionCode;
  currency: "USD" | "CNY";
  locale: string;
  anchors: Anchor[];
  messages: RegionMessages;
}
```

- [ ] **Step 2: 验证 TypeScript 编译通过**

Run: `npx tsc --noEmit`
Expected: 无报错

---

### Task 2: 锚点阶梯定义与映射算法

**Files:**
- Create: `src/lib/anchors.ts`

- [ ] **Step 1: 创建锚点模块**

```typescript
// src/lib/anchors.ts

import { Anchor, DecomposedAnchor, RegionMessages } from "@/types";

// === 美国版锚点阶梯 (USD) ===
export const US_ANCHORS: Anchor[] = [
  { name: "Starbucks Coffee", value: 6 },
  { name: "Chipotle Bowl", value: 12 },
  { name: "Movie Ticket", value: 15 },
  { name: "Uber Ride", value: 25 },
  { name: "Nice Dinner", value: 80 },
  { name: "Nike Sneakers", value: 130 },
  { name: "AirPods Pro", value: 249 },
  { name: "iPad", value: 599 },
  { name: "PS5 Bundle", value: 699 },
  { name: "iPhone 16 Pro", value: 999 },
  { name: "MacBook Air", value: 1299 },
  { name: "Tesla Model 3", value: 38990 },
];

// === 中国版锚点阶梯 (CNY) ===
export const CN_ANCHORS: Anchor[] = [
  { name: "一杯奶茶", value: 18 },
  { name: "一杯星巴克", value: 38 },
  { name: "一顿外卖", value: 45 },
  { name: "一张电影票", value: 80 },
  { name: "一顿火锅", value: 200 },
  { name: "一双运动鞋", value: 800 },
  { name: "AirPods Pro", value: 1899 },
  { name: "iPad mini", value: 3999 },
  { name: "iPhone 16", value: 6999 },
  { name: "MacBook Air", value: 9499 },
  { name: "一平米一线城市房", value: 65000 },
  { name: "一辆特斯拉 Model 3", value: 231900 },
];

// === 映射算法 ===

/**
 * 将金额分解为消费品锚点组合（从大到小贪心匹配）
 * @param amount 蒸发金额
 * @param anchors 锚点阶梯
 * @param maxItems 最多显示几个锚点
 */
export function decomposeToAnchors(
  amount: number,
  anchors: Anchor[],
  maxItems: number = 2
): DecomposedAnchor[] {
  const sorted = [...anchors].sort((a, b) => b.value - a.value);
  const result: DecomposedAnchor[] = [];
  let remaining = amount;

  for (const anchor of sorted) {
    if (remaining >= anchor.value) {
      const count = Math.floor(remaining / anchor.value);
      result.push({ anchor, count });
      remaining -= count * anchor.value;
    }
  }

  return result.slice(0, maxItems);
}

/**
 * 格式化锚点组合为展示字符串
 * 例: "32x iPhone 16 Pro" 或 "32x iPhone 16 Pro + 1x MacBook Air"
 */
export function formatAnchors(decomposed: DecomposedAnchor[]): string {
  return decomposed
    .map((d) => `${d.count}x ${d.anchor.name}`)
    .join(" + ");
}

/**
 * 当蒸发金额不足最小锚点时，返回下一档倒计时提示
 * @returns 提示文案，或 null（如果金额足够或无法匹配）
 */
export function getNextAnchorHint(
  amount: number,
  anchors: Anchor[],
  messages: RegionMessages
): string | null {
  const sorted = [...anchors].sort((a, b) => a.value - b.value);
  for (const anchor of sorted) {
    if (amount < anchor.value) {
      const gap = anchor.value - amount;
      return messages.anchorGap(gap.toFixed(2), anchor.name);
    }
  }
  return null;
}
```

- [ ] **Step 2: 验证 TypeScript 编译通过**

Run: `npx tsc --noEmit`
Expected: 无报错

---

### Task 3: 区域检测与配置模块

**Files:**
- Create: `src/lib/region.ts`

- [ ] **Step 1: 创建区域配置模块**

```typescript
// src/lib/region.ts

import { RegionCode, RegionConfig, RegionMessages } from "@/types";
import { US_ANCHORS, CN_ANCHORS } from "./anchors";

const STORAGE_KEY = "fleeting_region";

// === 区域文案 ===

const US_MESSAGES: RegionMessages = {
  anchorGap: (gap, name) =>
    `$${gap} away from burning through a ${name}`,
};

const CN_MESSAGES: RegionMessages = {
  anchorGap: (gap, name) =>
    `还差 ¥${gap} 就能烧掉一${name}`,
};

// === 区域完整配置 ===

const REGION_CONFIGS: Record<RegionCode, RegionConfig> = {
  US: {
    code: "US",
    currency: "USD",
    locale: "en-US",
    anchors: US_ANCHORS,
    messages: US_MESSAGES,
  },
  CN: {
    code: "CN",
    currency: "CNY",
    locale: "zh-CN",
    anchors: CN_ANCHORS,
    messages: CN_MESSAGES,
  },
};

/**
 * 通过浏览器语言自动检测区域
 * zh-* → CN，其余 → US
 */
export function detectRegion(): RegionCode {
  if (typeof navigator === "undefined") return "US";
  const lang = navigator.language.toLowerCase();
  return lang.startsWith("zh") ? "CN" : "US";
}

/**
 * 获取当前区域配置
 * 优先从 localStorage 读取，否则自动检测并持久化
 */
export function getRegionConfig(): RegionConfig {
  if (typeof window === "undefined") return REGION_CONFIGS["US"];

  const stored = localStorage.getItem(STORAGE_KEY) as RegionCode | null;
  const code: RegionCode = stored === "CN" || stored === "US" ? stored : detectRegion();

  // 首次检测时持久化
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, code);
  }

  return REGION_CONFIGS[code];
}

/**
 * 手动切换区域
 */
export function setRegion(code: RegionCode): void {
  localStorage.setItem(STORAGE_KEY, code);
}

/**
 * 按区域格式化金额
 * 替代原有的 formatMoney 函数
 */
export function formatMoneyByRegion(
  value: number,
  config: RegionConfig
): string {
  return new Intl.NumberFormat(config.locale, {
    style: "currency",
    currency: config.currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
```

- [ ] **Step 2: 验证 TypeScript 编译通过**

Run: `npx tsc --noEmit`
Expected: 无报错

---

### Task 4: 蒸发等价物展示组件

**Files:**
- Create: `src/components/EvaporationDisplay.tsx`

- [ ] **Step 1: 创建 EvaporationDisplay 组件**

```typescript
// src/components/EvaporationDisplay.tsx

"use client";

import { TrendingDown } from "lucide-react";
import { RegionConfig } from "@/types";
import { decomposeToAnchors, formatAnchors, getNextAnchorHint } from "@/lib/anchors";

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
  const hint = decomposed.length === 0
    ? getNextAnchorHint(evaporatedAmount, regionConfig.anchors, regionConfig.messages)
    : null;

  // 金额不足最小锚点且无 hint 时（理论上不会发生，防御性处理）
  if (decomposed.length === 0 && !hint) return null;

  const displayText = decomposed.length > 0
    ? formatAnchors(decomposed)
    : hint!;

  return (
    <p
      className={`text-xs font-mono text-red-500 flex items-center gap-1 mt-1 ${
        pulsing ? "animate-bounce-in" : ""
      }`}
    >
      <TrendingDown className="w-3 h-3 flex-shrink-0" />
      <span>{decomposed.length > 0 ? "≈ " : ""}{displayText}</span>
    </p>
  );
}
```

- [ ] **Step 2: 验证 TypeScript 编译通过**

Run: `npx tsc --noEmit`
Expected: 无报错

---

### Task 5: 脉冲动画 CSS

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: 在 globals.css 末尾添加脉冲动画**

在现有 `.animate-bounce-in` 块之后追加：

```css
@keyframes pulse-border {
  0% {
    border-color: rgba(239, 68, 68, 0.3);
  }
  50% {
    border-color: rgba(239, 68, 68, 0.8);
  }
  100% {
    border-color: rgba(239, 68, 68, 0.3);
  }
}

.animate-pulse-border {
  animation: pulse-border 0.3s ease-in-out;
}
```

---

### Task 6: 主页面集成锚点展示

**Files:**
- Modify: `src/app/page.tsx`

这是最大的改动任务。需要对现有 `page.tsx` 做以下修改：

- [ ] **Step 1: 添加新 import**

在文件顶部的 import 区域添加：

```typescript
import { getRegionConfig, formatMoneyByRegion } from "@/lib/region";
import { decomposeToAnchors, formatAnchors } from "@/lib/anchors";
import EvaporationDisplay from "@/components/EvaporationDisplay";
```

- [ ] **Step 2: 删除旧的 `formatMoney` 函数（第 75-82 行）**

删除以下代码块：

```typescript
const formatMoney = (value: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  }).format(value);
};
```

- [ ] **Step 3: 在组件内添加 regionConfig state**

在 `export default function Home()` 内部，现有 state 声明区域，添加：

```typescript
const [regionConfig] = useState(() => getRegionConfig());
const [pulsingIds, setPulsingIds] = useState<Set<string>>(new Set());
const prevAnchorCounts = useRef<Record<string, number>>({});
```

同时在 import 行补充 `useRef`：

```typescript
import { useState, useEffect, useCallback, useRef } from "react";
```

- [ ] **Step 4: 在 50ms 定时器 useEffect 中添加跨阈值检测**

将现有 useEffect（第 106-112 行）：

```typescript
useEffect(() => {
  if (showOnboarding) return;
  const interval = setInterval(() => {
    setNow(Date.now());
  }, 50);
  return () => clearInterval(interval);
}, [showOnboarding]);
```

替换为：

```typescript
useEffect(() => {
  if (showOnboarding) return;
  const interval = setInterval(() => {
    const newNow = Date.now();
    setNow(newNow);

    // 跨阈值脉冲检测
    setIdeas((currentIdeas) => {
      const newPulsing = new Set<string>();
      currentIdeas.forEach((idea) => {
        if (idea.status === "completed") return;
        const evaporated = idea.initialValue - calculateCurrentValue(idea, newNow);
        const decomposed = decomposeToAnchors(evaporated, regionConfig.anchors);
        const currentCount = decomposed.length > 0 ? decomposed[0].count : 0;
        const prevCount = prevAnchorCounts.current[idea.id] ?? 0;

        if (currentCount > prevCount && prevCount > 0) {
          newPulsing.add(idea.id);
        }
        prevAnchorCounts.current[idea.id] = currentCount;
      });

      if (newPulsing.size > 0) {
        setPulsingIds(newPulsing);
        setTimeout(() => setPulsingIds(new Set()), 300);
      }

      return currentIdeas; // 不修改 ideas，只用于读取
    });
  }, 50);
  return () => clearInterval(interval);
}, [showOnboarding, regionConfig]);
```

- [ ] **Step 5: 替换所有 `formatMoney(...)` 调用**

在 `page.tsx` 中全局替换：

- `formatMoney(totalLostValue)` → `formatMoneyByRegion(totalLostValue, regionConfig)`
- `formatMoney(idea.initialValue)` → `formatMoneyByRegion(idea.initialValue, regionConfig)`
- `formatMoney(currentVal)` → `formatMoneyByRegion(currentVal, regionConfig)`
- `formatMoney(lostVal)` → `formatMoneyByRegion(lostVal, regionConfig)`

- [ ] **Step 6: 头部总流失区域增加锚点映射**

将现有的头部总流失展示（约第 310-318 行）：

```tsx
<div className="text-right">
  <p className="text-xs text-neutral-500 uppercase tracking-widest font-bold mb-1">
    正在流失的总价值
  </p>
  <p className="text-2xl font-mono text-red-500 font-bold tabular-nums">
    - {formatMoney(totalLostValue)}
  </p>
</div>
```

替换为：

```tsx
<div className="text-right">
  <p className="text-xs text-neutral-500 uppercase tracking-widest font-bold mb-1">
    正在流失的总价值
  </p>
  <p className="text-2xl font-mono text-red-500 font-bold tabular-nums">
    - {formatMoneyByRegion(totalLostValue, regionConfig)}
  </p>
  <EvaporationDisplay
    evaporatedAmount={totalLostValue}
    regionConfig={regionConfig}
  />
</div>
```

- [ ] **Step 7: 想法卡片内增加锚点展示**

在想法卡片的"已蒸发"文字下方（约第 407-412 行），现有的：

```tsx
{idea.status !== "completed" && (
  <p className="text-xs font-mono text-red-500 flex items-center gap-1 mt-1">
    <TrendingDown className="w-3 h-3" /> 已蒸发{" "}
    {formatMoney(lostVal)}
  </p>
)}
```

替换为：

```tsx
{idea.status !== "completed" && (
  <>
    <p className="text-xs font-mono text-red-500 flex items-center gap-1 mt-1">
      <TrendingDown className="w-3 h-3" /> 已蒸发{" "}
      {formatMoneyByRegion(lostVal, regionConfig)}
    </p>
    <EvaporationDisplay
      evaporatedAmount={lostVal}
      regionConfig={regionConfig}
      pulsing={pulsingIds.has(idea.id)}
    />
  </>
)}
```

- [ ] **Step 8: 卡片容器添加脉冲动画 class**

在想法卡片的根 div（约第 341 行），现有的：

```tsx
className={`relative overflow-hidden group border p-6 rounded-2xl transition-all duration-500 bg-neutral-900 ${STATUS_BORDER[idea.status]}`}
```

替换为：

```tsx
className={`relative overflow-hidden group border p-6 rounded-2xl transition-all duration-500 bg-neutral-900 ${STATUS_BORDER[idea.status]} ${pulsingIds.has(idea.id) ? "animate-pulse-border" : ""}`}
```

- [ ] **Step 9: 验证编译通过**

Run: `npx tsc --noEmit`
Expected: 无报错

- [ ] **Step 10: 验证开发服务器启动**

Run: `npm run dev`
Expected: 页面正常渲染，想法卡片显示锚点映射

---

### Task 7: 归档页集成锚点展示

**Files:**
- Modify: `src/app/archived/page.tsx`

- [ ] **Step 1: 添加新 import**

在文件顶部添加：

```typescript
import { getRegionConfig, formatMoneyByRegion } from "@/lib/region";
import EvaporationDisplay from "@/components/EvaporationDisplay";
```

- [ ] **Step 2: 删除旧的 `formatMoney` 函数（第 16-23 行）**

删除：

```typescript
const formatMoney = (value: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  }).format(value);
};
```

- [ ] **Step 3: 在组件内添加 regionConfig state**

在 `export default function ArchivedPage()` 内，现有 state 区域添加：

```typescript
const [regionConfig] = useState(() => getRegionConfig());
```

- [ ] **Step 4: 替换所有 `formatMoney(...)` 调用**

全局替换：

- `formatMoney(totalArchivedValue)` → `formatMoneyByRegion(totalArchivedValue, regionConfig)`
- `formatMoney(totalLost)` → `formatMoneyByRegion(totalLost, regionConfig)`
- `formatMoney(item.initialValue)` → `formatMoneyByRegion(item.initialValue, regionConfig)`
- `formatMoney(item.finalValue)` → `formatMoneyByRegion(item.finalValue, regionConfig)`

- [ ] **Step 5: 头部"途中蒸发"区域增加锚点映射**

在现有的"途中蒸发"展示后追加锚点展示。将：

```tsx
<div className="text-right">
  <p className="text-xs text-neutral-500 uppercase tracking-widest font-bold mb-1">
    途中蒸发
  </p>
  <p className="text-2xl font-mono text-red-500 font-bold tabular-nums">
    - {formatMoney(totalLost)}
  </p>
</div>
```

替换为：

```tsx
<div className="text-right">
  <p className="text-xs text-neutral-500 uppercase tracking-widest font-bold mb-1">
    途中蒸发
  </p>
  <p className="text-2xl font-mono text-red-500 font-bold tabular-nums">
    - {formatMoneyByRegion(totalLost, regionConfig)}
  </p>
  <EvaporationDisplay
    evaporatedAmount={totalLost}
    regionConfig={regionConfig}
  />
</div>
```

- [ ] **Step 6: 归档项卡片增加单个锚点展示**

在每个归档项的"最终价值"区域，现有的 `保留 xx.x%` 文字下方添加锚点展示。在：

```tsx
<p className="text-[10px] text-neutral-500 mt-0.5">
  保留 {(retained * 100).toFixed(1)}%
</p>
```

之后追加：

```tsx
<EvaporationDisplay
  evaporatedAmount={item.initialValue - item.finalValue}
  regionConfig={regionConfig}
/>
```

- [ ] **Step 7: 验证编译通过**

Run: `npx tsc --noEmit`
Expected: 无报错

---

### Task 8: 空状态文案区域化

**Files:**
- Modify: `src/app/page.tsx`

- [ ] **Step 1: 更新空状态文案**

将现有的空状态区域（约第 322-331 行）：

```tsx
<div className="text-center py-20 border border-dashed border-neutral-800 rounded-2xl">
  <Zap className="w-12 h-12 text-neutral-800 mx-auto mb-4" />
  <p className="text-neutral-500">
    尚无运行中的点子。
    <br />
    行动力是打破阶级固化的唯一武器。
  </p>
</div>
```

替换为：

```tsx
<div className="text-center py-20 border border-dashed border-neutral-800 rounded-2xl">
  <Zap className="w-12 h-12 text-neutral-800 mx-auto mb-4" />
  <p className="text-neutral-500">
    {regionConfig.code === "CN"
      ? "尚无运行中的点子。"
      : "No ideas in motion."}
    <br />
    {regionConfig.code === "CN"
      ? "行动力是打破阶级固化的唯一武器。"
      : "Execution is the only weapon that breaks the status quo."}
    <br />
    <span className="text-neutral-600 text-xs">
      {regionConfig.code === "CN"
        ? "每一个被放弃的想法，都值至少一杯咖啡。"
        : "Every abandoned idea is worth at least a cup of coffee."}
    </span>
  </p>
</div>
```

- [ ] **Step 2: 验证编译通过**

Run: `npx tsc --noEmit`
Expected: 无报错

---

### Task 9: 全量验证与收尾

- [ ] **Step 1: 完整 TypeScript 编译检查**

Run: `npx tsc --noEmit`
Expected: 无报错

- [ ] **Step 2: 生产构建**

Run: `npm run build`
Expected: 构建成功

- [ ] **Step 3: 手动功能验证**

启动 `npm run dev`，逐项验证：

1. 创建一个新想法（比如 $100,000 / 30天），观察卡片上是否出现锚点映射
2. 等待蒸发金额增长，观察跨阈值脉冲是否触发
3. 状态从"未启动"切换到"执行中"，观察锚点变化
4. 完成并归档后，进入归档页检查锚点是否正常显示
5. 检查头部总流失区域是否显示锚点

- [ ] **Step 4: 确认无未使用的 import**

检查 page.tsx 和 archived/page.tsx，确认旧的 `formatMoney` 已删除，所有 `TrendingDown` 引用仍有效。无需操作。

- [ ] **Step 5: 提交代码**

```bash
git add src/types/index.ts src/lib/anchors.ts src/lib/region.ts src/components/EvaporationDisplay.tsx src/app/page.tsx src/app/archived/page.tsx src/app/globals.css
git commit -m "feat: add evaporation anchor system for loss visualization"
```
