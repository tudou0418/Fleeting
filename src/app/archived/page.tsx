"use client";

import { useState, useEffect } from "react";
import { Archive, Zap, Trash2, DollarSign, Home as HomeIcon, Plus, Settings, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";
import { getRegionConfig, formatMoneyByRegion, DEFAULT_REGION_CONFIG } from "@/lib/region";
import EvaporationDisplay from "@/components/EvaporationDisplay";
import SettingsDrawer from "@/components/SettingsDrawer";
import { useLanguage } from "@/components/LanguageProvider";
import type { RegionConfig } from "@/types";

interface ArchivedItem {
  id: string;
  title: string;
  initialValue: number;
  finalValue: number;
  archivedAt: number;
  completedAt: number;
}

export default function ArchivedPage() {
  const { t } = useLanguage();
  const [regionConfig, setRegionConfig] = useState<RegionConfig>(DEFAULT_REGION_CONFIG);
  const [items, setItems] = useState<ArchivedItem[]>([]);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    setRegionConfig(getRegionConfig());
    const raw = localStorage.getItem("fleeting_archived") || "[]";
    setItems(JSON.parse(raw));
  }, []);

  const deleteItem = (id: string) => {
    const updated = items.filter((i) => i.id !== id);
    setItems(updated);
    localStorage.setItem("fleeting_archived", JSON.stringify(updated));
  };

  const clearAll = () => {
    setItems([]);
    localStorage.setItem("fleeting_archived", "[]");
  };

  const totalArchivedValue = items.reduce((sum, i) => sum + i.finalValue, 0);
  const totalInitialValue = items.reduce((sum, i) => sum + i.initialValue, 0);
  const totalLost = totalInitialValue - totalArchivedValue;

  return (
    <div className="min-h-screen font-sans selection:bg-red-500/30" style={{ backgroundColor: "var(--theme-bg)", color: "var(--theme-text)", paddingBottom: "calc(6rem + env(safe-area-inset-bottom))" }}>
      <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-6">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end border-b pb-6 gap-6" style={{ borderColor: "var(--theme-border)" }}>
          <div className="flex items-center gap-4">
            <h1 className="text-4xl font-black tracking-tighter flex items-center gap-3" style={{ color: "var(--theme-text)" }}>
              <Archive style={{ color: "var(--theme-text-muted)" }} /> {t("archive_title")}
            </h1>
            {items.length > 0 && (
              <button
                onClick={clearAll}
                className="text-[10px] hover:text-red-500 transition-colors font-bold uppercase tracking-wider border hover:border-red-500/30 px-2 py-0.5 rounded"
                style={{ color: "var(--theme-text-muted)", borderColor: "var(--theme-border)" }}
              >
                {t("clear_all")}
              </button>
            )}
          </div>
          <p className="text-sm" style={{ color: "var(--theme-text-muted)" }}>
            {t("archive_desc", { count: items.length })}
          </p>

          <div className="flex gap-8 items-end">
            <div className="text-right">
              <p className="text-xs uppercase tracking-widest font-bold mb-1" style={{ color: "var(--theme-text-muted)" }}>
                {t("realized")}
              </p>
              <p className="text-2xl font-mono text-emerald-400 font-bold tabular-nums">
                {formatMoneyByRegion(totalArchivedValue, regionConfig)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-widest font-bold mb-1" style={{ color: "var(--theme-text-muted)" }}>
                {t("lost_in_transit")}
              </p>
              <p className="text-2xl font-mono text-red-500 font-bold tabular-nums">
                - {formatMoneyByRegion(totalLost, regionConfig)}
              </p>
              <EvaporationDisplay
                evaporatedAmount={totalLost}
                regionConfig={regionConfig}
              />
            </div>
          </div>
        </header>

        {items.length === 0 ? (
          <div className="text-center py-20 border border-dashed rounded-2xl" style={{ borderColor: "var(--theme-border)", backgroundColor: "var(--theme-card)" }}>
            <Archive className="w-12 h-12 mx-auto mb-4" style={{ color: "var(--theme-text-muted)" }} />
            <p className="whitespace-pre-line" style={{ color: "var(--theme-text-muted)" }}>
              {t("archive_empty")}
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-white text-black font-bold rounded-xl hover:bg-neutral-200 transition-all active:scale-95"
            >
              <Zap className="w-4 h-4" /> {t("archive_empty_cta")}
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const retained = item.initialValue > 0 ? item.finalValue / item.initialValue : 0;
              const isSuccess = item.completedAt > 0;
              return (
                <div
                  key={item.id}
                  className={`relative border p-5 rounded-2xl flex flex-col md:flex-row justify-between gap-4 opacity-70 hover:opacity-100 transition-opacity group ${isSuccess ? "border-emerald-900/30" : "border-red-900/30"}`}
                  style={{ backgroundColor: "var(--theme-card)" }}
                >
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center gap-2">
                      {isSuccess ? (
                        <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                      )}
                      <h3 className="text-base font-bold truncate" style={{ color: "var(--theme-text)" }}>
                        {item.title}
                      </h3>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded flex-shrink-0 ${isSuccess ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"}`}>
                        {isSuccess ? t("archive_success") : t("archive_failed")}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-mono" style={{ color: "var(--theme-text-muted)" }}>
                      <span>
                        {t("archived_at")} {new Date(item.archivedAt).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-3 h-3" /> {t("initial")}:{" "}
                        {formatMoneyByRegion(item.initialValue, regionConfig)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--theme-text-muted)" }}>
                        {t("final_value")}
                      </p>
                      <p className={`text-lg font-mono font-bold ${isSuccess ? "text-emerald-400" : "text-red-400"}`}>
                        {formatMoneyByRegion(item.finalValue, regionConfig)}
                      </p>
                      <p className="text-[10px] mt-0.5" style={{ color: "var(--theme-text-muted)" }}>
                        {t("retained")} {(retained * 100).toFixed(1)}%
                      </p>
                    </div>
                    <button
                      onClick={() => deleteItem(item.id)}
                      className="p-1.5 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                      style={{ color: "var(--theme-text-muted)" }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="absolute bottom-0 left-0 w-full h-0.5 rounded-b-2xl overflow-hidden" style={{ backgroundColor: "var(--theme-border)" }}>
                    <div
                      className={`h-full ${isSuccess ? "bg-emerald-500/30" : "bg-red-500/20"}`}
                      style={{ width: `${retained * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 backdrop-blur-lg border-t" style={{ backgroundColor: "var(--theme-nav)", borderColor: "var(--theme-border)", paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="max-w-md mx-auto flex items-center justify-around py-3">
          <Link
            href="/"
            className="flex flex-col items-center gap-1 hover:opacity-80 transition-colors"
            style={{ color: "var(--theme-text-muted)" }}
          >
            <HomeIcon className="w-5 h-5" />
            <span className="text-[10px] font-bold">{t("home")}</span>
          </Link>
          <Link
            href="/?add=1"
            className="flex flex-col items-center gap-1 text-rose-500 active:scale-90 transition"
          >
            <div className="w-12 h-12 bg-rose-500 rounded-full flex items-center justify-center -mt-6 shadow-lg shadow-rose-500/30">
              <Plus className="w-6 h-6 text-white" />
            </div>
            <span className="text-[10px] font-bold">{t("add")}</span>
          </Link>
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
