"use client";

import { useRef, useCallback, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { RevealSection } from "@/components/agency/RevealSection";

interface PortfolioItem {
  title: string;
  label: string;
  image: string;
  video?: string;
  href?: string;
  description?: string;
  tags?: string[];
}

const ITEMS: PortfolioItem[] = [
  { title: "CTHDRL", label: "Брендинг", video: "/portfolio/video1.mp4", image: "/portfolio/gustav-nordebrink.jpg", href: "https://cthdrl.co", description: "Имиджевый сайт для бренд-студии. Минималистичный дизайн с акцентом на типографику и анимации при скролле.", tags: ["Брендинг", "Анимация", "Минимализм"] },
  { title: "Gustav Nordebrink", label: "Портфолио", image: "/portfolio/gustav-nordebrink.jpg", href: "https://nordebrink.com", description: "Портфолио-сайт для дизайнера. Сеточная раскладка, фокус на работы, плавные переходы между проектами.", tags: ["Портфолио", "Сетка", "Переходы"] },
  { title: "HLE", label: "Продукт", video: "/portfolio/video2.mp4", image: "/portfolio/katherine-pihl.jpg", href: "https://hle.io", description: "Продуктовый лендинг с 3D-элементами и интерактивными секциями. Современный tech-стиль.", tags: ["Продукт", "3D", "Интерактив"] },
  { title: "LoveFrom", label: "Студия", video: "/portfolio/video3.mp4", image: "/portfolio/patrick-miller.jpg", href: "https://lovefrom.com", description: "Сайт дизайн-студии. Детальная типографика, выверенные пропорции, премиальный подход к каждому элементу.", tags: ["Студия", "Премиум", "Типографика"] },
  { title: "Katherine Pihl", label: "Портфолио", image: "/portfolio/katherine-pihl.jpg", href: "https://katherinepihl.com", description: "Персональное портфолио с галереей работ. Мягкая цветовая палитра, плавные анимации появления.", tags: ["Портфолио", "Галерея", "Анимация"] },
  { title: "Socialclub", label: "Агентство", video: "/portfolio/video4.mp4", image: "/portfolio/gustav-nordebrink.jpg", href: "https://socialclubparis.com", description: "Сайт креативного агентства. Нестандартная навигация, видео-фоны, смелая верстка.", tags: ["Агентство", "Креатив", "Видео"] },
  { title: "Patrick Miller", label: "Дизайнер", image: "/portfolio/patrick-miller.jpg", href: "https://patrickmiller.se", description: "Сайт-визитка дизайнера. Фокус на типографику и пустое пространство, минимум элементов.", tags: ["Визитка", "Минимализм", "Типографика"] },
];

function GalleryItem({ item, className = "", onOpen }: { item: PortfolioItem; className?: string; onOpen: (item: PortfolioItem) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleMouseEnter = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
  }, []);

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl card-neu-light cursor-pointer ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => onOpen(item)}
    >
      <div className="relative w-full h-full overflow-hidden">
        <img
          src={item.image}
          alt={item.title}
          className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {item.video && (
          <video
            ref={videoRef}
            src={item.video}
            muted
            playsInline
            loop
            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          />
        )}

        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/50 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <p className="text-white text-sm font-medium">{item.title}</p>
          <p className="text-white/60 text-xs">{item.label}</p>
        </div>
      </div>
    </div>
  );
}

