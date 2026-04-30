export interface MiniPetProps {
  health: number;   // 0~1 正常, <0 = 睡觉(无 idea)
  size?: number;    // 像素尺寸，默认 40
  petOverride?: import("./index").PetType;  // 逐卡伴侣覆盖，undefined = 跟随全局
}

// 线性插值
export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}
