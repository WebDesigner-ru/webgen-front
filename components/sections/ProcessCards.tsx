"use client";

import { useState, useCallback } from "react";

interface ProcessStep {
  num: string;
  title: string;
  duration: string;
  description: string;
  icon: string;
  tags?: string[];
  accent: string;
}

const ACCENT = "rgba(59,130,246,0.5)";

const STEPS: ProcessStep[] = [
  { num: "01", title: "Бриф", duration: "1–3 дня", icon: "handshake", accent: ACCENT, description: "Созвон, разбираемся в задаче. Фиксируем требования и сроки в ТЗ." },
  { num: "02", title: "Прототип", duration: "2–5 дней", icon: "draft", accent: ACCENT, description: "Структура и сценарии. Согласовываем до старта дизайна — правки бесплатно." },
  { num: "03", title: "Дизайн", duration: "5–10 дней", icon: "palette", accent: ACCENT, description: "Макет в Figma под ваш бренд. Два раунда правок включены." },
  { num: "04", title: "Разработка", duration: "1–4 недели", icon: "code", accent: ACCENT, description: "Фронт, бэк, база данных. Тестирование на каждом этапе." },
  { num: "05", title: "Запуск", duration: "2–3 дня", icon: "rocket_launch", accent: ACCENT, description: "SEO, аналитика, деплой на прод." },
  { num: "06", title: "Поддержка", duration: "30 дней", icon: "verified_user", accent: ACCENT, description: "Мониторинг, правки контента, консультации. Входит в стоимость.", tags: ["Мониторинг", "Обновления", "Консультации"] },
];

const CARD_BG_BASE = "linear-gradient(135deg, rgba(15,40,71,0.95) 0%, rgba(12,34,62,0.9) 100%)";
const CARD_BG = [CARD_BG_BASE, CARD_BG_BASE, CARD_BG_BASE, CARD_BG_BASE, CARD_BG_BASE, CARD_BG_BASE];

export function ProcessCards() {
  const [activeIndex, setActiveIndex] = useState(0);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => Math.min(prev + 1, STEPS.length - 1));
  }, []);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  return (
    <div className="relative">
      {/* Main card area */}
      <div className="relative" style={{ minHeight: "340px" }}>
        {STEPS.map((step, i) => {
          const isActive = i === activeIndex;
          const isBehind = i < activeIndex;
          const offset = i - activeIndex;

          return (
            <div
              key={step.num}
              className="absolute inset-0"
              style={{
                zIndex: isBehind ? i : STEPS.length - offset,
                transform: isBehind
                  ? `translateY(-${(activeIndex - i) * 20}px) scale(${1 - (activeIndex - i) * 0.04})`
                  : isActive
                    ? "translateY(0) scale(1)"
                    : `translateY(${offset * 28}px) scale(${1 - offset * 0.03})`,
                opacity: isBehind ? 0 : isActive ? 1 : (offset <= 2 ? 0.6 : 0),
                visibility: (isBehind || offset > 3) ? "hidden" as const : "visible" as const,
                transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                pointerEvents: isActive ? "auto" : "none",
              }}
            >
              <div
                className="rounded-3xl p-8 md:p-10 lg:p-12 h-full"
                style={{
                  background: CARD_BG[i],
                  border: `1px solid ${isActive ? step.accent.replace("0.5", "0.3") : "rgba(255,255,255,0.04)"}`,
                  boxShadow: isActive
                    ? `0 24px 80px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.05), inset 0 1px 0 rgba(255,255,255,0.1)`
                    : "0 8px 30px rgba(0,0,0,0.3)",
                }}
              >
                {/* Hide content on non-active cards so text doesn't bleed through */}
                <div style={{ opacity: isActive ? 1 : 0, transition: "opacity 0.3s ease" }}>
                {/* Top row: number + icon + duration */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center"
                      style={{ background: step.accent.replace("0.5", "0.15"), border: `1px solid ${step.accent.replace("0.5", "0.2")}` }}
                    >
                      <span className="material-symbols-outlined text-2xl" style={{ color: step.accent.replace("0.5", "0.9") }}>{step.icon}</span>
                    </div>
                    <span className="headline-font text-4xl md:text-5xl font-light" style={{ color: step.accent.replace("0.5", "0.25") }}>{step.num}</span>
                  </div>
                  <span className="text-sm text-white/30 bg-white/5 px-4 py-1.5 rounded-full">{step.duration}</span>
                </div>

                {/* Title */}
                <h3 className="headline-font text-2xl md:text-3xl font-medium text-white mb-4">{step.title}</h3>

                {/* Description */}
                <p className="text-base md:text-lg leading-relaxed text-white/55 max-w-2xl">{step.description}</p>

                {/* Tags */}
                {step.tags && (
                  <div className="flex flex-wrap gap-2 mt-6">
                    {step.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-4 py-2 rounded-xl text-sm text-white/50"
                        style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div
        className="flex items-center justify-between mt-16 p-4 rounded-2xl"
        style={{
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.08)",
          backdropFilter: "blur(12px)",
        }}
      >
        {/* Prev */}
        <button
          onClick={goPrev}
          disabled={activeIndex === 0}
          className="w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300"
          style={{
            background: activeIndex === 0 ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.1)",
            opacity: activeIndex === 0 ? 0.3 : 1,
            cursor: activeIndex === 0 ? "default" : "pointer",
          }}
          aria-label="Предыдущий шаг"
        >
          <span className="material-symbols-outlined text-white/70">arrow_back</span>
        </button>

        {/* Step indicators */}
        <div className="flex items-center gap-3">
          {STEPS.map((step, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              className="flex items-center gap-2 transition-all duration-300"
              style={{
                padding: i === activeIndex ? "6px 16px" : "6px 10px",
                borderRadius: "12px",
                background: i === activeIndex ? STEPS[i].accent.replace("0.5", "0.15") : "rgba(255,255,255,0.04)",
                border: `1px solid ${i === activeIndex ? STEPS[i].accent.replace("0.5", "0.3") : "rgba(255,255,255,0.06)"}`,
              }}
              aria-label={`Шаг ${i + 1}`}
            >
              <span
                className="text-xs font-medium transition-colors duration-300"
                style={{ color: i === activeIndex ? STEPS[i].accent.replace("0.5", "0.9") : "rgba(255,255,255,0.25)" }}
              >
                {step.num}
              </span>
              {i === activeIndex && (
                <span className="text-xs text-white/60 hidden sm:inline">{step.title}</span>
              )}
            </button>
          ))}
        </div>

        {/* Next */}
        <button
          onClick={goNext}
          disabled={activeIndex === STEPS.length - 1}
          className="w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300"
          style={{
            background: activeIndex === STEPS.length - 1 ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.1)",
            opacity: activeIndex === STEPS.length - 1 ? 0.3 : 1,
            cursor: activeIndex === STEPS.length - 1 ? "default" : "pointer",
          }}
          aria-label="Следующий шаг"
        >
          <span className="material-symbols-outlined text-white/70">arrow_forward</span>
        </button>
      </div>
    </div>
  );
}