function PortfolioModal({ item, onClose }: { item: PortfolioItem; onClose: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const win = window as any;
    const lenisInstance = win.__lenis;
    const savedScroll = lenisInstance?.scroll ?? document.documentElement.scrollTop ?? window.scrollY;
    if (lenisInstance && typeof lenisInstance.destroy === "function") {
      lenisInstance.destroy();
      win.__lenis = null;
    }
    const main = document.querySelector("main");
    const nav = document.querySelector("nav");
    // Hide main FIRST, then scroll — no visible jump
    if (main) main.style.display = "none";
    if (nav) nav.style.display = "none";
    // Use rAF so hide is painted before scroll
    requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      setVisible(true);
    });
    return () => {
      if (main) main.style.display = "";
      if (nav) nav.style.display = "";
      const restore = () => {
        window.scrollTo(0, savedScroll);
        document.documentElement.scrollTop = savedScroll;
      };
      restore();
      requestAnimationFrame(restore);
      setTimeout(() => {
        restore();
        window.dispatchEvent(new CustomEvent("lenis-reinit"));
      }, 100);
    };
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return createPortal(
    <div
      ref={containerRef}
      className="min-h-screen transition-opacity duration-300"
      style={{ background: "white", opacity: visible ? 1 : 0 }}
    >
      {/* Back button — sticky */}
      <div className="sticky top-0 z-10 px-6 pt-6 pb-2">
        <button
          onClick={onClose}
          className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:bg-blue-50"
          style={{ border: "1px solid rgba(59,130,246,0.2)" }}
        >
          <span className="material-symbols-outlined text-lg text-blue-600">arrow_back</span>
        </button>
      </div>

      {/* Info — centered */}
      <div className="flex flex-col items-center text-center pt-8 pb-12 px-6">
        <p className="label-font text-xs text-slate-400 uppercase tracking-[0.2em] mb-3">{item.label}</p>
        <h2 className="headline-font text-3xl md:text-4xl font-medium text-slate-900 mb-5">{item.title}</h2>

        {item.href && (
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium mb-8"
          >
            <span className="material-symbols-outlined text-base">language</span>
            Перейти на сайт
          </a>
        )}

        {item.description && (
          <p className="text-sm text-slate-500 max-w-lg leading-relaxed mb-6">{item.description}</p>
        )}

        {item.tags && (
          <div className="flex flex-wrap justify-center gap-2">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs text-slate-500 px-4 py-1.5 rounded-full"
                style={{ border: "1px solid rgba(0,0,0,0.1)" }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Site preview — по центру с отступами, приподнят тенью */}
      <div className="max-w-5xl mx-auto px-8 md:px-16 pb-16">
        <div
          className="rounded-2xl overflow-hidden"
          style={{
            boxShadow: "0 20px 60px rgba(0,0,0,0.12), 0 8px 24px rgba(0,0,0,0.08)",
          }}
        >
          {item.video ? (
            <video
              src={item.video}
              autoPlay
              loop
              muted
              playsInline
              className="w-full block"
            />
          ) : (
            <img src={item.image} alt={item.title} className="w-full block" />
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

export function PortfolioSection() {
  const [activeItem, setActiveItem] = useState<PortfolioItem | null>(null);

  return (
    <section id="work" className="scroll-mt-20">
      <div className="pt-20 pb-12">
        <RevealSection>
          <div className="max-container">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4" style={{ gridTemplateRows: "220px 240px 220px" }}>
              {/* Row 1 */}
              <GalleryItem item={ITEMS[0]} className="md:col-span-2" onOpen={setActiveItem} />
              <GalleryItem item={ITEMS[1]} onOpen={setActiveItem} />
              <GalleryItem item={ITEMS[2]} onOpen={setActiveItem} />

              {/* Row 2: image — CENTER TEXT — image */}
              <GalleryItem item={ITEMS[3]} onOpen={setActiveItem} />

              <div className="md:col-span-2 flex flex-col items-center justify-center text-center px-8">
                <h2 className="headline-font text-3xl md:text-4xl font-medium leading-tight">
                  Примеры <span className="gradient-text-animated">работ</span>
                </h2>
                <p className="text-sm text-muted mt-4 max-w-sm leading-relaxed">
                  Нажмите на проект, чтобы посмотреть подробнее.
                </p>
              </div>

              <GalleryItem item={ITEMS[4]} onOpen={setActiveItem} />

              {/* Row 3 */}
              <GalleryItem item={ITEMS[5]} onOpen={setActiveItem} />
              <GalleryItem item={ITEMS[6]} className="md:col-span-2" onOpen={setActiveItem} />
              <GalleryItem item={ITEMS[0]} onOpen={setActiveItem} />
            </div>
          </div>
        </RevealSection>
      </div>

      {activeItem && <PortfolioModal item={activeItem} onClose={() => setActiveItem(null)} />}
    </section>
  );
}
