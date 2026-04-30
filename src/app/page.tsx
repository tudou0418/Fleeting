"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Clock,
  DollarSign,
  Zap,
  AlertCircle,
  TrendingDown,
  Trash2,
  Archive,
  Plus,
  Home as HomeIcon,
  X,
  Settings,
  Pencil,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";
import OnboardingGuide from "@/components/OnboardingGuide";
import MiniPet from "@/components/pets";
import type { PetType } from "@/components/pets";
import SettingsDrawer from "@/components/SettingsDrawer";
import { getRegionConfig, formatMoneyByRegion, formatMoneyCompact, DEFAULT_REGION_CONFIG } from "@/lib/region";
import { decomposeToAnchors } from "@/lib/anchors";
import EvaporationDisplay from "@/components/EvaporationDisplay";
import { useLanguage } from "@/components/LanguageProvider";
import type { IdeaStatus, RegionConfig } from "@/types";

const MAX_IDEAS = 5;

interface Idea {
  id: string;
  title: string;
  initialValue: number;
  createdAt: number;
  targetDate: number;
  status: IdeaStatus;
  petType?: PetType;  // 逐卡伴侣覆盖，undefined = 跟随全局
}

const STATUS_KEYS: { key: IdeaStatus; color: string; activeColor: string }[] = [
  { key: "unstarted", color: "bg-red-500", activeColor: "bg-red-500" },
  { key: "planning", color: "bg-amber-500", activeColor: "bg-amber-500" },
  { key: "executing", color: "bg-blue-500", activeColor: "bg-blue-500" },
  { key: "completed", color: "bg-emerald-500", activeColor: "bg-emerald-500" },
];

const STATUS_KEY_MAP: Record<IdeaStatus, string> = {
  unstarted: "status_unstarted",
  planning: "status_planning",
  executing: "status_executing",
  completed: "status_completed",
};

const STATUS_BORDER: Record<IdeaStatus, string> = {
  unstarted: "border-red-900/30 hover:border-red-500/50",
  planning: "border-amber-900/30 hover:border-amber-500/50",
  executing: "border-blue-900/30 hover:border-blue-500/50",
  completed: "border-emerald-900/30 hover:border-emerald-500/50",
};

// 蒸发连续色：根据蒸发百分比 (0~1) 在 HSL 色相上连续插值
// 绿(145°) → 黄(50°) → 红(0°)，饱和度和亮度也随蒸发加深
function getEvapHue(pct: number): number {
  const clamped = Math.min(1, Math.max(0, pct));
  // 前 50%: 145° → 50°，后 50%: 50° → 0°
  return clamped <= 0.5
    ? 145 - clamped * 2 * 95
    : 50 - (clamped - 0.5) * 2 * 50;
}

function getEvapColor(pct: number, lightness = 50, saturation = 80): string {
  return `hsl(${getEvapHue(pct)}, ${saturation}%, ${lightness}%)`;
}

// 边框色：蒸发越高，不透明度越高
function getEvapBorderStyle(pct: number): React.CSSProperties {
  const opacity = 0.15 + pct * 0.55; // 0.15 → 0.70
  return {
    borderColor: `hsla(${getEvapHue(pct)}, 80%, 50%, ${opacity})`,
  };
}

// 辉光：蒸发越高，强度越大
function getEvapGlowStyle(pct: number): React.CSSProperties | null {
  if (pct < 0.05) return null;
  const opacity = 0.02 + pct * 0.18; // 0.02 → 0.20
  return {
    background: `linear-gradient(to left, hsla(${getEvapHue(pct)}, 80%, 45%, ${opacity}), transparent)`,
  };
}

// 调试用：10 秒真实时间 = 1 天虚拟流逝。设为 1 恢复正常。
const TIME_ACCEL = 8640; // 86400s/day ÷ 10s = 8640x

const calculateCurrentValue = (idea: Idea, now: number): number => {
  const totalDuration = idea.targetDate - idea.createdAt;
  const elapsed = Math.max(0, (now - idea.createdAt) * TIME_ACCEL);

  if (elapsed >= totalDuration && idea.status !== "completed") return 0;

  const progress = elapsed / totalDuration;

  switch (idea.status) {
    case "unstarted":
      return idea.initialValue * Math.pow(1 - progress, 2.5);
    case "planning":
      return idea.initialValue * Math.pow(1 - progress, 1.5);
    case "executing":
      return idea.initialValue * (1 - progress * 0.3);
    case "completed":
      return idea.initialValue;
    default:
      return idea.initialValue;
  }
};

