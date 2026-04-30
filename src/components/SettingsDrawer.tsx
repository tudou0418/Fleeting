"use client";

import { useState, useEffect, useCallback } from "react";
import { Settings, Globe, PawPrint, Archive, X, Moon, Sun } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import { useTheme } from "./ThemeProvider";
import type { Locale } from "@/lib/i18n";
import type { PetType } from "./pets";
import { getStoredPet, setStoredPet } from "./pets";

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
}

export default function SettingsDrawer({ open, onClose }: SettingsDrawerProps) {
  const { t, locale, setLocale } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [pet, setPet] = useState<PetType>("cat");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open && mounted) {
      setPet(getStoredPet());
    }
  }, [open, mounted]);

  const handleLocaleChange = useCallback((newLocale: Locale) => {
    setLocale(newLocale);
  }, [setLocale]);

  const handlePetChange = useCallback((newPet: PetType) => {
    setPet(newPet);
    setStoredPet(newPet);
    // Dispatch custom event for same-tab update
    window.dispatchEvent(new Event("pet-changed"));
  }, []);

  if (!mounted) return null;

  const PET_OPTIONS: { key: PetType; label: string; icon: string }[] = [
    { key: "cat", label: t("companion_cat"), icon: "🐱" },
    { key: "dog", label: t("companion_dog"), icon: "🐶" },
    { key: "plant", label: t("companion_plant"), icon: "🌱" },
    { key: "number", label: t("companion_number"), icon: "123" },
  ];

  const LOCALE_OPTIONS: { key: Locale; label: string }[] = [
    { key: "zh", label: "中文" },
    { key: "en", label: "EN" },
  ];

  return (
    <>
      {/* 背景遮罩 */}
      {open && (
        <div
          className="fixed inset-0 z-50 backdrop-blur-sm"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.6)" }}
          onClick={onClose}
        />
      )}

      {/* 抽屉面板 */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-50 border-t rounded-t-2xl transition-transform duration-300 ease-out ${
          open ? "translate-y-0" : "translate-y-full"
        }`}
        style={{ maxHeight: "80vh", backgroundColor: "var(--theme-card)", borderColor: "var(--theme-border)" }}
      >
        {/* 标题栏 */}
        <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: "var(--theme-border)" }}>
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5" style={{ color: "var(--theme-text-muted)" }} />
            <h2 className="text-lg font-bold" style={{ color: "var(--theme-text)" }}>{t("settings")}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 transition-colors"
            style={{ color: "var(--theme-text-muted)" }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-6 overflow-y-auto" style={{ maxHeight: "calc(80vh - 60px)" }}>
          {/* 语言切换 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Globe className="w-4 h-4" style={{ color: "var(--theme-text-muted)" }} />
              <span className="text-sm font-bold" style={{ color: "var(--theme-text-sec)" }}>{t("language")}</span>
            </div>
            <div className="flex gap-2">
              {LOCALE_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => handleLocaleChange(opt.key)}
                  className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                    locale === opt.key
                      ? "bg-white text-black"
                      : "hover:opacity-80"
                  }`}
                  style={locale === opt.key ? {} : { backgroundColor: "var(--theme-border)", color: "var(--theme-text-sec)" }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 主题切换 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sun className="w-4 h-4" style={{ color: "var(--theme-text-muted)" }} />
              <span className="text-sm font-bold" style={{ color: "var(--theme-text-sec)" }}>{t("theme")}</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setTheme("dark")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  theme === "dark"
                    ? "bg-white text-black"
                    : "hover:opacity-80"
                }`}
                style={theme === "dark" ? {} : { backgroundColor: "var(--theme-border)", color: "var(--theme-text-sec)" }}
              >
                <Moon className="w-4 h-4" />
                {t("theme_dark")}
              </button>
              <button
                onClick={() => setTheme("light")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  theme === "light"
                    ? "bg-white text-black"
                    : "hover:opacity-80"
                }`}
                style={theme === "light" ? {} : { backgroundColor: "var(--theme-border)", color: "var(--theme-text-sec)" }}
              >
                <Sun className="w-4 h-4" />
                {t("theme_light")}
              </button>
            </div>
          </div>

          {/* 伴侣选择 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <PawPrint className="w-4 h-4" style={{ color: "var(--theme-text-muted)" }} />
              <span className="text-sm font-bold" style={{ color: "var(--theme-text-sec)" }}>{t("companion_select")}</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {PET_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => handlePetChange(opt.key)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl transition-all ${
                    pet === opt.key
                      ? "border"
                      : "hover:opacity-80"
                  }`}
                  style={pet === opt.key 
                    ? { backgroundColor: "rgba(255,255,255,0.1)", borderColor: "rgba(255,255,255,0.2)" }
                    : { backgroundColor: "var(--theme-border)", borderColor: "var(--theme-border)" }
                  }
                >
                  <span className={`text-xl ${opt.key === "number" ? "font-mono text-base font-bold" : ""}`}>
                    {opt.icon}
                  </span>
                  <span className="text-xs font-bold" style={{ color: pet === opt.key ? "var(--theme-text)" : "var(--theme-text-muted)" }}>
                    {opt.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 归档记录 */}
          <div>
            <Link
              href="/archived"
              onClick={onClose}
              className="flex items-center justify-between p-3 rounded-xl transition-colors group hover:opacity-80"
              style={{ backgroundColor: "var(--theme-border)" }}
            >
              <div className="flex items-center gap-2">
                <Archive className="w-4 h-4" style={{ color: "var(--theme-text-muted)" }} />
                <span className="text-sm font-bold" style={{ color: "var(--theme-text-sec)" }}>{t("archive_records")}</span>
              </div>
              <span className="transition-colors" style={{ color: "var(--theme-text-muted)" }}>→</span>
            </Link>
          </div>

          {/* 版本 */}
          <p className="text-center text-xs font-mono pt-2" style={{ color: "var(--theme-text-muted)" }}>
            v1.0 Fleeting
          </p>
        </div>
      </div>
    </>
  );
}
