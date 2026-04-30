"use client";

import { useState, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

const IMAGES = [
  "/img/step1.png",
  "/img/step2.png",
  "/img/step3.png",
  "/img/step4.png",
  "/img/setp5.png",
];

interface OnboardingGuideProps {
  onComplete: () => void;
}

export default function OnboardingGuide({ onComplete }: OnboardingGuideProps) {
  const { t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  const scrollTo = useCallback((index: number) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.offsetWidth, behavior: "smooth" });
    setActiveIndex(index);
  }, []);

  const goNext = useCallback(() => {
    if (activeIndex < IMAGES.length - 1) scrollTo(activeIndex + 1);
  }, [activeIndex, scrollTo]);

  const goPrev = useCallback(() => {
    if (activeIndex > 0) scrollTo(activeIndex - 1);
  }, [activeIndex, scrollTo]);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const index = Math.round(el.scrollLeft / el.offsetWidth);
    if (index !== activeIndex && index >= 0 && index < IMAGES.length) {
      setActiveIndex(index);
    }
  }, [activeIndex]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (touchStart === null) return;
      const diff = touchStart - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) goNext();
        else goPrev();
      }
      setTouchStart(null);
    },
    [touchStart, goNext, goPrev]
  );

  const isLast = activeIndex === IMAGES.length - 1;

  return (
    <div className="absolute inset-0 z-50 flex flex-col overflow-hidden">
      <div className="absolute top-4 right-5 z-30 bg-black/40 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-full">
        {activeIndex + 1}/{IMAGES.length}
      </div>

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="flex-1 flex overflow-x-auto snap-x snap-mandatory"
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          scrollSnapType: "x mandatory",
          WebkitOverflowScrolling: "touch",
        }}
      >
        {IMAGES.map((src, idx) => (
          <div
            key={idx}
            className="min-w-full h-full snap-center relative"
          >
            <img
              src={src}
              alt=""
              className="w-full h-full object-cover"
              draggable={false}
            />
          </div>
        ))}
      </div>

      {isLast && (
        <div className="absolute bottom-8 left-0 right-0 z-30 px-8">
          <button
            onClick={onComplete}
            className="w-full py-4 bg-rose-500 text-white rounded-2xl font-black text-base shadow-xl shadow-rose-500/30 active:scale-95 transition"
          >
            {t("start_first_step")}
          </button>
        </div>
      )}

      <div className="absolute bottom-0 left-0 right-0 z-20 pb-4 pt-2 flex justify-center gap-2">
        {IMAGES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => scrollTo(idx)}
            className={`rounded-full transition-all duration-300 ${
              idx === activeIndex
                ? "w-5 h-2 bg-white"
                : "w-2 h-2 bg-white/40"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
