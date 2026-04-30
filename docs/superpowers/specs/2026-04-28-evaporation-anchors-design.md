# Fleeting 蒸发等价物锚点系统设计

## 概述

**目标**：增强价值衰减的体感冲击力，将抽象的金额数字映射为具体消费品锚点，让用户直观感受到拖延的真实代价。

**原则**：
- 严肃压迫型语调，延续 Fleeting 现有风格
- 纯展示层增强，核心折现逻辑 `calculateCurrentValue` 不动
- 支持多区域（US/CN），锚点按区域配置

## 1. 消费品锚点阶梯体系

### 1.1 数据模型

```typescript
interface Anchor {
  name: string;   // 消费品名称
  value: number;  // 对应区域币种的金额
}

interface RegionConfig {
  code: "US" | "CN";
  currency: "USD" | "CNY";
  locale: string;
  anchors: Anchor[];
}
```

### 1.2 美国版锚点阶梯（USD）

| 锚点 | 金额 |
|------|------|
| Starbucks Coffee | $6 |
| Chipotle Bowl | $12 |
| Movie Ticket | $15 |
| Uber Ride | $25 |
| Nice Dinner | $80 |
| Nike Sneakers | $130 |
| AirPods Pro | $249 |
| iPad | $599 |
| PS5 Bundle | $699 |
| iPhone 16 Pro | $999 |
| MacBook Air | $1,299 |
| Tesla Model 3 | $38,990 |

### 1.3 中国版锚点阶梯（CNY）

| 锚点 | 金额 |
|------|------|
| 一杯奶茶 | ¥18 |
| 一杯星巴克 | ¥38 |
| 一顿外卖 | ¥45 |
| 一张电影票 | ¥80 |
| 一顿火锅 | ¥200 |
| 一双运动鞋 | ¥800 |
| AirPods Pro | ¥1,899 |
| iPad mini | ¥3,999 |
| iPhone 16 | ¥6,999 |
| MacBook Air | ¥9,499 |
| 一平米一线城市房 | ¥65,000 |
| 一辆特斯拉 Model 3 | ¥231,900 |

### 1.4 映射算法

将蒸发金额分解为消费品组合，从大到小贪心匹配：

```typescript
function decomposeToAnchors(
  amount: number,
  anchors: Anchor[],
  maxItems: number = 2
): { anchor: Anchor; count: number }[] {
  const sorted = [...anchors].sort((a, b) => b.value - a.value);
  const result: { anchor: Anchor; count: number }[] = [];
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
```

展示格式示例：
- `32x iPhone 16 Pro` （单一锚点时）
- `32x iPhone 16 Pro + 1x MacBook Air` （两个锚点时）

### 1.5 下一档倒计时

当蒸发金额不足以匹配最小锚点时，显示倒计暗示。文案由区域配置提供：

```typescript
// region.ts 中定义区域文案
interface RegionMessages {
  anchorGap: (gap: string, name: string) => string;
  // 其他区域化文案...
}

const US_MESSAGES: RegionMessages = {
  anchorGap: (gap, name) => `$${gap} away from burning through a ${name}`,
};

const CN_MESSAGES: RegionMessages = {
  anchorGap: (gap, name) => `还差 ${gap} 就能烧掉一${name}`,
};

function getNextAnchorHint(
  amount: number,
  anchors: Anchor[],
  messages: RegionMessages
): string | null {
  const sorted = [...anchors].sort((a, b) => a.value - a.value);
  for (const anchor of sorted) {
    if (amount < anchor.value) {
      const gap = formatMoneyByRegion(anchor.value - amount, ...);
      return messages.anchorGap(gap, anchor.name);
    }
  }
  return null;
}
```

## 2. UI 展示与交互

### 2.1 想法卡片蒸发等价物

在每个想法卡片的右侧价值区域下方增加一行：

- 已蒸发金额足够时：显示 `3x iPhone 16 Pro`（红色文字 + TrendingDown 图标）
- 蒸发金额不足最小锚点时：显示 `还差 $2 就能烧掉一部 iPad`
- 最多显示 2 个锚点组合

