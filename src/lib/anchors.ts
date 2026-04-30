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
  const sorted = [...anchors].sort((a, b) => a.value - a.value);
  for (const anchor of sorted) {
    if (amount < anchor.value) {
      const gap = anchor.value - amount;
      return messages.anchorGap(gap.toFixed(2), anchor.name);
    }
  }
  return null;
}