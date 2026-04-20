"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { RevealSection } from "@/components/agency/RevealSection";
import { submitCalculatorEstimate, getPdfUrl } from "@/lib/agency-api";

interface SiteType {
  icon: string;
  label: string;
  price: number;
  priceLabel: string;
  breakdown: { design: number; dev: number; content: number; infra: number };
}

const SITE_TYPES: SiteType[] = [
  { icon: "web", label: "Landing", price: 25000, priceLabel: "25 000 ₽", breakdown: { design: 8000, dev: 12000, content: 3000, infra: 2000 } },
  { icon: "business", label: "Business-site", price: 70000, priceLabel: "70 000 ₽", breakdown: { design: 22000, dev: 33000, content: 8000, infra: 7000 } },
  { icon: "storefront", label: "Internet-shop", price: 120000, priceLabel: "120 000 ₽", breakdown: { design: 35000, dev: 55000, content: 15000, infra: 15000 } },
  { icon: "developer_board", label: "Web-platform", price: 250000, priceLabel: "250 000 ₽", breakdown: { design: 70000, dev: 120000, content: 30000, infra: 30000 } },
];

const PAGE_STEPS = ["1", "5–10", "10–25", "25–50", "50+"];
const DESIGN_LEVELS = [
  { label: "Шаблонный", id: "template", icon: "grid_view", desc: "Готовый макет, минимум правок", multiplier: "×1" },
  { label: "Полу-кастомный", id: "semi", icon: "tune", desc: "Адаптация под бренд и задачи", multiplier: "×1.5" },
  { label: "Кастомный", id: "custom", icon: "brush", desc: "Уникальный дизайн с нуля", multiplier: "×2" },
];
const COMPLEXITY_OPTIONS = [
  { icon: "layers", label: "Минималистичный", id: "minimal", desc: "Чистые макеты, быстрая загрузка" },
  { icon: "animation", label: "Анимированный", id: "animated", desc: "Плавные переходы и микро-анимации" },
  { icon: "touch_app", label: "Интерактивный", id: "interactive", desc: "Формы, фильтры, калькуляторы" },
  { icon: "diamond", label: "Премиум", id: "premium", desc: "3D, параллакс, нестандартные эффекты" },
];

interface MultiSelectOption {
  icon: string;
  label: string;
  id: string;
  desc: string;
  percent: number;
}

const CONTENT_OPTIONS: MultiSelectOption[] = [
  { icon: "edit_note", label: "Копирайтинг", id: "copywriting", desc: "Тексты для всех страниц", percent: 0.10 },
  { icon: "photo_camera", label: "Фотосессия / фотоконтент", id: "photo", desc: "Профессиональные фотографии", percent: 0.08 },
  { icon: "videocam", label: "Видеоконтент", id: "video", desc: "Видеоролики и монтаж", percent: 0.12 },
  { icon: "translate", label: "Перевод на другие языки", id: "translation", desc: "Мультиязычность сайта", percent: 0.15 },
];

const INTEGRATION_OPTIONS: MultiSelectOption[] = [
  { icon: "hub", label: "CRM-система", id: "crm", desc: "Интеграция с CRM", percent: 0.10 },
  { icon: "analytics", label: "Аналитика (Яндекс.Метрика / GA)", id: "analytics", desc: "Системы аналитики", percent: 0.03 },
  { icon: "payments", label: "Онлайн-оплата", id: "payment", desc: "Приём платежей", percent: 0.12 },
  { icon: "chat", label: "Чат / мессенджер", id: "chat", desc: "Онлайн-консультант", percent: 0.05 },
  { icon: "mail", label: "Email-рассылки", id: "email_marketing", desc: "Email-маркетинг", percent: 0.07 },
];

const SEO_OPTIONS: MultiSelectOption[] = [
  { icon: "search", label: "Базовое SEO", id: "seo_basic", desc: "Мета-теги, sitemap, robots", percent: 0.05 },
  { icon: "trending_up", label: "Продвинутое SEO", id: "seo_advanced", desc: "Семантика, ссылки, контент-план", percent: 0.12 },
  { icon: "ads_click", label: "Настройка контекстной рекламы", id: "context_ads", desc: "Яндекс.Директ / Google Ads", percent: 0.08 },
  { icon: "share", label: "SMM-стратегия", id: "smm", desc: "Стратегия соцсетей", percent: 0.06 },
];

interface SingleSelectOption {
  icon: string;
  label: string;
  id: string;
  desc: string;
  monthlyCost: number;
}

const SUPPORT_OPTIONS: SingleSelectOption[] = [
  { icon: "block", label: "Без поддержки", id: "none", desc: "Самостоятельное обслуживание", monthlyCost: 0 },
  { icon: "shield", label: "Базовая (обновления, бэкапы)", id: "basic_support", desc: "Техническая поддержка", monthlyCost: 3000 },
  { icon: "verified_user", label: "Полная (+ правки контента, мониторинг)", id: "full_support", desc: "Комплексное обслуживание", monthlyCost: 8000 },
];

const HOSTING_OPTIONS: SingleSelectOption[] = [
  { icon: "dns", label: "Свой хостинг", id: "self", desc: "Размещение на своём сервере", monthlyCost: 0 },
  { icon: "cloud", label: "Наш хостинг (базовый)", id: "basic_hosting", desc: "Shared-сервер, SSL, бэкапы", monthlyCost: 500 },
  { icon: "cloud_done", label: "Наш хостинг (премиум)", id: "premium_hosting", desc: "Выделенный сервер, CDN, мониторинг", monthlyCost: 2000 },
];

const SITE_TYPE_API_MAP: Record<string, string> = {
  "Landing": "landing",
  "Business-site": "business",
  "Internet-shop": "ecommerce",
  "Web-platform": "platform",
};

