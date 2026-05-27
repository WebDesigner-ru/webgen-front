"use client";

import { useState, useRef, useEffect } from "react";

const IMG_BLUE = "https://img.freepik.com/free-psd/abstract-blue-swirling-design-serene-digital-artwork_191095-79510.jpg?semt=ais_hybrid&w=740&q=80";
const IMG_PURPLE = "https://img.freepik.com/free-vector/purple-floating-shape_1045-746.jpg?semt=ais_hybrid&w=740&q=80";

const STEPS = [
  {
    num: "1",
    label: "ЗАЯВКА",
    icon: "edit_note",
    description: "Оставьте заявку на сайте или напишите нам в Telegram. Мы свяжемся в ближайшее время, обсудим задачу и назначим бриф-звонок.",
  },
  {
    num: "2",
    label: "БРИФ",
    icon: "record_voice_over",
    description: "На созвоне 30–60 минут разбираем ваш бизнес: целевая аудитория, конкуренты, цели сайта. Формируем ТЗ и согласовываем бюджет.",
  },
  {
    num: "3",
    label: "ДИЗАЙН",
    icon: "palette",
    description: "Создаем прототип и UI-дизайн в Figma. Два раунда правок включены. Адаптация под все устройства.",
  },
  {
    num: "4",
    label: "РАЗРАБОТКА",
    icon: "code",
    description: "Frontend на Next.js, backend на Go. Автоматизация рутины ускоряет разработку в 2–3 раза. Прогресс на staging в реальном времени.",
  },
  {
    num: "5",
    label: "ЗАПУСК",
    icon: "rocket_launch",
    description: "QA-тестирование, SEO, аналитика, деплой на боевой сервер. 30 дней бесплатной поддержки после запуска.",
  },
];

export function StepsAccordion() {
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState(0);

  useEffect(() => {
    if (activeStep !== null && contentRef.current) {
      setContentHeight(contentRef.current.scrollHeight);
    } else {
      setContentHeight(0);
    }
  }, [activeStep]);

  return (
    <div
      className="relative rounded-3xl overflow-hidden p-6 md:p-8"
      style={{
        background: "rgba(255, 255, 255, 0.25)",
        backdropFilter: "blur(40px) saturate(180%)",
        WebkitBackdropFilter: "blur(40px) saturate(180%)",
        border: "1px solid rgba(255, 255, 255, 0.5)",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.4), 0 8px 32px rgba(0,0,0,0.06)",
      }}
    >
      {/* Glass highlight — top shine */}
      <div
        className="absolute top-0 left-0 right-0 h-1/2 pointer-events-none rounded-t-3xl"
        style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.2) 0%, transparent 100%)" }}
      />

      {/* Step buttons row */}
      <div className="relative z-10 flex justify-between items-center gap-2">
        {STEPS.map((step, index) => {
          const isActive = activeStep === index;
          return (
            <button
              key={step.num}
              onClick={() => setActiveStep(isActive ? null : index)}
              className="flex flex-col items-center gap-1.5 cursor-pointer group flex-1"
            >
              {/* Glass circle */}
              <div
                className="relative rounded-full flex items-center justify-center w-14 h-14 overflow-hidden"
                style={{
                  transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                  background: isActive
                    ? "rgba(255, 255, 255, 0.35)"
                    : "rgba(255, 255, 255, 0.2)",
                  backdropFilter: "blur(20px) saturate(180%)",
                  WebkitBackdropFilter: "blur(20px) saturate(180%)",
                  border: isActive
                    ? "1px solid rgba(59, 130, 246, 0.4)"
                    : "1px solid rgba(255, 255, 255, 0.4)",
                  boxShadow: isActive
                    ? "inset 0 0 16px rgba(59,130,246,0.1), 0 4px 16px rgba(0,0,0,0.06)"
                    : "inset 0 1px 0 rgba(255,255,255,0.4), 0 4px 12px rgba(0,0,0,0.04)",
                  transform: isActive ? "scale(1.1)" : "scale(1)",
                }}
              >
                {/* Inner glass shine */}
                <div
                  className="absolute top-0 left-0 right-0 h-1/2 pointer-events-none"
                  style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.3) 0%, transparent 100%)", borderRadius: "inherit" }}
                />
                <span
                  className={`headline-font relative z-10 text-lg font-medium transition-all duration-300 ${isActive ? "text-accent" : "text-[var(--text-primary)]"}`}
                >
                  {step.num}
                </span>
              </div>
              <span
                className={`label-font font-medium tracking-wider transition-all duration-300 ${
                  isActive ? "text-[11px] text-accent" : "text-[10px] text-muted"
                }`}
              >
                {step.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Expandable glass panel */}
      <div
        className="relative z-10 overflow-hidden"
        style={{
          height: contentHeight > 0 ? contentHeight + 20 : 0,
          opacity: contentHeight > 0 ? 1 : 0,
          transition: "height 0.45s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.35s ease",
        }}
      >
        <div ref={contentRef} className="pt-5">
          {activeStep !== null && (
            <div
              className="relative rounded-2xl overflow-hidden"
              style={{
                background: "rgba(255, 255, 255, 0.18)",
                backdropFilter: "blur(24px) saturate(180%)",
                WebkitBackdropFilter: "blur(24px) saturate(180%)",
                border: "1px solid rgba(255, 255, 255, 0.4)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35), 0 4px 16px rgba(0,0,0,0.04)",
                minHeight: "140px",
              }}
            >
              {/* Inner panel glass highlight */}
              <div className="absolute top-0 left-0 right-0 h-1/2 pointer-events-none rounded-t-2xl" style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.15) 0%, transparent 100%)" }} />

              {/* Blue swirl — right side ambient art */}
              <div className="absolute -right-10 -top-10 w-64 h-64 pointer-events-none select-none">
                <img
                  src={IMG_BLUE}
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-cover"
                  style={{ opacity: 0.28, mixBlendMode: "multiply", filter: "blur(1.5px) saturate(140%)" }}
                />
                {/* fade to left so image bleeds into text area softly */}
                <div
                  className="absolute inset-0"
                  style={{ background: "linear-gradient(to right, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.5) 40%, transparent 75%)" }}
                />
              </div>

              {/* Purple shape — bottom-left corner ambient */}
              <div className="absolute -bottom-8 -left-8 w-48 h-48 pointer-events-none select-none">
                <img
                  src={IMG_PURPLE}
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-cover"
                  style={{ opacity: 0.22, mixBlendMode: "multiply", filter: "blur(2px) saturate(160%)" }}
                />
                {/* fade up and right */}
                <div
                  className="absolute inset-0"
                  style={{ background: "linear-gradient(to bottom-right, transparent 20%, rgba(255,255,255,0.9) 75%)" }}
                />
              </div>

              {/* Content */}
              <div className="relative z-10 p-6 md:p-8">
                <div className="flex items-center gap-3 mb-3">
                  <span className="material-symbols-outlined text-xl text-accent">{STEPS[activeStep].icon}</span>
                  <p className="label-font text-xs uppercase tracking-wider text-accent">
                    Шаг {STEPS[activeStep].num} — {STEPS[activeStep].label}
                  </p>
                </div>
                <p className="text-sm leading-relaxed text-muted max-w-lg">
                  {STEPS[activeStep].description}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
