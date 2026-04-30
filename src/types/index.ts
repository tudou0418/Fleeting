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