function formatPrice(n: number): string {
  return n.toLocaleString("ru-RU") + " ₽";
}

export function CalculatorSection() {
  const [selectedType, setSelectedType] = useState(0);
  const [sliderPercent, setSliderPercent] = useState(30);
  const [designLevel, setDesignLevel] = useState("semi");
  const [activeComplexity, setActiveComplexity] = useState<Set<string>>(new Set(["minimal", "animated"]));
  const [activeContent, setActiveContent] = useState<Set<string>>(new Set());
  const [activeIntegrations, setActiveIntegrations] = useState<Set<string>>(new Set());
  const [activeSeo, setActiveSeo] = useState<Set<string>>(new Set());
  const [supportPlan, setSupportPlan] = useState("none");
  const [hostingPlan, setHostingPlan] = useState("self");

  const [estimateId, setEstimateId] = useState<number | null>(null);
  const [showEmailPrompt, setShowEmailPrompt] = useState(false);
  const [submitEmail, setSubmitEmail] = useState("");
  const [submitPhone, setSubmitPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [calcConsent, setCalcConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [botCode, setBotCode] = useState<string | null>(null);
  const [botUrl, setBotUrl] = useState<string | null>(null);

  const sliderRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const [conflictHint, setConflictHint] = useState<string | null>(null);
  const conflictTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showConflict = (msg: string) => {
    if (conflictTimer.current) clearTimeout(conflictTimer.current);
    setConflictHint(msg);
    conflictTimer.current = setTimeout(() => setConflictHint(null), 8000);
  };

  const currentType = SITE_TYPES[selectedType];
  const pageStepIndex = Math.min(Math.floor(sliderPercent / 20), 4);

  // --- Conflict rules ---
  const typeName = currentType.label;

  const getPageConflict = (stepIndex: number): string | null => {
    if (typeName === "Landing" && stepIndex > 0)
      return "Лендинг — это одностраничный сайт. Для многостраничного проекта выберите другой тип.";
    if (typeName === "Internet-shop" && stepIndex === 0)
      return "Интернет-магазин требует несколько страниц (каталог, корзина, карточки товаров).";
    if (typeName === "Web-platform" && stepIndex < 2)
      return "Веб-платформа — масштабный проект, обычно от 10 страниц и более.";
    return null;
  };

  const getDesignConflict = (levelId: string): string | null => {
    if (typeName === "Web-platform" && levelId === "template")
      return "Для веб-платформы шаблонный дизайн не подходит — нужна уникальная архитектура интерфейса.";
    return null;
  };

  const getIntegrationConflict = (optId: string): string | null => {
    if (typeName === "Landing" && optId === "payment")
      return "Онлайн-оплата обычно не нужна для лендинга. Для продаж выберите интернет-магазин.";
    if (typeName === "Landing" && optId === "crm")
      return "CRM-интеграция избыточна для лендинга. Достаточно формы заявки.";
    return null;
  };

  const getSeoConflict = (optId: string): string | null => {
    if (typeName === "Landing" && optId === "seo_advanced")
      return "Продвинутое SEO не эффективно для одной страницы. Выберите базовое SEO.";
    return null;
  };

  const getContentConflict = (optId: string): string | null => {
    if (typeName === "Landing" && optId === "translation")
      return "Мультиязычность нетипична для лендинга. Для мультиязычного сайта выберите бизнес-сайт.";
    return null;
  };

  // Wrapped setters with conflict checks
  const handleTypeChange = (i: number) => {
    setSelectedType(i);
    const newType = SITE_TYPES[i].label;
    const corrections: string[] = [];

    // Pages
    if (newType === "Landing" && pageStepIndex > 0) {
      setSliderPercent(0);
      corrections.push("страницы → 1 (лендинг — одностраничный)");
    }
    if (newType === "Internet-shop" && pageStepIndex === 0) {
      setSliderPercent(30); // 5-10
      corrections.push("страницы → 5–10 (магазину нужен каталог)");
    }
    if (newType === "Web-platform" && pageStepIndex < 2) {
      setSliderPercent(50); // 10-25
      corrections.push("страницы → 10–25 (платформа — масштабный проект)");
    }

    // Design
    if (newType === "Web-platform" && designLevel === "template") {
      setDesignLevel("semi");
      corrections.push("дизайн → полу-кастомный (шаблон не подходит для платформы)");
    }

    // Integrations
    if (newType === "Landing") {
      const toRemove = ["payment", "crm"].filter(id => activeIntegrations.has(id));
      if (toRemove.length > 0) {
        setActiveIntegrations(prev => {
          const next = new Set(prev);
          toRemove.forEach(id => next.delete(id));
          return next;
        });
        corrections.push("убраны интеграции (оплата/CRM не нужны лендингу)");
      }
    }

    // SEO
    if (newType === "Landing" && activeSeo.has("seo_advanced")) {
      setActiveSeo(prev => {
        const next = new Set(prev);
        next.delete("seo_advanced");
        if (!next.has("seo_basic")) next.add("seo_basic");
        return next;
      });
      corrections.push("SEO → базовое (продвинутое не эффективно для одной страницы)");
    }

    // Content
    if (newType === "Landing" && activeContent.has("translation")) {
      setActiveContent(prev => {
        const next = new Set(prev);
        next.delete("translation");
        return next;
      });
      corrections.push("убран перевод (мультиязычность нетипична для лендинга)");
    }

    if (corrections.length > 0) {
      showConflict("Автокоррекция: " + corrections.join("; "));
    }
  };

  const handleSliderUpdate = useCallback((clientX: number) => {
    const el = sliderRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    let pct = ((clientX - rect.left) / rect.width) * 100;
    pct = Math.max(0, Math.min(100, pct));
    const stepIdx = Math.min(Math.floor(pct / 20), 4);
    const conflict = getPageConflict(stepIdx);
    if (conflict) {
      showConflict(conflict);
      return;
    }
    setSliderPercent(pct);
  }, [typeName]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDesignChange = (levelId: string) => {
    const conflict = getDesignConflict(levelId);
    if (conflict) { showConflict(conflict); return; }
    setDesignLevel(levelId);
  };

  const handleIntegrationToggle = (id: string) => {
    const conflict = getIntegrationConflict(id);
    if (conflict && !activeIntegrations.has(id)) { showConflict(conflict); return; }
    setActiveIntegrations(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleSeoToggle = (id: string) => {
    const conflict = getSeoConflict(id);
    if (conflict && !activeSeo.has(id)) { showConflict(conflict); return; }
    setActiveSeo(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleContentToggle = (id: string) => {
    const conflict = getContentConflict(id);
    if (conflict && !activeContent.has(id)) { showConflict(conflict); return; }
    setActiveContent(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // Dynamic pricing multipliers
  const pageMultipliers = [1, 1.3, 1.7, 2.2, 3];
  const designMultipliers: Record<string, number> = { template: 1, semi: 1.5, custom: 2 };
  const complexityAdders: Record<string, number> = { minimal: 0, animated: 0.15, interactive: 0.25, premium: 0.4 };

  const pageMult = pageMultipliers[pageStepIndex];
  const designMult = designMultipliers[designLevel] ?? 1;
  const complexityMult = 1 + Array.from(activeComplexity).reduce((sum, id) => sum + (complexityAdders[id] ?? 0), 0);
  const contentMult = 1 + Array.from(activeContent).reduce((sum, id) => {
    const opt = CONTENT_OPTIONS.find(o => o.id === id);
    return sum + (opt?.percent ?? 0);
  }, 0);
  const integrationsMult = 1 + Array.from(activeIntegrations).reduce((sum, id) => {
    const opt = INTEGRATION_OPTIONS.find(o => o.id === id);
    return sum + (opt?.percent ?? 0);
  }, 0);
  const seoMult = 1 + Array.from(activeSeo).reduce((sum, id) => {
    const opt = SEO_OPTIONS.find(o => o.id === id);
    return sum + (opt?.percent ?? 0);
  }, 0);

  const supportMonthlyCost = SUPPORT_OPTIONS.find(o => o.id === supportPlan)?.monthlyCost ?? 0;
  const hostingMonthlyCost = HOSTING_OPTIONS.find(o => o.id === hostingPlan)?.monthlyCost ?? 0;
  const totalMonthlyCost = supportMonthlyCost + hostingMonthlyCost;

  const extraMult = contentMult * integrationsMult * seoMult;
  const adjustedBreakdown = {
    design: Math.round(currentType.breakdown.design * designMult * complexityMult * extraMult),
    dev: Math.round(currentType.breakdown.dev * pageMult * complexityMult * extraMult),
    content: Math.round(currentType.breakdown.content * pageMult * extraMult),
    infra: Math.round(currentType.breakdown.infra * pageMult * extraMult),
  };
  const totalPrice = adjustedBreakdown.design + adjustedBreakdown.dev + adjustedBreakdown.content + adjustedBreakdown.infra;

  const updateSlider = handleSliderUpdate;

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => { if (isDragging.current) updateSlider(e.clientX); };
    const onMouseUp = () => { isDragging.current = false; };
    const onTouchMove = (e: TouchEvent) => { if (isDragging.current) updateSlider(e.touches[0].clientX); };
    const onTouchEnd = () => { isDragging.current = false; };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
    document.addEventListener("touchmove", onTouchMove, { passive: true });
    document.addEventListener("touchend", onTouchEnd);
    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("touchend", onTouchEnd);
    };
  }, [updateSlider]);

  const submitGuard = useRef(false);

  const handleEstimateSubmit = async () => {
    if (submitGuard.current) return;
    if (!calcConsent) { setConsentError(true); return; }
    const email = submitEmail.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setSubmitError("Укажите корректный email");
      return;
    }
    submitGuard.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const result = await submitCalculatorEstimate({
        site_type: SITE_TYPE_API_MAP[SITE_TYPES[selectedType].label] || SITE_TYPES[selectedType].label.toLowerCase(),
        pages: PAGE_STEPS[pageStepIndex],
        design_level: designLevel,
        complexity: Array.from(activeComplexity),
        content: Array.from(activeContent),
        integrations: Array.from(activeIntegrations),
        seo: Array.from(activeSeo),
        support_plan: supportPlan,
        hosting_plan: hostingPlan,
        monthly_cost: totalMonthlyCost,
        estimated_price: totalPrice,
        email,
        phone: submitPhone.replace(/\D/g, "").slice(0, 11) || undefined,
      });
      setEstimateId(result.id);
      setBotCode(result.bot_code || null);
      setBotUrl(result.bot_url || null);
      setShowEmailPrompt(false);
      setSubmitSuccess(true);
    } catch {
      setSubmitError("Ошибка отправки. Попробуйте позже.");
      submitGuard.current = false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSet = (setter: React.Dispatch<React.SetStateAction<Set<string>>>) => (id: string) => {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleComplexity = toggleSet(setActiveComplexity);
  const toggleContent = handleContentToggle;
  const toggleIntegrations = handleIntegrationToggle;
  const toggleSeo = handleSeoToggle;

  const isLocked = showEmailPrompt || submitSuccess;

  const handleBack = () => {
    setShowEmailPrompt(false);
    setSubmitError(null);
    if (submitSuccess) {
      setSubmitSuccess(false);
      setEstimateId(null);
      setBotCode(null);
      setBotUrl(null);
      submitGuard.current = false;
    }
  };

  return (
    <section id="calculator" className="scroll-mt-20 relative">
      <style jsx>{`
        .slider-container { position: relative; width: 100%; height: 10px; background: rgba(200, 208, 220, 0.4); border-radius: 999px; box-shadow: inset 0 2px 6px rgba(0,0,0,0.06); cursor: pointer; }
        .slider-progress { position: absolute; height: 100%; background: linear-gradient(90deg, #2563EB, #3B82F6, #06B6D4, #60A5FA, #2563EB); background-size: 300% 100%; animation: gradientBorderFlow 4s linear infinite; border-radius: 999px; z-index: 1; box-shadow: 0 2px 12px rgba(37, 99, 235, 0.45), 0 0 8px rgba(6, 182, 212, 0.3); }
        @keyframes gradientBorderFlow { 0% { background-position: 0% 50%; } 100% { background-position: 300% 50%; } }
        .slider-thumb-glass { position: absolute; top: 50%; transform: translate(-50%, -50%); width: 65px; height: 42px; border-radius: 999px; cursor: grab; z-index: 2; background: rgba(195, 205, 225, 0.55); backdrop-filter: blur(16px) saturate(200%); -webkit-backdrop-filter: blur(16px) saturate(200%); border: 1px solid rgba(255, 255, 255, 0.5); overflow: hidden; transition: transform 0.15s ease, box-shadow 0.15s ease; box-shadow: 0 2px 12px rgba(0, 30, 63, 0.12), inset 1px 1px 0 rgba(255, 255, 255, 0.45), inset 0 0 20px rgba(255, 255, 255, 0.2); }
        .slider-thumb-glass:active { cursor: grabbing; transform: translate(-50%, -50%) scaleY(0.96) scaleX(1.08); }
        .slider-thumb-glass-overlay { position: absolute; inset: 0; z-index: 1; background: linear-gradient(180deg, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0.05) 100%); }
        .slider-thumb-glass-specular { position: absolute; inset: 0; z-index: 2; border-radius: inherit; box-shadow: inset 1px 1px 0 rgba(37, 99, 235, 0.25), inset 0 0 22px rgb(255 255 255 / 55%), inset -1px -1px 0 rgba(37, 99, 235, 0.15); }
      `}</style>

      <div className="pt-16 pb-20 max-container">
        <div className="mb-10 text-center">
          <h2 className="headline-font font-normal text-slate-800 text-2xl md:text-3xl leading-tight">
            Расчёт стоимости
          </h2>
          <p className="mt-3 text-slate-500 text-sm leading-relaxed max-w-xl mx-auto">Выберите параметры — получите ориентировочную цену. Финальная стоимость фиксируется после брифа.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className={`lg:col-span-8 ${isLocked ? "pointer-events-none opacity-50 select-none" : ""}`}>
            <div className="space-y-6">
            <RevealSection delay={1}>
              <section className="card-neu-light rounded-2xl p-5 space-y-4">
                <h3 className="label-font text-xs font-medium text-slate-400 uppercase tracking-widest">Тип проекта</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {SITE_TYPES.map((type, i) => {
                    const isSelected = selectedType === i;
                    return (
                      <div key={type.label} onClick={() => handleTypeChange(i)}
                        className={`p-4 rounded-2xl flex flex-col items-center text-center gap-2 cursor-pointer transition-all ${isSelected ? "neumorphic-inset" : "neumorphic-raised hover:scale-[1.02]"}`}
                        style={isSelected ? { border: "2px solid rgba(59,130,246,0.4)", boxShadow: "inset 6px 6px 18px #bebec8, inset -6px -6px 18px #ffffff, 0 0 16px rgba(37,99,235,0.2)" } : undefined}
                      >
                        <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${isSelected ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-400"}`}>
                          <span className="material-symbols-outlined text-xl">{type.icon}</span>
                        </div>
                        <span className={`font-medium text-xs ${isSelected ? "text-slate-800" : "text-slate-500"}`}>{type.label}</span>
                      </div>
                    );
                  })}
                </div>
              </section>
            </RevealSection>

            <RevealSection delay={2}>
              <section className="card-neu-light p-5 rounded-2xl space-y-5">
                <div className="flex justify-between items-end">
                  <div>
                    <h3 className="label-font text-xs font-medium text-slate-400 uppercase tracking-widest">Масштаб</h3>
                    <p className="headline-font text-lg text-slate-800 font-normal mt-1">Количество страниц</p>
                  </div>
                  <div className="neumorphic-inset px-4 py-1.5 rounded-xl">
                    <span className="font-medium text-blue-600 text-sm">{PAGE_STEPS[pageStepIndex]} страниц</span>
                  </div>
                </div>
                <div className="relative py-3">
                  <div ref={sliderRef} className="slider-container"
                    onMouseDown={(e) => { isDragging.current = true; updateSlider(e.clientX); }}
                    onTouchStart={(e) => { isDragging.current = true; updateSlider(e.touches[0].clientX); }}
                  >
                    <div className="slider-progress" style={{ width: `${sliderPercent}%` }} />
                    <div className="slider-thumb-glass" style={{ left: `${sliderPercent}%` }}>
                      <div className="slider-thumb-glass-overlay" />
                      <div className="slider-thumb-glass-specular" />
                    </div>
                  </div>
                </div>
                <div className="flex justify-between label-font text-xs text-slate-400 uppercase tracking-wider">
                  <span>1</span><span>5-10</span><span>10-25</span><span>25-50</span><span>50+</span>
                </div>
              </section>
            </RevealSection>

            <RevealSection delay={1}>
              <section className="card-neu-light rounded-2xl p-5 space-y-5">

                {/* Уровень дизайна — tier cards */}
                <div>
                  <h3 className="label-font text-xs font-medium text-slate-400 uppercase tracking-widest mb-4">Уровень дизайна</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {DESIGN_LEVELS.map((level) => {
                      const isActive = designLevel === level.id;
                      return (
                        <button
                          key={level.id}
                          onClick={() => handleDesignChange(level.id)}
                          className={`relative text-left p-4 rounded-xl transition-all duration-300 ${
                            isActive ? "neumorphic-inset" : "neumorphic-raised hover:scale-[1.02]"
                          }`}
                          style={isActive ? {
                            border: "1.5px solid rgba(59,130,246,0.35)",
                            boxShadow: "inset 5px 5px 14px #bebec8, inset -5px -5px 14px #ffffff, 0 0 18px rgba(37,99,235,0.18)",
                          } : undefined}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-300 ${
                              isActive ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-400"
                            }`}>
                              <span className="material-symbols-outlined text-lg">{level.icon}</span>
                            </div>
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md transition-colors duration-300 ${
                              isActive
                                ? "bg-blue-50 text-blue-600 border border-blue-200/60"
                                : "bg-slate-50 text-slate-400 border border-slate-200/60"
                            }`}>
                              {level.multiplier}
                            </span>
                          </div>
                          <p className={`text-xs font-semibold mb-0.5 transition-colors duration-300 ${isActive ? "text-slate-800" : "text-slate-600"}`}>
                            {level.label}
                          </p>
                          <p className={`text-[11px] leading-relaxed transition-colors duration-300 ${isActive ? "text-slate-500" : "text-slate-400"}`}>
                            {level.desc}
                          </p>
                          {/* Active indicator dot */}
                          {isActive && (
                            <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-blue-500" style={{
                              boxShadow: "0 0 8px rgba(37,99,235,0.5)",
                            }} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Сложность — feature toggle strips */}
                <div>
                  <h3 className="label-font text-xs font-medium text-slate-400 uppercase tracking-widest mb-3">
                    Сложность <span className="normal-case font-normal tracking-normal text-slate-500">(можно несколько)</span>
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {COMPLEXITY_OPTIONS.map((opt) => {
                      const isActive = activeComplexity.has(opt.id);
                      return (
                        <button
                          key={opt.id}
                          onClick={() => toggleComplexity(opt.id)}
                          className={`flex flex-col items-center text-center gap-2 p-5 rounded-xl transition-all duration-300 ${
                            isActive ? "neumorphic-inset" : "neumorphic-raised hover:scale-[1.02]"
                          }`}
                          style={isActive ? {
                            border: "1.5px solid rgba(59,130,246,0.3)",
                            boxShadow: "inset 5px 5px 14px #bebec8, inset -5px -5px 14px #ffffff, 0 0 16px rgba(37,99,235,0.12)",
                          } : undefined}
                        >
                          <div className={`w-10 h-10 flex items-center justify-center rounded-xl flex-shrink-0 transition-colors duration-300 ${
                            isActive ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-400"
                          }`}>
                            <span className="material-symbols-outlined text-xl">{opt.icon}</span>
                          </div>
                          <p className={`text-sm font-medium transition-colors duration-300 ${isActive ? "text-slate-800" : "text-slate-600"}`}>
                            {opt.label}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

              </section>
            </RevealSection>

            {/* Section 5: Контент */}
            <RevealSection delay={2}>
              <section className="card-neu-light rounded-2xl p-5 space-y-4">
                <h3 className="label-font text-xs font-medium text-slate-400 uppercase tracking-widest">
                  Контент <span className="normal-case font-normal tracking-normal text-slate-500">(можно несколько)</span>
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {CONTENT_OPTIONS.map((opt) => {
                    const isActive = activeContent.has(opt.id);
                    return (
                      <button key={opt.id} onClick={() => toggleContent(opt.id)}
                        className={`flex flex-col items-center text-center gap-2 p-5 rounded-xl transition-all duration-300 ${isActive ? "neumorphic-inset" : "neumorphic-raised hover:scale-[1.02]"}`}
                        style={isActive ? { border: "1.5px solid rgba(59,130,246,0.3)", boxShadow: "inset 5px 5px 14px #bebec8, inset -5px -5px 14px #ffffff, 0 0 16px rgba(37,99,235,0.12)" } : undefined}
                      >
                        <div className={`w-10 h-10 flex items-center justify-center rounded-xl flex-shrink-0 transition-colors duration-300 ${isActive ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-400"}`}>
                          <span className="material-symbols-outlined text-xl">{opt.icon}</span>
                        </div>
                        <div>
                          <p className={`text-sm font-medium transition-colors duration-300 ${isActive ? "text-slate-800" : "text-slate-600"}`}>{opt.label}</p>
                          <p className={`text-[10px] mt-0.5 transition-colors duration-300 ${isActive ? "text-blue-500" : "text-slate-400"}`}>+{Math.round(opt.percent * 100)}%</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </RevealSection>

            {/* Section 6: Интеграции */}
            <RevealSection delay={1}>
              <section className="card-neu-light rounded-2xl p-5 space-y-4">
                <h3 className="label-font text-xs font-medium text-slate-400 uppercase tracking-widest">
                  Интеграции <span className="normal-case font-normal tracking-normal text-slate-500">(можно несколько)</span>
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {INTEGRATION_OPTIONS.map((opt) => {
                    const isActive = activeIntegrations.has(opt.id);
                    return (
                      <button key={opt.id} onClick={() => toggleIntegrations(opt.id)}
                        className={`flex flex-col items-center text-center gap-2 p-5 rounded-xl transition-all duration-300 ${isActive ? "neumorphic-inset" : "neumorphic-raised hover:scale-[1.02]"}`}
                        style={isActive ? { border: "1.5px solid rgba(59,130,246,0.3)", boxShadow: "inset 5px 5px 14px #bebec8, inset -5px -5px 14px #ffffff, 0 0 16px rgba(37,99,235,0.12)" } : undefined}
                      >
                        <div className={`w-10 h-10 flex items-center justify-center rounded-xl flex-shrink-0 transition-colors duration-300 ${isActive ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-400"}`}>
                          <span className="material-symbols-outlined text-xl">{opt.icon}</span>
                        </div>
                        <div>
                          <p className={`text-sm font-medium transition-colors duration-300 ${isActive ? "text-slate-800" : "text-slate-600"}`}>{opt.label}</p>
                          <p className={`text-[10px] mt-0.5 transition-colors duration-300 ${isActive ? "text-blue-500" : "text-slate-400"}`}>+{Math.round(opt.percent * 100)}%</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </RevealSection>

            {/* Section 7: SEO и продвижение */}
            <RevealSection delay={2}>
              <section className="card-neu-light rounded-2xl p-5 space-y-4">
                <h3 className="label-font text-xs font-medium text-slate-400 uppercase tracking-widest">
                  SEO и продвижение <span className="normal-case font-normal tracking-normal text-slate-500">(можно несколько)</span>
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {SEO_OPTIONS.map((opt) => {
                    const isActive = activeSeo.has(opt.id);
                    return (
                      <button key={opt.id} onClick={() => toggleSeo(opt.id)}
                        className={`flex flex-col items-center text-center gap-2 p-5 rounded-xl transition-all duration-300 ${isActive ? "neumorphic-inset" : "neumorphic-raised hover:scale-[1.02]"}`}
                        style={isActive ? { border: "1.5px solid rgba(59,130,246,0.3)", boxShadow: "inset 5px 5px 14px #bebec8, inset -5px -5px 14px #ffffff, 0 0 16px rgba(37,99,235,0.12)" } : undefined}
                      >
                        <div className={`w-10 h-10 flex items-center justify-center rounded-xl flex-shrink-0 transition-colors duration-300 ${isActive ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-400"}`}>
                          <span className="material-symbols-outlined text-xl">{opt.icon}</span>
                        </div>
                        <div>
                          <p className={`text-sm font-medium transition-colors duration-300 ${isActive ? "text-slate-800" : "text-slate-600"}`}>{opt.label}</p>
                          <p className={`text-[10px] mt-0.5 transition-colors duration-300 ${isActive ? "text-blue-500" : "text-slate-400"}`}>+{Math.round(opt.percent * 100)}%</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </RevealSection>

            {/* Section 8: Поддержка и обслуживание */}
            <RevealSection delay={1}>
              <section className="card-neu-light rounded-2xl p-5 space-y-4">
                <h3 className="label-font text-xs font-medium text-slate-400 uppercase tracking-widest mb-4">Поддержка и обслуживание</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {SUPPORT_OPTIONS.map((opt) => {
                    const isActive = supportPlan === opt.id;
                    return (
                      <button key={opt.id} onClick={() => setSupportPlan(opt.id)}
                        className={`relative text-left p-4 rounded-xl transition-all duration-300 ${isActive ? "neumorphic-inset" : "neumorphic-raised hover:scale-[1.02]"}`}
                        style={isActive ? { border: "1.5px solid rgba(59,130,246,0.35)", boxShadow: "inset 5px 5px 14px #bebec8, inset -5px -5px 14px #ffffff, 0 0 18px rgba(37,99,235,0.18)" } : undefined}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-300 ${isActive ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-400"}`}>
                            <span className="material-symbols-outlined text-lg">{opt.icon}</span>
                          </div>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md transition-colors duration-300 ${isActive ? "bg-blue-50 text-blue-600 border border-blue-200/60" : "bg-slate-50 text-slate-400 border border-slate-200/60"}`}>
                            {opt.monthlyCost === 0 ? "0 ₽" : formatPrice(opt.monthlyCost) + "/мес"}
                          </span>
                        </div>
                        <p className={`text-xs font-semibold mb-0.5 transition-colors duration-300 ${isActive ? "text-slate-800" : "text-slate-600"}`}>{opt.label}</p>
                        <p className={`text-[11px] leading-relaxed transition-colors duration-300 ${isActive ? "text-slate-500" : "text-slate-400"}`}>{opt.desc}</p>
                        {isActive && <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-blue-500" style={{ boxShadow: "0 0 8px rgba(37,99,235,0.5)" }} />}
                      </button>
                    );
                  })}
                </div>
              </section>
            </RevealSection>

            {/* Section 9: Хостинг и домен */}
            <RevealSection delay={2}>
              <section className="card-neu-light rounded-2xl p-5 space-y-4">
                <h3 className="label-font text-xs font-medium text-slate-400 uppercase tracking-widest mb-4">Хостинг и домен</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {HOSTING_OPTIONS.map((opt) => {
                    const isActive = hostingPlan === opt.id;
                    return (
                      <button key={opt.id} onClick={() => setHostingPlan(opt.id)}
                        className={`relative text-left p-4 rounded-xl transition-all duration-300 ${isActive ? "neumorphic-inset" : "neumorphic-raised hover:scale-[1.02]"}`}
                        style={isActive ? { border: "1.5px solid rgba(59,130,246,0.35)", boxShadow: "inset 5px 5px 14px #bebec8, inset -5px -5px 14px #ffffff, 0 0 18px rgba(37,99,235,0.18)" } : undefined}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-300 ${isActive ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-400"}`}>
                            <span className="material-symbols-outlined text-lg">{opt.icon}</span>
                          </div>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md transition-colors duration-300 ${isActive ? "bg-blue-50 text-blue-600 border border-blue-200/60" : "bg-slate-50 text-slate-400 border border-slate-200/60"}`}>
                            {opt.monthlyCost === 0 ? "0 ₽" : formatPrice(opt.monthlyCost) + "/мес"}
                          </span>
                        </div>
                        <p className={`text-xs font-semibold mb-0.5 transition-colors duration-300 ${isActive ? "text-slate-800" : "text-slate-600"}`}>{opt.label}</p>
                        <p className={`text-[11px] leading-relaxed transition-colors duration-300 ${isActive ? "text-slate-500" : "text-slate-400"}`}>{opt.desc}</p>
                        {isActive && <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-blue-500" style={{ boxShadow: "0 0 8px rgba(37,99,235,0.5)" }} />}
                      </button>
                    );
                  })}
                </div>
              </section>
            </RevealSection>
            </div>
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-24" style={{ alignSelf: "start", maxHeight: "calc(100vh - 6rem)" }}>
            <div className="card-neu-light p-6 rounded-2xl relative overflow-hidden">
              <div className="relative z-10 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="label-font text-[10px] text-slate-500 uppercase tracking-widest">Расчет в реальном времени</span>
                  </div>
                  {isLocked && (
                    <button onClick={handleBack} className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-700 transition-colors cursor-pointer" title="Изменить расчёт">
                      <span className="material-symbols-outlined text-base">arrow_back</span>
                    </button>
                  )}
                </div>
                <div>
                  <h2 className="headline-font text-3xl font-normal tracking-tight gradient-text">{formatPrice(totalPrice)}</h2>
                  <p className="text-slate-500 text-xs mt-1">Ориентировочная стоимость</p>
                </div>
                {/* Breakdown + info — скрываются когда форма или результат открыты */}
                {!showEmailPrompt && !submitSuccess && (
                  <>
                    <div className="space-y-3 pt-3 border-t border-white/25">
                      <div className="flex justify-between items-center text-sm"><span className="text-slate-600">Дизайн и прототипирование</span><span className="font-medium text-slate-800">{formatPrice(adjustedBreakdown.design)}</span></div>
                      <div className="flex justify-between items-center text-sm"><span className="text-slate-600">Разработка (frontend + backend)</span><span className="font-medium text-slate-800">{formatPrice(adjustedBreakdown.dev)}</span></div>
                      <div className="flex justify-between items-center text-sm"><span className="text-slate-600">Контент и SEO</span><span className="font-medium text-slate-800">{formatPrice(adjustedBreakdown.content)}</span></div>
                      <div className="flex justify-between items-center text-sm"><span className="text-slate-600">Инфраструктура и деплой</span><span className="font-medium text-blue-600">{formatPrice(adjustedBreakdown.infra)}</span></div>
                      {contentMult > 1 && (
                        <div className="flex justify-between items-center text-sm"><span className="text-slate-600">Контент</span><span className="font-medium text-slate-500">+{Math.round((contentMult - 1) * 100)}%</span></div>
                      )}
                      {integrationsMult > 1 && (
                        <div className="flex justify-between items-center text-sm"><span className="text-slate-600">Интеграции</span><span className="font-medium text-slate-500">+{Math.round((integrationsMult - 1) * 100)}%</span></div>
                      )}
                      {seoMult > 1 && (
                        <div className="flex justify-between items-center text-sm"><span className="text-slate-600">SEO и продвижение</span><span className="font-medium text-slate-500">+{Math.round((seoMult - 1) * 100)}%</span></div>
                      )}
                    </div>

                    {totalMonthlyCost > 0 && (
                      <div className="space-y-3 pt-3 border-t border-white/25">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-sm text-slate-400">calendar_month</span>
                          <span className="label-font text-[10px] text-slate-500 uppercase tracking-widest">Ежемесячные расходы</span>
                        </div>
                        {supportMonthlyCost > 0 && (
                          <div className="flex justify-between items-center text-sm"><span className="text-slate-600">Поддержка</span><span className="font-medium text-slate-800">{formatPrice(supportMonthlyCost)}/мес</span></div>
                        )}
                        {hostingMonthlyCost > 0 && (
                          <div className="flex justify-between items-center text-sm"><span className="text-slate-600">Хостинг</span><span className="font-medium text-slate-800">{formatPrice(hostingMonthlyCost)}/мес</span></div>
                        )}
                        <div className="flex justify-between items-center text-sm font-medium pt-1 border-t border-white/15">
                          <span className="text-slate-700">Итого ежемесячно</span>
                          <span className="gradient-text">{formatPrice(totalMonthlyCost)}/мес</span>
                        </div>
                      </div>
                    )}

                    <div className="neumorphic-inset rounded-xl p-3 bg-white/15">
                      <div className="flex gap-2 items-start">
                        <span className="material-symbols-outlined text-blue-500 text-base flex-shrink-0 mt-0.5">info</span>
                        <p className="text-[11px] text-slate-500 leading-relaxed">Расчет основан на актуальных ценах Q2 2026. Итоговая стоимость уточняется на брифинге.</p>
                      </div>
                    </div>

                    <button className="w-full py-3.5 text-sm text-white font-medium cursor-pointer" style={{ borderRadius: "12px", background: "linear-gradient(90deg, #2563EB, #3B82F6, #06B6D4, #60A5FA, #2563EB)", backgroundSize: "300% 100%", animation: "gradientBorderFlow 4s linear infinite", border: "1px solid rgba(255, 255, 255, 0.15)", boxShadow: "0 8px 28px rgba(37, 99, 235, 0.4), 0 4px 16px rgba(6, 182, 212, 0.25), inset 0 1px 0 rgba(255,255,255,0.2)" }}
                      onClick={() => setShowEmailPrompt(true)}>Оставить заявку</button>

                    {estimateId ? (
                      <a href={getPdfUrl(estimateId)} target="_blank" rel="noopener noreferrer" className="w-full py-3 text-xs block text-center font-medium rounded-xl neumorphic-raised hover:scale-[1.02] transition-transform" style={{ color: "var(--text-primary)" }}>Скачать PDF</a>
                    ) : (
                      <button className="w-full py-3 text-xs disabled:opacity-40 font-medium rounded-xl neumorphic-raised" style={{ color: "var(--text-secondary)" }} disabled title="Сначала отправьте заявку">Скачать PDF</button>
                    )}
                  </>
                )}

                {/* Форма — заменяет breakdown */}
                {showEmailPrompt && (
                  <div className="space-y-3 pt-3 border-t border-white/25">
                    <input type="tel" placeholder="+7 (___) ___-__-__" aria-label="Телефон" value={submitPhone}
                      onChange={(e) => {
                        let v = e.target.value.replace(/\D/g, "");
                        if (v.length === 0) { setSubmitPhone(""); return; }
                        if (v[0] === "8") v = "7" + v.slice(1);
                        if (v[0] !== "7") v = "7" + v;
                        v = v.slice(0, 11);
                        let f = "+7";
                        if (v.length > 1) f += " (" + v.slice(1, 4);
                        if (v.length > 4) f += ") " + v.slice(4, 7);
                        if (v.length > 7) f += "-" + v.slice(7, 9);
                        if (v.length > 9) f += "-" + v.slice(9, 11);
                        setSubmitPhone(f);
                      }}
                      className="neumorphic-inset rounded-xl p-3.5 text-sm outline-none border-none bg-transparent w-full" />
                    <input type="email" placeholder="Email" aria-label="Email" required value={submitEmail} onChange={(e) => { setSubmitEmail(e.target.value); setSubmitError(null); }} className="neumorphic-inset rounded-xl p-3.5 text-sm outline-none border-none bg-transparent w-full" />
                    <div className="flex items-start gap-2">
                      <button type="button" onClick={() => { setCalcConsent(!calcConsent); setConsentError(false); }} role="checkbox" aria-checked={calcConsent} aria-label="Согласие на обработку персональных данных" className="neumorphic-inset w-5 h-5 rounded-md flex-shrink-0 mt-0.5 flex items-center justify-center cursor-pointer"
                        style={consentError ? { boxShadow: "inset 4px 4px 12px rgba(239,68,68,0.15), inset -4px -4px 12px rgba(255,255,255,0.8), 0 0 0 2px rgba(239,68,68,0.4)" } : {}}>
                        {calcConsent && <span className="material-symbols-outlined text-sm leading-none text-blue-500">check</span>}
                      </button>
                      <label className="text-xs cursor-pointer leading-relaxed text-slate-500" onClick={() => { setCalcConsent(!calcConsent); setConsentError(false); }}>
                        Согласен на обработку персональных данных
                      </label>
                    </div>
                    {consentError && <p className="text-xs text-red-500">Необходимо дать согласие</p>}
                    <div className="flex gap-3">
                      <button className="btn-primary flex-1 py-3 text-sm disabled:opacity-60" style={{ borderRadius: "12px" }} disabled={isSubmitting} onClick={handleEstimateSubmit}>{isSubmitting ? "Отправка..." : "Отправить"}</button>
                      <button className="btn-secondary flex-1 py-3 text-sm" style={{ borderRadius: "12px" }} onClick={() => { setShowEmailPrompt(false); setSubmitError(null); }}>Отмена</button>
                    </div>
                  </div>
                )}

                {submitError && <p className="text-sm text-red-500 text-center">{submitError}</p>}

                {/* Результат — заменяет breakdown */}
                {submitSuccess && (
                  <div className="flex flex-col items-center text-center gap-3 pt-3 border-t border-white/25">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center"><span className="material-symbols-outlined text-xl text-emerald-500">check_circle</span></div>
                    <div><p className="font-medium text-slate-800 mb-0.5 text-sm">Расчёт отправлен!</p><p className="text-xs text-slate-500">Подготовим КП и свяжемся в течение 24 часов</p></div>

                    {botCode && (
                      <div className="w-full neumorphic-inset rounded-xl p-4 mt-1">
                        <p className="text-xs text-slate-500 mb-1">Код для подключения к боту:</p>
                        <p className="text-2xl font-bold text-[var(--text-primary)] tracking-[6px] text-center">{botCode}</p>
                        <p className="text-[10px] text-slate-400 mt-1">Действует 24 часа</p>
                      </div>
                    )}

                    {botUrl ? (
                      <a href={botUrl} target="_blank" rel="noopener noreferrer"
                        className="w-full py-3 text-sm text-white font-medium rounded-xl flex items-center justify-center gap-2"
                        style={{ background: "linear-gradient(135deg, #3B82F6, #06B6D4)", boxShadow: "0 4px 16px rgba(59,130,246,0.3)" }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
                        Открыть бота
                      </a>
                    ) : (
                      <div className="w-full py-3 text-xs text-center text-slate-400 neumorphic-inset rounded-xl">
                        Telegram-бот скоро будет доступен
                      </div>
                    )}

                    {estimateId && (
                      <a href={getPdfUrl(estimateId)} target="_blank" rel="noopener noreferrer" className="w-full py-3 text-xs block text-center font-medium rounded-xl neumorphic-raised hover:scale-[1.02] transition-transform" style={{ color: "var(--text-primary)" }}>Скачать PDF</a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Conflict hint toast */}
      {conflictHint && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-lg w-[90%] animate-slide-up">
          <div className="flex items-start gap-3 px-5 py-4 rounded-2xl text-sm"
            style={{
              background: "rgba(255, 255, 255, 0.85)",
              backdropFilter: "blur(20px) saturate(180%)",
              WebkitBackdropFilter: "blur(20px) saturate(180%)",
              border: "1px solid rgba(234, 179, 8, 0.3)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.5)",
            }}
          >
            <span className="material-symbols-outlined text-amber-500 text-xl flex-shrink-0 mt-0.5">info</span>
            <p className="text-slate-700 leading-relaxed">{conflictHint}</p>
            <button onClick={() => setConflictHint(null)} className="text-slate-400 hover:text-slate-600 flex-shrink-0 ml-2 cursor-pointer">
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
