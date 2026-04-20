"use client";

import { HeroPanel, HeroBadge, HeroTitle, HeroDescription, HeroActions } from "./HeroAnimated";

export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{ marginTop: "-4rem", paddingTop: "4rem" }}
    >
      <div className="absolute inset-0 z-0">
        <video autoPlay loop muted playsInline aria-hidden="true" className="w-full h-full object-cover">
          <source src="/hero-vid.mp4" type="video/mp4" />
        </video>
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to bottom, rgba(1,28,58,0.45) 0%, rgba(15,40,71,0.3) 40%, rgba(15,40,71,0.6) 75%, #0f2847 100%)" }}
        />
      </div>

      <div className="relative z-10 w-full max-w-5xl mx-auto px-6 pb-20">
        <HeroPanel
          className="relative rounded-3xl overflow-hidden px-8 py-10 md:px-16 md:py-12"
          style={{
            background: "rgba(255, 255, 255, 0.08)",
            backdropFilter: "blur(28px) saturate(160%)",
            WebkitBackdropFilter: "blur(28px) saturate(160%)",
            border: "1px solid rgba(255, 255, 255, 0.18)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.15), 0 20px 60px rgba(0,0,0,0.15)",
          }}
        >
          <div
            className="absolute top-0 left-0 right-0 h-1/2 pointer-events-none rounded-t-3xl"
            style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.12) 0%, transparent 100%)" }}
          />

          <div className="relative z-10 flex flex-col items-center text-center gap-6">
            <HeroBadge
              className="inline-flex"
              style={{
                background: "rgba(59, 130, 246, 0.15)",
                border: "1px solid rgba(59, 130, 246, 0.25)",
                borderRadius: "9999px",
                padding: "0.625rem 1.25rem",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <span className="material-symbols-outlined text-blue-400 text-base leading-none">apartment</span>
              <span className="label-font text-xs font-medium uppercase tracking-wider text-blue-300">ВЕБ-СТУДИЯ · РОССИЯ</span>
            </HeroBadge>

            <HeroTitle>
              <h1 className="headline-font text-3xl sm:text-4xl md:text-5xl font-normal leading-tight text-white">
                Сайт, который<br />
                <span className="gradient-text-animated">работает на бизнес</span>
              </h1>
            </HeroTitle>

            <HeroDescription>
              <p className="text-base leading-relaxed max-w-xl text-blue-100/70">
                Лендинг, магазин, платформа с личным кабинетом и оплатой —<br className="hidden sm:block" />
                разрабатываем под ключ для малого и среднего бизнеса.
              </p>
            </HeroDescription>

            <HeroActions className="flex flex-wrap justify-center gap-4">
              <a href="#calculator" className="btn-primary-dark inline-flex items-center gap-2 text-base">Рассчитать стоимость</a>
              <a href="#work" className="btn-gradient-border-dark inline-flex items-center gap-2 text-base">Примеры работ</a>
            </HeroActions>
          </div>
        </HeroPanel>
      </div>
    </section>
  );
}
