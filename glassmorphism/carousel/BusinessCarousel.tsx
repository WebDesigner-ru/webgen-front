"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";

const SLIDES = [
  { src: "/landing/card1.webp", tab: "Продавайте" },
  { src: "/landing/card2.webp", tab: "Записывайте" },
  { src: "/landing/card3.webp", tab: "Публикуйте" },
  { src: "/landing/card4.webp", tab: "Общайтесь" },
];

export function BusinessCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "center" });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect);
    onSelect();
    return () => { emblaApi.off("select", onSelect); };
  }, [emblaApi, onSelect]);

  // Autoplay — reset timer on any manual interaction
  const autoplayRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const resetAutoplay = useCallback(() => {
    if (autoplayRef.current) clearInterval(autoplayRef.current);
    if (!emblaApi) return;
    autoplayRef.current = setInterval(() => emblaApi.scrollNext(), 5000);
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    resetAutoplay();
    emblaApi.on("pointerUp", resetAutoplay);
    return () => {
      if (autoplayRef.current) clearInterval(autoplayRef.current);
      emblaApi.off("pointerUp", resetAutoplay);
    };
  }, [emblaApi, resetAutoplay]);

  const scrollTo = useCallback((i: number) => {
    emblaApi?.scrollTo(i);
    resetAutoplay();
  }, [emblaApi, resetAutoplay]);

  return (
    <section id="services" className="scroll-mt-20 pt-20 pb-44">
      <div className="max-container text-center mb-12">
        <h2 className="headline-font text-3xl md:text-4xl font-normal text-white">
          Что мы <span className="gradient-text-animated">делаем</span>
        </h2>
        <p className="text-lg leading-relaxed text-white/60 mt-4">Реализуем любой бизнес-процесс на сайте</p>
      </div>

      {/* Tabs */}
      <div className="max-container flex flex-wrap justify-center gap-3 mb-10">
        {SLIDES.map((slide, i) => (
          <button
            key={i}
            onClick={() => scrollTo(i)}
            className={`rounded-full px-5 py-2.5 text-sm font-medium label-font transition-all ${
              selectedIndex === i
                ? "bg-white/15 text-white border border-blue-400/30"
                : "text-white/50 bg-white/5 border border-white/10 hover:bg-white/10"
            }`}
          >
            {slide.tab}
          </button>
        ))}
      </div>

      {/* Carousel */}
      <div
        ref={emblaRef}
        className="overflow-hidden w-full cursor-grab active:cursor-grabbing"
        role="region"
        aria-label="Карусель возможностей"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") { emblaApi?.scrollPrev(); resetAutoplay(); }
          if (e.key === "ArrowRight") { emblaApi?.scrollNext(); resetAutoplay(); }
        }}
      >
        <div className="flex">
          {SLIDES.map((slide, i) => (
            <div key={i} className="flex-none w-[85vw] md:w-[75vw] lg:w-[62vw] mr-3 relative">
              {/* Glow behind the image — visible in gaps between slides */}
              <div className="absolute -inset-6 rounded-3xl pointer-events-none" style={{
                background: "radial-gradient(ellipse at 50% 50%, rgba(6,182,212,0.7) 0%, rgba(59,130,246,0.5) 30%, rgba(96,165,250,0.3) 50%, transparent 70%)",
                filter: "blur(30px)",
              }} />
              <div className="relative aspect-[1.718/1] rounded-2xl overflow-hidden">
                <Image
                  src={slide.src}
                  alt={slide.tab}
                  width={1920}
                  height={1118}
                  className="w-full h-full object-cover"
                  sizes="(max-width: 768px) 85vw, (max-width: 1024px) 75vw, 62vw"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dots + Portfolio CTA */}
      <div className="flex flex-col items-center gap-8 mt-8">
        <div className="flex justify-center gap-0">
          {SLIDES.map((slide, i) => (
            <button
              key={i}
              onClick={() => scrollTo(i)}
              aria-label={`Слайд ${i + 1}: ${slide.tab}`}
              className="relative flex items-center justify-center w-11 h-11"
            >
              <span className={`block rounded-full transition-all ${
                selectedIndex === i ? "w-8 h-2 bg-blue-400" : "w-2 h-2 bg-white/20"
              }`} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
