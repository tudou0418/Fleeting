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
 * SSR 安全的默认配置（US），用于初始渲染以保证 hydration 一致
 */
export const DEFAULT_REGION_CONFIG: RegionConfig = REGION_CONFIGS["US"];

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

/**
 * 紧凑金额格式化（用于 Header 统计等空间有限的区域）
 * 大额自动缩写：1.2K / 3.5M / 1.2B
 * 小于 1000 时保留完整精度
 */
export function formatMoneyCompact(
  value: number,
  config: RegionConfig
): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  const symbol = config.currency === "CNY" ? "¥" : "$";

  if (abs < 1_000) {
    return `${sign}${symbol}${abs.toFixed(2)}`;
  }

  const tiers: [number, string][] = [
    [1_000_000_000, "B"],
    [1_000_000, "M"],
    [1_000, "K"],
  ];

  for (const [threshold, suffix] of tiers) {
    if (abs >= threshold) {
      const scaled = abs / threshold;
      return `${sign}${symbol}${scaled.toFixed(scaled < 10 ? 2 : scaled < 100 ? 1 : 0)}${suffix}`;
    }
  }

  return `${sign}${symbol}${abs.toFixed(2)}`;
}