### 2.2 头部总流失区域升级

```
正在流失的总价值
- $127,438.23  ≈ 127x iPhone 16 Pro
```

数字格式从 4 位小数改为 2 位（`$127,438.23`），锚点映射提供直觉化替代。

### 2.3 跨阈值脉冲效果

当蒸发金额跨越一个消费品锚点整数倍时触发：

1. 卡片边框脉冲：`border-red-500` 闪烁 1 次（300ms）
2. 锚点文字弹跳：`animate-bounce-in` 效果
3. 底部进度条颜色加深

频率控制：仅在锚点 count 整数递增时触发，天然低频。

### 2.4 空状态优化

在现有空状态文案下增加引导性暗示（按区域显示）：
- US: "Every abandoned idea is worth at least a cup of coffee."
- CN: "每一个被放弃的想法，都值至少一杯咖啡。"

### 2.5 归档页同步

归档页同步展示每个归档项的蒸发等价物和总蒸发等价物。

## 3. 技术实现架构

### 3.1 文件结构

```
src/
├── types/
│   └── index.ts              # 新增：共享类型定义
├── lib/
│   ├── anchors.ts            # 新增：锚点阶梯 + 映射算法
│   ├── region.ts             # 新增：区域检测 + 配置
│   └── supabase.ts           # 已有（未启用）
├── components/
│   ├── EvaporationDisplay.tsx # 新增：蒸发等价物展示组件
│   └── OnboardingGuide.tsx   # 已有
└── app/
    ├── globals.css            # 修改：新增脉冲动画 keyframes
    ├── page.tsx               # 修改：集成锚点展示
    └── archived/
        └── page.tsx           # 修改：归档页同步展示
```

### 3.2 模块职责

| 模块 | 职责 |
|------|------|
| `src/types/index.ts` | Anchor、RegionConfig、DecomposedAnchors 等共享类型 |
| `src/lib/anchors.ts` | US_ANCHORS / CN_ANCHORS 常量；decomposeToAnchors / formatAnchors / getNextAnchorHint |
| `src/lib/region.ts` | detectRegion / getRegionConfig / formatMoneyByRegion / 区域持久化（localStorage key: `fleeting_region`） |
| `src/components/EvaporationDisplay.tsx` | 接收 evaporatedAmount + regionConfig，渲染锚点文字 |

### 3.3 数据流

```
用户输入想法（带区域币种）
       ↓
calculateCurrentValue() 计算残值（不变）
       ↓
evaporatedAmount = initialValue - currentValue
       ↓
decomposeToAnchors(evaporatedAmount, regionConfig.anchors)
       ↓
<EvaporationDisplay /> 渲染等价物
```

### 3.4 跨阈值检测

在 `page.tsx` 的 50ms 定时器中，用 `useRef` 缓存上一次的锚点 count 快照，仅当 count 整数递增时触发脉冲动画。

### 3.5 改动清单

| 文件 | 类型 | 说明 |
|------|------|------|
| `src/types/index.ts` | 新增 | 共享类型定义 |
| `src/lib/anchors.ts` | 新增 | 锚点阶梯 + 映射算法 |
| `src/lib/region.ts` | 新增 | 区域检测 + 配置 |
| `src/components/EvaporationDisplay.tsx` | 新增 | 蒸发等价物展示组件 |
| `src/app/page.tsx` | 修改 | 集成锚点展示 + 脉冲动画 + 头部升级 |
| `src/app/archived/page.tsx` | 修改 | 归档页同步展示锚点 |
| `src/app/globals.css` | 修改 | 新增脉冲动画 keyframes |

总计：4 个新增 + 3 个修改，核心折现逻辑零改动。

## 4. 区域持久化策略

- 区域首次通过 `navigator.language` 自动检测（`zh-*` → CN，其余 → US）
- 检测结果存入 `localStorage` key `fleeting_region`，后续访问直接读取
- 用户可在设置中手动切换区域（切换后重新检测并覆盖 localStorage）
- 切换区域时，已有想法的 initialValue **不做汇率转换**（用户输入的是名义金额，锚点只是展示映射）