export default function Home() {
  const { t } = useLanguage();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [showLimitWarning, setShowLimitWarning] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [regionConfig, setRegionConfig] = useState<RegionConfig>(DEFAULT_REGION_CONFIG);

  // mount 后检测真实区域，避免 hydration 不匹配
  useEffect(() => {
    setRegionConfig(getRegionConfig());
  }, []);
  const [pulsingIds, setPulsingIds] = useState<Set<string>>(new Set());
  const prevAnchorCounts = useRef<Record<string, number>>({});
  const ideasRef = useRef<Idea[]>([]);
  const pulseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [title, setTitle] = useState("");
  const [revenue, setRevenue] = useState("");
  const [days, setDays] = useState("30");
  const [deletingIdea, setDeletingIdea] = useState<Idea | null>(null);
  const [editingIdea, setEditingIdea] = useState<Idea | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editRevenue, setEditRevenue] = useState("");
  const [editDays, setEditDays] = useState("30");
  const [editPet, setEditPet] = useState<PetType | "global">("global");
  const [addPet, setAddPet] = useState<PetType | "global">("global");
  const [originalEditDays, setOriginalEditDays] = useState(0);
  const [celebratingId, setCelebratingId] = useState<string | null>(null);
  const [restartingIds, setRestartingIds] = useState<Set<string>>(new Set());
  const [archivingIdea, setArchivingIdea] = useState<Idea | null>(null);
  const [archiveRevenue, setArchiveRevenue] = useState("");
  const [archiveDate, setArchiveDate] = useState("");

  // 同步 ideas 到 ref，供定时器读取最新值
  useEffect(() => {
    ideasRef.current = ideas;
  }, [ideas]);

  // 从 localStorage 恢复活跃想法（仅首次 mount）
  useEffect(() => {
    try {
      const raw = localStorage.getItem("fleeting_ideas");
      if (raw) {
        const parsed = JSON.parse(raw) as Idea[];
        setIdeas(parsed);
      }
    } catch {
      // 数据损坏时静默忽略，使用空数组
    }
    setHydrated(true);
  }, []);

  // ideas 变化时自动持久化（跳过首次空数组的写入）
  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("fleeting_ideas", JSON.stringify(ideas));
  }, [ideas, hydrated]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("onboard") === "1") {
      setShowOnboarding(true);
      return;
    }
    // 从归档页跳转过来时自动打开新增弹窗
    if (params.get("add") === "1") {
      setShowAddModal(true);
      // 清除 URL 参数，避免刷新后重复弹出
      window.history.replaceState({}, "", "/");
    }
    const visited = localStorage.getItem("fleeting_onboarded");
    if (!visited) {
      setShowOnboarding(true);
    }
  }, []);

  useEffect(() => {
    if (showOnboarding) return;
    const interval = setInterval(() => {
      const newNow = Date.now();
      setNow(newNow);

      // 跨阈值脉冲检测
      const currentIdeas = ideasRef.current;
      const activeIds = new Set(currentIdeas.map((i) => i.id));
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

      // 清理已删除想法的脏数据
      Object.keys(prevAnchorCounts.current).forEach((id) => {
        if (!activeIds.has(id)) {
          delete prevAnchorCounts.current[id];
        }
      });

      if (newPulsing.size > 0) {
        setPulsingIds(newPulsing);
        if (pulseTimeoutRef.current) clearTimeout(pulseTimeoutRef.current);
        pulseTimeoutRef.current = setTimeout(() => setPulsingIds(new Set()), 300);
      }
    }, 50);
    return () => {
      clearInterval(interval);
      if (pulseTimeoutRef.current) clearTimeout(pulseTimeoutRef.current);
    };
  }, [showOnboarding, regionConfig]);

  const handleOnboardingComplete = useCallback(() => {
    localStorage.setItem("fleeting_onboarded", "true");
    setShowOnboarding(false);
  }, []);

  const handleAddIdea = (e: React.FormEvent) => {
    e.preventDefault();
    if (ideas.length >= MAX_IDEAS) {
      setShowAddModal(false);
      setShowLimitWarning(true);
      return;
    }
    if (!title || !revenue || !days) return;

    const initialVal = parseFloat(revenue);
    const targetTime = Date.now() + parseInt(days) * 24 * 60 * 60 * 1000;

    const newIdea: Idea = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      initialValue: initialVal,
      createdAt: Date.now(),
      targetDate: targetTime,
      status: "unstarted",
      petType: addPet === "global" ? undefined : addPet,
    };

    setIdeas((prev) => [...prev, newIdea]);
    setTitle("");
    setRevenue("");
    setDays("30");
    setAddPet("global");
    setShowAddModal(false);
  };

  const changeStatus = (id: string, newStatus: IdeaStatus) => {
    setIdeas((prev) =>
      prev.map((idea) =>
        idea.id === id ? { ...idea, status: newStatus } : idea
      )
    );
    // 完成时触发庆祝动画
    if (newStatus === "completed") {
      setCelebratingId(id);
      setTimeout(() => setCelebratingId(null), 2000);
    }
  };

  const archiveIdea = (id: string, actualRevenue?: number, completionDate?: number) => {
    // 从 ref 读取当前想法（避免在 setIdeas 回调中产生副作用）
    const idea = ideasRef.current.find((i) => i.id === id);
    if (!idea) return;
    const finalVal = actualRevenue ?? calculateCurrentValue(idea, now);

    // 写入归档记录
    const existing: {
      id: string;
      title: string;
      initialValue: number;
      finalValue: number;
      archivedAt: number;
      completedAt: number;
    }[] = JSON.parse(
      localStorage.getItem("fleeting_archived") || "[]"
    );
    existing.push({
      id: idea.id,
      title: idea.title,
      initialValue: idea.initialValue,
      finalValue: finalVal,
      archivedAt: Date.now(),
      completedAt: completionDate ?? (idea.status === "completed" ? Date.now() : 0),
    });
    localStorage.setItem("fleeting_archived", JSON.stringify(existing));

    // 从活跃列表中移除
    setIdeas((prev) => prev.filter((i) => i.id !== id));
  };

  const openArchiveModal = (idea: Idea) => {
    const currentVal = calculateCurrentValue(idea, now);
    setArchivingIdea(idea);
    setArchiveRevenue(String(currentVal));
    // 默认日期为今天
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    setArchiveDate(`${yyyy}-${mm}-${dd}`);
  };

  const handleArchiveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!archivingIdea) return;
    const revenue = parseFloat(archiveRevenue);
    const dateTimestamp = new Date(archiveDate).getTime();
    archiveIdea(archivingIdea.id, revenue, dateTimestamp);
    setArchivingIdea(null);
  };

  const deleteIdea = (id: string) => {
    setIdeas((prev) => prev.filter((i) => i.id !== id));
  };

  const openEditModal = (idea: Idea) => {
    setEditingIdea(idea);
    setEditTitle(idea.title);
    setEditRevenue(String(idea.initialValue));
    const remainingDays = Math.max(1, Math.ceil((idea.targetDate - Date.now()) / 86400000));
    setEditDays(String(remainingDays));
    setOriginalEditDays(remainingDays);
    setEditPet(idea.petType ?? "global");
  };

  const handleEditIdea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingIdea) return;
    setIdeas(prev => prev.map(idea =>
      idea.id === editingIdea.id
        ? {
            ...idea,
            title: editTitle,
            initialValue: parseFloat(editRevenue),
            targetDate: Date.now() + parseInt(editDays) * 86400000,
            petType: editPet === "global" ? undefined : editPet,
          }
        : idea
    ));
    setEditingIdea(null);
  };

  const restartIdea = (id: string) => {
    // 标记重启中，禁用进度条 transition
    setRestartingIds(prev => new Set(prev).add(id));
    setTimeout(() => {
      setRestartingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 200);

    setIdeas(prev => prev.map(idea =>
      idea.id === id
        ? {
            ...idea,
            status: "unstarted" as IdeaStatus,
            createdAt: Date.now(),
            targetDate: Date.now() + 30 * 86400000,
          }
        : idea
    ));
  };

  if (showOnboarding) {
    return <OnboardingGuide onComplete={handleOnboardingComplete} />;
  }

  const totalLostValue = ideas.reduce(
    (sum, idea) =>
      sum + (idea.initialValue - calculateCurrentValue(idea, now)),
    0
  );

  // 总剩余金额
  const totalRemainingValue = ideas.reduce(
    (sum, idea) => sum + calculateCurrentValue(idea, now),
    0
  );

  // 伴侣健康度（全局，用于 Header 无 idea 时的备用）
  const totalInitialValue = ideas.reduce((sum, i) => sum + i.initialValue, 0);
  const catHealth = ideas.length === 0
    ? -1
    : totalInitialValue > 0
    ? Math.max(0, Math.min(1, 1 - totalLostValue / totalInitialValue))
    : 1;

  return (
    <div className="min-h-screen font-sans selection:bg-red-500/30" style={{ backgroundColor: "var(--theme-bg)", color: "var(--theme-text)", paddingBottom: "calc(6rem + env(safe-area-inset-bottom))" }}>
      {showLimitWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="border border-red-500/30 p-8 rounded-2xl max-w-md w-full shadow-2xl shadow-red-900/20 text-center animate-bounce-in" style={{ backgroundColor: "var(--theme-card)" }}>
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="text-red-500 w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black mb-2" style={{ color: "var(--theme-text)" }}>
              {t("limit_title")}
            </h3>
            <p className="mb-8 leading-relaxed" style={{ color: "var(--theme-text-sec)" }}>
              {t("limit_body_1", { max: MAX_IDEAS })}
              <br />
              <br />
              <span className="font-bold" style={{ color: "var(--theme-text)" }}>
                {t("limit_body_2")}
              </span>
            </p>
            <button
              onClick={() => setShowLimitWarning(false)}
              className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-neutral-200 transition-colors"
            >
              {t("limit_button")}
            </button>
          </div>
        </div>
      )}

      {deletingIdea && (() => {
        const deleteCurrentValue = calculateCurrentValue(deletingIdea, now);
        const isDead = deleteCurrentValue <= 0 && deletingIdea.status !== "completed";
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className={`border p-8 rounded-2xl max-w-md w-full shadow-2xl text-center animate-bounce-in ${isDead ? "border-neutral-700 shadow-neutral-900/20" : "border-amber-500/30 shadow-amber-900/20"}`} style={{ backgroundColor: "var(--theme-card)" }}>
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 ${isDead ? "" : "bg-amber-500/10"}`} style={isDead ? { backgroundColor: "var(--theme-border)" } : {}}>
                {isDead
                  ? <Trash2 className="w-8 h-8" style={{ color: "var(--theme-text-muted)" }} />
                  : <Zap className="text-amber-500 w-8 h-8" />
                }
              </div>
              <h3 className="text-2xl font-black mb-2" style={{ color: "var(--theme-text)" }}>
                {isDead ? t("delete_dead_title") : t("delete_confirm_title")}
              </h3>
              <p className="mb-8 leading-relaxed" style={{ color: "var(--theme-text-sec)" }}>
                {isDead ? t("delete_dead_body") : t("delete_confirm_body")}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeletingIdea(null)}
                  className="flex-1 py-3 bg-white text-black font-bold rounded-xl hover:bg-neutral-200 transition-colors"
                >
                  {isDead ? t("delete_confirm_cancel") : t("delete_confirm_cancel")}
                </button>
                <button
                  onClick={() => {
                    deleteIdea(deletingIdea!.id);
                    setDeletingIdea(null);
                  }}
                  className="flex-1 py-3 bg-red-500/20 text-red-400 font-bold rounded-xl hover:bg-red-500/30 border border-red-500/20 transition-colors"
                >
                  {isDead ? t("delete_confirm_ok") : t("delete_confirm_ok")}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {archivingIdea && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="border border-emerald-500/20 p-8 rounded-2xl max-w-md w-full shadow-2xl shadow-emerald-900/20 animate-bounce-in" style={{ backgroundColor: "var(--theme-card)" }}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black" style={{ color: "var(--theme-text)" }}>
                {t("archive_modal_title")}
              </h3>
              <button
                onClick={() => setArchivingIdea(null)}
                className="p-1 hover:opacity-80 transition-colors"
                style={{ color: "var(--theme-text-muted)" }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm mb-4 font-bold truncate" style={{ color: "var(--theme-text-sec)" }}>
              {archivingIdea.title}
            </p>
            <form onSubmit={handleArchiveSubmit} className="space-y-4">
              <div>
                <label className="text-xs uppercase tracking-wider mb-2 block font-bold" style={{ color: "var(--theme-text-muted)" }}>
                  {t("archive_actual_revenue")}
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3.5 w-4 h-4" style={{ color: "var(--theme-text-muted)" }} />
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    className="w-full border rounded-xl pl-9 pr-4 py-3 focus:outline-none transition-colors tabular-nums"
                    style={{ backgroundColor: "var(--theme-input)", borderColor: "var(--theme-border)", color: "var(--theme-text)" }}
                    value={archiveRevenue}
                    onChange={(e) => setArchiveRevenue(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider mb-2 block font-bold" style={{ color: "var(--theme-text-muted)" }}>
                  {t("archive_completion_date")}
                </label>
                <input
                  required
                  type="date"
                  className="w-full border rounded-xl px-4 py-3 focus:outline-none transition-colors"
                  style={{ backgroundColor: "var(--theme-input)", borderColor: "var(--theme-border)", color: "var(--theme-text)" }}
                  value={archiveDate}
                  onChange={(e) => setArchiveDate(e.target.value)}
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-400 transition-all active:scale-95 flex items-center justify-center gap-2 mt-2"
              >
                <Archive className="w-4 h-4" /> {t("archive_submit")}
              </button>
            </form>
          </div>
        </div>
      )}

      {editingIdea && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="border p-8 rounded-2xl max-w-lg w-full shadow-2xl animate-bounce-in" style={{ backgroundColor: "var(--theme-card)", borderColor: "var(--theme-border)" }}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black" style={{ color: "var(--theme-text)" }}>
                {t("edit_title")}
              </h3>
              <button
                onClick={() => setEditingIdea(null)}
                className="p-1 hover:opacity-80 transition-colors"
                style={{ color: "var(--theme-text-muted)" }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditIdea} className="space-y-4">
              <div>
                <label className="text-xs uppercase tracking-wider mb-2 block font-bold" style={{ color: "var(--theme-text-muted)" }}>
                  {t("idea_desc")}
                </label>
                <input
                  required
                  type="text"
                  placeholder={t("idea_desc_placeholder")}
                  className="w-full border rounded-xl px-4 py-3 focus:outline-none transition-colors"
                  style={{ backgroundColor: "var(--theme-input)", borderColor: "var(--theme-border)", color: "var(--theme-text)" }}
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-xs uppercase tracking-wider mb-2 block font-bold" style={{ color: "var(--theme-text-muted)" }}>
                    {t("expected_revenue")}
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3.5 w-4 h-4" style={{ color: "var(--theme-text-muted)" }} />
                    <input
                      required
                      type="number"
                      placeholder="1000000"
                      className="w-full border rounded-xl pl-9 pr-4 py-3 focus:outline-none transition-colors tabular-nums"
                      style={{ backgroundColor: "var(--theme-input)", borderColor: "var(--theme-border)", color: "var(--theme-text)" }}
                      value={editRevenue}
                      onChange={(e) => setEditRevenue(e.target.value)}
                    />
                  </div>
                </div>
                <div className="w-36">
                  <label className="text-xs uppercase tracking-wider mb-2 block font-bold" style={{ color: "var(--theme-text-muted)" }}>
                    {t("deadline_days")}
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-3.5 w-4 h-4" style={{ color: "var(--theme-text-muted)" }} />
                    <input
                      required
                      type="number"
                      min="1"
                      className="w-full border rounded-xl pl-9 pr-4 py-3 focus:outline-none transition-colors tabular-nums"
                      style={{ backgroundColor: "var(--theme-input)", borderColor: "var(--theme-border)", color: "var(--theme-text)" }}
                      value={editDays}
                      onChange={(e) => setEditDays(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider mb-2 block font-bold" style={{ color: "var(--theme-text-muted)" }}>
                  {t("companion_select")}
                </label>
                <div className="flex gap-2 flex-wrap">
                  {([
                    { key: "global" as const, label: t("companion_global"), icon: "🌐" },
                    { key: "cat" as PetType, label: t("companion_cat"), icon: "🐱" },
                    { key: "dog" as PetType, label: t("companion_dog"), icon: "🐶" },
                    { key: "plant" as PetType, label: t("companion_plant"), icon: "🌱" },
                    { key: "number" as PetType, label: t("companion_number"), icon: "🔢" },
                  ]).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setEditPet(opt.key)}
                      className={`px-3 py-2 rounded-xl text-sm font-bold border transition-all ${
                        editPet === opt.key
                          ? "bg-white text-black border-white"
                          : ""
                      }`}
                      style={editPet === opt.key ? {} : { backgroundColor: "var(--theme-border)", borderColor: "var(--theme-border)", color: "var(--theme-text-sec)" }}
                    >
                      {opt.icon} {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              {parseInt(editDays) !== originalEditDays && originalEditDays > 0 && (
                <div className={`p-3 rounded-xl border text-xs leading-relaxed ${
                  parseInt(editDays) > originalEditDays
                    ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                    : "bg-blue-500/10 border-blue-500/20 text-blue-400"
                }`}>
                  <span className="font-bold">
                    {parseInt(editDays) > originalEditDays
                      ? t("edit_deadline_extend")
                      : t("edit_deadline_shorten")
                    }
                  </span>
                </div>
              )}
              <button
                type="submit"
                className="w-full py-3.5 bg-white text-black font-bold rounded-xl hover:bg-neutral-200 transition-all active:scale-95 flex items-center justify-center gap-2 mt-2"
              >
                <Pencil className="w-4 h-4" /> {t("edit_submit")}
              </button>
            </form>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="border p-8 rounded-2xl max-w-lg w-full shadow-2xl animate-bounce-in" style={{ backgroundColor: "var(--theme-card)", borderColor: "var(--theme-border)" }}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black" style={{ color: "var(--theme-text)" }}>
                {t("add_title")}
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 hover:opacity-80 transition-colors"
                style={{ color: "var(--theme-text-muted)" }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddIdea} className="space-y-4">
              <div>
                <label className="text-xs uppercase tracking-wider mb-2 block font-bold" style={{ color: "var(--theme-text-muted)" }}>
                  {t("idea_desc")}
                </label>
                <input
                  required
                  type="text"
                  placeholder={t("idea_desc_placeholder")}
                  className="w-full border rounded-xl px-4 py-3 focus:outline-none transition-colors"
                  style={{ backgroundColor: "var(--theme-input)", borderColor: "var(--theme-border)", color: "var(--theme-text)" }}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-xs uppercase tracking-wider mb-2 block font-bold" style={{ color: "var(--theme-text-muted)" }}>
                    {t("expected_revenue")}
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3.5 w-4 h-4" style={{ color: "var(--theme-text-muted)" }} />
                    <input
                      required
                      type="number"
                      placeholder="1000000"
                      className="w-full border rounded-xl pl-9 pr-4 py-3 focus:outline-none transition-colors tabular-nums"
                      style={{ backgroundColor: "var(--theme-input)", borderColor: "var(--theme-border)", color: "var(--theme-text)" }}
                      value={revenue}
                      onChange={(e) => setRevenue(e.target.value)}
                    />
                  </div>
                </div>
                <div className="w-36">
                  <label className="text-xs uppercase tracking-wider mb-2 block font-bold" style={{ color: "var(--theme-text-muted)" }}>
                    {t("deadline_days")}
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-3.5 w-4 h-4" style={{ color: "var(--theme-text-muted)" }} />
                    <input
                      required
                      type="number"
                      min="1"
                      className="w-full border rounded-xl pl-9 pr-4 py-3 focus:outline-none transition-colors tabular-nums"
                      style={{ backgroundColor: "var(--theme-input)", borderColor: "var(--theme-border)", color: "var(--theme-text)" }}
                      value={days}
                      onChange={(e) => setDays(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider mb-2 block font-bold" style={{ color: "var(--theme-text-muted)" }}>
                  {t("companion_select")}
                </label>
                <div className="flex gap-2 flex-wrap">
                  {([
                    { key: "global" as const, label: t("companion_global"), icon: "🌐" },
                    { key: "cat" as PetType, label: t("companion_cat"), icon: "🐱" },
                    { key: "dog" as PetType, label: t("companion_dog"), icon: "🐶" },
                    { key: "plant" as PetType, label: t("companion_plant"), icon: "🌱" },
                    { key: "number" as PetType, label: t("companion_number"), icon: "🔢" },
                  ]).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setAddPet(opt.key)}
                      className={`px-3 py-2 rounded-xl text-sm font-bold border transition-all ${
                        addPet === opt.key
                          ? "bg-white text-black border-white"
                          : ""
                      }`}
                      style={addPet === opt.key ? {} : { backgroundColor: "var(--theme-border)", borderColor: "var(--theme-border)", color: "var(--theme-text-sec)" }}
                    >
                      {opt.icon} {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3.5 bg-white text-black font-bold rounded-xl hover:bg-neutral-200 transition-all active:scale-95 flex items-center justify-center gap-2 mt-2"
              >
                <Plus className="w-4 h-4" /> {t("submit_idea")}
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-6">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end border-b pb-6 gap-6" style={{ borderColor: "var(--theme-border)" }}>
          <div>
            <h1 className="text-4xl font-black tracking-tighter mb-2 flex items-center gap-3" style={{ color: "var(--theme-text)" }}>
              <Zap className="text-yellow-500 fill-yellow-500" /> Fleeting
            </h1>
            <p className="text-sm" style={{ color: "var(--theme-text-muted)" }}>
              {t("app_subtitle", { count: ideas.length, max: MAX_IDEAS })}
            </p>
          </div>

          <div className="flex items-end gap-6">
            <div className="text-right">
              <span className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--theme-text-muted)" }}>
                {t("evaporated")}
              </span>
              <p className="text-xl font-mono text-red-500 font-bold tabular-nums">
                -{formatMoneyCompact(totalLostValue, regionConfig)}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--theme-text-muted)" }}>
                {t("total_remaining")}
              </span>
              <p className="text-xl font-mono text-emerald-400 font-bold tabular-nums">
                {formatMoneyCompact(totalRemainingValue, regionConfig)}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--theme-text-muted)" }}>
                {t("active_ideas")}
              </span>
              <p className="text-xl font-mono font-bold tabular-nums" style={{ color: "var(--theme-text)" }}>
                {ideas.length}/{MAX_IDEAS}
              </p>
            </div>
          </div>
        </header>

        <div className="space-y-4">
          {ideas.length === 0 && (
            <div className="text-center py-20 border border-dashed rounded-2xl" style={{ borderColor: "var(--theme-border)", backgroundColor: "var(--theme-card)" }}>
              <Zap className="w-12 h-12 mx-auto mb-4" style={{ color: "var(--theme-text-muted)" }} />
              <p style={{ color: "var(--theme-text-muted)" }}>
                {t("empty_title")}
              </p>
            </div>
          )}

          {ideas.map((idea) => {
            const currentVal = calculateCurrentValue(idea, now);
            const lostVal = idea.initialValue - currentVal;
            const evapPercent = idea.initialValue > 0 ? lostVal / idea.initialValue : 0;
            const currentStageIdx = STATUS_KEYS.findIndex((s) => s.key === idea.status);

            // 已完成用固定绿色，未完成用连续蒸发渐变色
            const isCompleted = idea.status === "completed";
            // 失败：金额归零且未完成
            const isFailed = currentVal <= 0 && !isCompleted;
            const borderStyle = isCompleted ? undefined : getEvapBorderStyle(evapPercent);
            const glowStyle = isCompleted ? null : getEvapGlowStyle(evapPercent);
            const barColor = isCompleted ? "#10b981" : getEvapColor(evapPercent);

            // 每个 idea 的伴侣健康度 = 1 - 蒸发比例
            const ideaHealth = idea.initialValue > 0
              ? Math.max(0, Math.min(1, currentVal / idea.initialValue))
              : idea.status === "completed" ? 1 : 0;

            return (
              <div
                key={idea.id}
                className={`relative overflow-hidden group border py-5 px-6 rounded-2xl transition-all duration-500 ${isCompleted ? STATUS_BORDER[idea.status] : ""} ${isFailed ? "border-neutral-700/50" : ""} ${pulsingIds.has(idea.id) ? "animate-pulse-border" : ""}`}
                style={{ ...borderStyle, backgroundColor: "var(--theme-card)" }}
              >
                {glowStyle && (
                  <div
                    className="absolute top-0 right-0 w-64 h-full pointer-events-none"
                    style={glowStyle}
                  />
                )}

                {/* 庆祝粒子动画 */}
                {celebratingId === idea.id && (
                  <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
                    {Array.from({ length: 18 }).map((_, i) => {
                      const colors = ["#fbbf24", "#f472b6", "#4ade80", "#60a5fa", "#fb923c", "#a78bfa"];
                      const color = colors[i % colors.length];
                      const left = `${10 + ((i * 47) % 80)}%`;
                      const delay = `${(i * 80) % 600}ms`;
                      const particleSize = 4 + (i % 3) * 2;
                      return (
                        <div
                          key={i}
                          className="absolute rounded-sm animate-celebrate-particle"
                          style={{
                            left,
                            bottom: "30%",
                            width: particleSize,
                            height: particleSize,
                            backgroundColor: color,
                            animationDelay: delay,
                          }}
                        />
                      );
                    })}
                  </div>
                )}

                {/* 失败：玻璃碎裂 + 浮动文案 */}
                {isFailed && (
                  <>
                    {/* 玻璃碎片层：9块不规则碎片覆盖卡片 */}
                    <div className="absolute inset-0 z-20 rounded-2xl overflow-hidden pointer-events-none">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                        <div key={i} className={`glass-shard glass-shard-${i} inset-0`} />
                      ))}
                    </div>

                    {/* 裂纹SVG层 */}
                    <div className="absolute inset-0 z-[21] rounded-2xl overflow-hidden pointer-events-none">
                      <svg
                        className="crack-svg absolute inset-0 w-full h-full"
                        viewBox="0 0 400 200"
                        preserveAspectRatio="none"
                      >
                        <line x1="200" y1="30" x2="80" y2="80" stroke="var(--crack-stroke, rgba(255,255,255,0.3))" strokeWidth="0.8" strokeDasharray="200" style={{ animation: "crackAppear 0.8s ease-out both" }} />
                        <line x1="200" y1="30" x2="320" y2="70" stroke="var(--crack-stroke, rgba(255,255,255,0.25))" strokeWidth="0.6" strokeDasharray="200" style={{ animation: "crackAppear 0.8s ease-out 0.05s both" }} />
                        <line x1="200" y1="30" x2="150" y2="170" stroke="var(--crack-stroke, rgba(255,255,255,0.2))" strokeWidth="0.5" strokeDasharray="200" style={{ animation: "crackAppear 0.8s ease-out 0.1s both" }} />
                        <line x1="200" y1="30" x2="280" y2="160" stroke="var(--crack-stroke, rgba(255,255,255,0.2))" strokeWidth="0.5" strokeDasharray="200" style={{ animation: "crackAppear 0.8s ease-out 0.08s both" }} />
                        <line x1="80" y1="80" x2="30" y2="140" stroke="var(--crack-stroke, rgba(255,255,255,0.15))" strokeWidth="0.4" strokeDasharray="200" style={{ animation: "crackAppear 0.8s ease-out 0.15s both" }} />
                        <line x1="320" y1="70" x2="370" y2="130" stroke="var(--crack-stroke, rgba(255,255,255,0.15))" strokeWidth="0.4" strokeDasharray="200" style={{ animation: "crackAppear 0.8s ease-out 0.12s both" }} />
                      </svg>
                    </div>

                    {/* 浮动文案层：透明背景，文案叠加在碎裂卡片上方 */}
                    <div className="absolute inset-0 z-[22] rounded-2xl flex items-center justify-center p-4 pointer-events-none">
                      <div className="animate-gentle-float">
                        <div className="animate-float-in text-center pointer-events-auto">
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <TrendingDown className="w-5 h-5 text-red-400/80" />
                          <span className="text-sm font-black text-red-400/90 uppercase tracking-widest">
                            {t("failed_title")}
                          </span>
                        </div>
                        <p className="text-xs mb-4" style={{ color: "var(--theme-text-muted)" }}>
                          {idea.title} · {formatMoneyByRegion(idea.initialValue, regionConfig)}
                        </p>
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => restartIdea(idea.id)}
                            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-all duration-200 hover:scale-105"
                            style={{ backgroundColor: "rgba(255,255,255,0.12)", color: "var(--theme-text)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.15)" }}
                          >
                            <RotateCcw className="w-3.5 h-3.5" /> {t("restart_idea")}
                          </button>
                          <button
                            onClick={() => setDeletingIdea(idea)}
                            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-all duration-200 hover:scale-105"
                            style={{ backgroundColor: "rgba(239,68,68,0.15)", color: "#ef4444", backdropFilter: "blur(8px)", border: "1px solid rgba(239,68,68,0.2)" }}
                          >
                            <Trash2 className="w-3.5 h-3.5" /> 删除
                          </button>
                        </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                <div className={`space-y-3 relative z-10 ${isFailed ? "opacity-30 saturate-0" : ""}`}>
                  {/* 第1行：伴侣 + 标题 + 金额 */}
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0">
                      <MiniPet health={ideaHealth} size={36} petOverride={idea.petType} />
                    </div>
                    <h3 className="flex-1 min-w-0 text-xl font-bold group-hover:opacity-80 transition-colors truncate" style={{ color: "var(--theme-text)" }}>
                      {idea.title}
                    </h3>
                    <p
                      className={`flex-shrink-0 text-2xl font-bold font-mono tabular-nums tracking-tighter ${
                        isCompleted
                          ? "text-emerald-400"
                          : idea.status === "unstarted"
                          ? ""
                          : ""
                      }`}
                      style={isCompleted ? {} : idea.status === "unstarted" ? { color: "var(--theme-text)" } : { color: "var(--theme-text-sec)" }}
                    >
                      {formatMoneyByRegion(currentVal, regionConfig)}
                    </p>
                  </div>

                  {/* 第2行：元信息 + 操作 */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-xs font-mono" style={{ color: "var(--theme-text-muted)" }}>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {new Date(idea.targetDate).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-3 h-3" /> {formatMoneyByRegion(idea.initialValue, regionConfig)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {idea.status === "completed" && (
                        <button
                          onClick={() => openArchiveModal(idea)}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-emerald-500/20 text-emerald-400 font-bold rounded-lg hover:bg-emerald-500/30 border border-emerald-500/20 transition-colors"
                        >
                          <Archive className="w-3.5 h-3.5" /> {t("archive")}
                        </button>
                      )}
                      {!isFailed && (
                        <button
                          onClick={() => openEditModal(idea)}
                          className="p-1.5 text-neutral-600 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => setDeletingIdea(idea)}
                        className="p-1.5 text-neutral-600 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* 第3行：进度条（非完成态） */}
                  {idea.status !== "completed" && (
                    <div className="space-y-1.5">
                      <div className="h-1.5 rounded-full overflow-hidden"
                        style={{ backgroundColor: `${barColor}22` }}
                      >
                        <div
                          className={`h-full rounded-full ${restartingIds.has(idea.id) ? "" : "transition-all duration-1000"}`}
                          style={{
                            width: `${Math.max(0, (currentVal / idea.initialValue) * 100)}%`,
                            backgroundColor: barColor,
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-mono text-red-500/80 flex items-center gap-1">
                          <TrendingDown className="w-3 h-3" />
                          {t("evaporated")} {formatMoneyByRegion(lostVal, regionConfig)}
                        </p>
                        <EvaporationDisplay
                          evaporatedAmount={lostVal}
                          regionConfig={regionConfig}
                          pulsing={pulsingIds.has(idea.id)}
                        />
                      </div>
                    </div>
                  )}

                  {/* 第4行：状态推进 */}
                  <div className="flex items-center gap-1">
                    {STATUS_KEYS.map((stage, idx) => {
                      const isCurrent = idx === currentStageIdx;
                      const isPast = idx < currentStageIdx;
                      return (
                        <button
                          key={stage.key}
                          onClick={() => changeStatus(idea.id, stage.key)}
                          className="flex-1 group/step relative"
                        >
                          <div className={`h-1.5 rounded-full transition-all duration-300 ${
                            isPast ? stage.color
                            : isCurrent ? stage.activeColor
                            : ""
                          }`} style={isPast || isCurrent ? {} : { backgroundColor: "var(--theme-border)" }} />
                          <span className={`block text-center mt-1.5 text-[10px] font-bold transition-colors ${
                            isCurrent ? "" : "group-hover/step:opacity-80"
                          }`} style={isCurrent ? { color: "var(--theme-text)" } : { color: "var(--theme-text-muted)" }}>
                            {t(STATUS_KEY_MAP[stage.key])}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 backdrop-blur-lg border-t" style={{ backgroundColor: "var(--theme-nav)", borderColor: "var(--theme-border)", paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="max-w-md mx-auto flex items-center justify-around py-3">
          <Link
            href="/"
            className="flex flex-col items-center gap-1"
            style={{ color: "var(--theme-text)" }}
          >
            <HomeIcon className="w-5 h-5" />
            <span className="text-[10px] font-bold">{t("home")}</span>
          </Link>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex flex-col items-center gap-1 text-rose-500 active:scale-90 transition"
          >
            <div className="w-12 h-12 bg-rose-500 rounded-full flex items-center justify-center -mt-6 shadow-lg shadow-rose-500/30">
              <Plus className="w-6 h-6 text-white" />
            </div>
            <span className="text-[10px] font-bold">{t("add")}</span>
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="flex flex-col items-center gap-1 hover:opacity-80 transition-colors active:scale-90"
            style={{ color: "var(--theme-text-muted)" }}
          >
            <Settings className="w-5 h-5" />
            <span className="text-[10px] font-bold">{t("settings")}</span>
          </button>
        </div>
      </div>

      <SettingsDrawer open={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}
