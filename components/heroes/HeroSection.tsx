"use client";

import { HeroPanel, HeroTitle, HeroDescription, HeroActions } from "./HeroAnimated";

export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{ marginTop: "-4rem", paddingTop: "4rem" }}
    >
      <div className="absolute inset-0 z-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ transform: "translateZ(0)", willChange: "transform" }}
        >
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
            <HeroTitle>
              <h1 className="headline-font text-3xl sm:text-4xl md:text-5xl font-normal leading-tight text-white">
                В <span className="gradient-text-animated">3 раза быстрее</span><br />
                средней студии
              </h1>
            </HeroTitle>

            <HeroDescription>
              <p className="text-base leading-relaxed max-w-xl text-blue-100/70">
                Делаем сайт под ваши нужды, а не по шаблону.
              </p>
            </HeroDescription>

            <HeroActions className="flex flex-wrap justify-center gap-4">
              <a href="#calculator" className="btn-primary-dark inline-flex items-center gap-2 text-base">Рассчитать стоимость</a>
              <a href="#process" className="btn-gradient-border-dark inline-flex items-center gap-2 text-base">Как мы работаем</a>
            </HeroActions>
          </div>
        </HeroPanel>
      </div>
    </section>
  );
}
