"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { RevealSection } from "../animations/RevealSection";
import { submitCalculatorEstimate, getPdfUrl, preferCalculatorEmail } from "../../lib/api";

interface SiteType {
  icon: string;
  label: string; // внутренний идентификатор (оставляем английский для API и проверок конфликтов)
  displayLabel: string;
  price: number;
  priceLabel: string;
  breakdown: { design: number; dev: number; content: number; infra: number };
  info: string;
}

const SITE_TYPES: SiteType[] = [
  { icon: "web", label: "Landing", displayLabel: "Лендинг", price: 40000, priceLabel: "40 000 ₽", breakdown: { design: 14000, dev: 18000, content: 4000, infra: 4000 }, info: "Одностраничный сайт с быстрой загрузкой. Цель — приём заявок по одному продукту или услуге. Идеален для рекламных кампаний." },
  { icon: "business", label: "Business-site", displayLabel: "Бизнес-сайт", price: 70000, priceLabel: "70 000 ₽", breakdown: { design: 22000, dev: 33000, content: 8000, infra: 7000 }, info: "Многостраничный сайт с разделами «Услуги», «О нас», «Блог». Подходит для B2B/B2C компаний, которым нужно разложить портфолио услуг и работать со SEO." },
  { icon: "storefront", label: "Internet-shop", displayLabel: "Интернет-магазин", price: 120000, priceLabel: "120 000 ₽", breakdown: { design: 35000, dev: 55000, content: 15000, infra: 15000 }, info: "Каталог товаров с фильтрами, корзиной, оплатой, интеграцией с 1С/CRM. Можно подключить личный кабинет, программу лояльности, доставку." },
  { icon: "developer_board", label: "Web-platform", displayLabel: "Веб-платформа", price: 250000, priceLabel: "250 000 ₽", breakdown: { design: 70000, dev: 120000, content: 30000, infra: 30000 }, info: "Кастомный сервис с API, личными кабинетами, ролями, внутренней логикой. Подходит для SaaS-продуктов, внутренних инструментов, маркетплейсов." },
];

const MAX_PAGES = 100;

// Логарифмическая шкала: 1–5 страниц занимают ~40% слайдера, 50–100 — последние ~15%.
// Так первые значения, где разница «1/2/3/5 страниц» существенна для цены и смысла, получают больше места.
function pagesToPercent(n: number): number {
  if (n <= 1) return 0;
  if (n >= MAX_PAGES) return 100;
  return (Math.log10(n) / Math.log10(MAX_PAGES)) * 100;
}

function percentToPages(pct: number): number {
  if (pct <= 0) return 1;
  if (pct >= 100) return MAX_PAGES;
  return Math.round(Math.pow(10, (pct / 100) * Math.log10(MAX_PAGES)));
}

function pageMultiplier(n: number): number {
  // Интерполяция по точкам-якорям для плавного роста цены
  const anchors: [number, number][] = [
    [1, 1.0], [5, 1.3], [10, 1.7], [25, 2.2], [50, 3.0], [100, 3.8],
  ];
  if (n <= anchors[0][0]) return anchors[0][1];
  if (n >= anchors[anchors.length - 1][0]) return anchors[anchors.length - 1][1];
  for (let i = 1; i < anchors.length; i++) {
    const [pn, pm] = anchors[i - 1];
    const [nn, nm] = anchors[i];
    if (n <= nn) return pm + (nm - pm) * (n - pn) / (nn - pn);
  }
  return anchors[anchors.length - 1][1];
}

function pageWord(n: number): string {
  const mod100 = n % 100;
  const mod10 = n % 10;
  if (mod100 >= 11 && mod100 <= 14) return "страниц";
  if (mod10 === 1) return "страница";
  if (mod10 >= 2 && mod10 <= 4) return "страницы";
  return "страниц";
}

function pageCountToRange(n: number): string {
  if (n <= 1) return "1";
  if (n <= 10) return "2-10";
  if (n <= 25) return "11-25";
  if (n <= 50) return "26-50";
  return "50+";
}
const DESIGN_LEVELS = [
  { label: "Шаблонный", id: "template", icon: "grid_view", desc: "Готовый макет, минимум правок", multiplier: "×1", info: "Берём готовый макет из нашей библиотеки и адаптируем под ваш бренд: меняем цвета, шрифты, фото, логотип. Структура уже протестирована — быстро и надёжно." },
  { label: "Полу-кастомный", id: "semi", icon: "tune", desc: "Адаптация под бренд и задачи", multiplier: "×1.5", info: "Берём рабочую основу и переделываем под вашу задачу: меняем структуру секций, добавляем нужные блоки, настраиваем под фирменный стиль. Золотая середина по цене и срокам." },
  { label: "Кастомный", id: "custom", icon: "brush", desc: "Уникальный дизайн с нуля", multiplier: "×2", info: "Проектируем с нуля под вашу задачу: UX-анализ, прототип, авторская подача. Получаете абсолютно уникальный сайт, который ни у кого больше не будет." },
];
const COMPLEXITY_OPTIONS = [
  { icon: "layers", label: "Минималистичный", id: "minimal", desc: "Чистые макеты, быстрая загрузка", info: "Спокойный чистый дизайн без лишних эффектов. Максимально быстрая загрузка, отлично индексируется SEO, хорошо работает на мобильных устройствах." },
  { icon: "animation", label: "Анимированный", id: "animated", desc: "Плавные переходы и микро-анимации", info: "Плавные появления секций (fade-in), микро-анимации кнопок и иконок, плавные переходы между страницами. Добавляет живости, не перегружая интерфейс." },
  { icon: "touch_app", label: "Интерактивный", id: "interactive", desc: "Формы, фильтры, калькуляторы", info: "Продвинутая интерактивность: фильтры, сортировка, калькуляторы, модальные окна, аккордеоны, табы. Вовлекает пользователя и собирает больше данных." },
  { icon: "diamond", label: "Премиум", id: "premium", desc: "3D, параллакс, нестандартные эффекты", info: "Нестандартные эффекты: 3D-элементы, параллакс-скролл, WebGL, кастомные переходы. Эффектно выглядит, но требует больше времени и бюджета." },
];

interface MultiSelectOption {
  icon: string;
  label: string;
  id: string;
  desc: string;
  percent: number;
  info: string;
}

const CONTENT_OPTIONS: MultiSelectOption[] = [
  { icon: "edit_note", label: "Копирайтинг", id: "copywriting", desc: "Тексты для всех страниц", percent: 0.10, info: "Пишем тексты всех страниц под вашу задачу: структура, заголовки, УТП, призывы. Вы даёте информацию о бизнесе — мы превращаем в убедительный текст. Не плейсхолдеры, а готовый контент." },
  { icon: "photo_camera", label: "Фотосессия / фотоконтент", id: "photo", desc: "Профессиональные фотографии", percent: 0.08, info: "Организуем фотосессию (продуктовую, репортажную, lifestyle) или подбираем подходящий стоковый контент. Доработка под сайт — кадрирование, цветокоррекция, ретушь." },
  { icon: "videocam", label: "Видеоконтент", id: "video", desc: "Видеоролики и монтаж", percent: 0.12, info: "Снимаем видео-обложку для hero или монтируем промо-ролик. Короткие сторис-анимации из ваших фото. Готовим под нужные форматы (lazy-loading, WebM/MP4)." },
  { icon: "translate", label: "Перевод на другие языки", id: "translation", desc: "Мультиязычность сайта", percent: 0.15, info: "Переводим контент сайта на английский или другие языки. Настраиваем переключатель языка в хедере. Мета-теги, URL и микроразметка — корректно локализованы по стандарту." },
];

const INTEGRATION_OPTIONS: MultiSelectOption[] = [
  { icon: "hub", label: "CRM-система", id: "crm", desc: "Интеграция с CRM", percent: 0.10, info: "Заявки и лиды автоматически попадают в вашу CRM (AmoCRM, Битрикс24, retailCRM, HubSpot). Настраиваем webhook, маппинг полей, источник трафика. Не нужно копировать из почты руками." },
  { icon: "analytics", label: "Аналитика (Яндекс.Метрика / GA)", id: "analytics", desc: "Системы аналитики", percent: 0.03, info: "Яндекс.Метрика или Google Analytics с настройкой целей: отправка формы, клик по кнопке, переход в оплату. Включаем вебвизор для просмотра поведения пользователей." },
  { icon: "payments", label: "Онлайн-оплата", id: "payment", desc: "Приём платежей", percent: 0.12, info: "Приём платежей через ЮKassa, Тинькофф, Сбер, Stripe или крипту. Подключаем к вашей CRM или 1С. Если нужно — кассовый чек в ФНС по 54-ФЗ, SBP, сплит-платежи." },
  { icon: "chat", label: "Чат / мессенджер", id: "chat", desc: "Онлайн-консультант", percent: 0.05, info: "Подключаем онлайн-консультант (Jivo, Verbox, Talk-Me) или чат-бота для первой линии. Уведомления в Telegram, сохранение истории, интеграция с CRM." },
  { icon: "mail", label: "Email-рассылки", id: "email_marketing", desc: "Email-маркетинг", percent: 0.07, info: "Рассылки через Unisender, Mailchimp или SendPulse. Шаблоны писем, автоворонки, триггерные цепочки (брошенная корзина, welcome-цикл), сегментация подписчиков." },
];

const SEO_OPTIONS: MultiSelectOption[] = [
  { icon: "search", label: "Базовое SEO", id: "seo_basic", desc: "Мета-теги, sitemap, robots", percent: 0.05, info: "Оптимизируем мета-теги (title, description, OG) на всех страницах, генерируем sitemap.xml и robots.txt. Минимальный набор, чтобы сайт индексировался в Яндексе и Google и красиво отображался в мессенджерах." },
  { icon: "trending_up", label: "Продвинутое SEO", id: "seo_advanced", desc: "Семантика, ссылки, контент-план", percent: 0.12, info: "Собираем семантическое ядро под вашу нишу, прописываем H1–H3, микроразметку Schema.org, оптимизируем структуру URL и скорость загрузки. Подготавливаем сайт к продвижению в поиске." },
  { icon: "ads_click", label: "Настройка контекстной рекламы", id: "context_ads", desc: "Яндекс.Директ / Google Ads", percent: 0.08, info: "Настраиваем Яндекс.Директ или Google Ads под ваши ключевые запросы: собираем семантику, пишем объявления, подключаем цели в метрике. Передаём вам доступы и инструкцию по управлению." },
  { icon: "share", label: "SMM-стратегия", id: "smm", desc: "Стратегия соцсетей", percent: 0.06, info: "Разрабатываем стратегию присутствия в соцсетях (ВК, Telegram, Instagram). Контент-план на 1-3 месяца, рубрикатор, tone of voice, референсы визуала." },
];

interface SingleSelectOption {
  icon: string;
  label: string;
  id: string;
  desc: string;
  monthlyCost: number;
  info: string;
}

const SUPPORT_OPTIONS: SingleSelectOption[] = [
  { icon: "block", label: "Без поддержки", id: "none", desc: "Самостоятельное обслуживание", monthlyCost: 0, info: "Сайт передаём на руки вместе с исходниками, доступами и инструкцией. Обслуживаете самостоятельно или своими силами. В первые 30 дней баги по нашей вине чиним бесплатно." },
  { icon: "shield", label: "Базовая (обновления, бэкапы)", id: "basic_support", desc: "Техническая поддержка", monthlyCost: 3000, info: "Базовая поддержка: обновления CMS и зависимостей, еженедельный backup, мониторинг uptime, мелкие правки контента до 2 часов в месяц. Реагирование по SLA в рабочее время." },
  { icon: "verified_user", label: "Полная (+ правки контента, мониторинг)", id: "full_support", desc: "Комплексное обслуживание", monthlyCost: 8000, info: "Всё из базовой + правки контента до 6 часов в месяц, приоритетная реакция (в том числе вечером), консультации по развитию сайта и аналитика трафика." },
];

const HOSTING_OPTIONS: SingleSelectOption[] = [
  { icon: "dns", label: "Свой хостинг", id: "self", desc: "Размещение на своём сервере", monthlyCost: 0, info: "Размещаем сайт на вашем хостинге (Timeweb, Beget, VPS и др.). Помогаем с первичной настройкой — SSL, домены, бэкапы — при необходимости." },
  { icon: "cloud", label: "Наш хостинг (базовый)", id: "basic_hosting", desc: "Shared-сервер, SSL, бэкапы", monthlyCost: 500, info: "Shared-сервер под Next.js / PHP / Node: SSL-сертификат, ежедневные бэкапы (хранятся 7 дней), автоматические обновления, мониторинг uptime." },
  { icon: "cloud_done", label: "Наш хостинг (премиум)", id: "premium_hosting", desc: "Выделенный сервер, CDN, мониторинг", monthlyCost: 2000, info: "Выделенный VPS (2 vCPU, 4 ГБ RAM), CDN для статики, бэкапы (хранятся 30 дней), приоритетный мониторинг и реагирование, логи производительности." },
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

function InfoTooltip({ text }: { text: string }) {
  const [show, setShow] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [mounted, setMounted] = useState(false);
  const iconRef = useRef<HTMLSpanElement>(null);

  useEffect(() => setMounted(true), []);

  const updatePos = () => {
    const rect = iconRef.current?.getBoundingClientRect();
    if (rect) setPos({ x: rect.left + rect.width / 2, y: rect.bottom + 8 });
  };

  useEffect(() => {
    if (!show) return;
    const hide = () => setShow(false);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => {
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, [show]);

  return (
    <span
      ref={iconRef}
      className="relative inline-flex align-middle"
      onClick={(e) => e.stopPropagation()}
      onMouseEnter={() => { updatePos(); setShow(true); }}
      onMouseLeave={() => setShow(false)}
      onFocus={() => { updatePos(); setShow(true); }}
      onBlur={() => setShow(false)}
    >
      <span
        className="w-4 h-4 rounded-full bg-slate-200 text-slate-500 text-[10px] font-bold flex items-center justify-center cursor-help hover:bg-blue-100 hover:text-blue-600 transition-colors leading-none"
        aria-label="Подробнее"
        role="button"
        tabIndex={0}
      >i</span>
      {mounted && show && createPortal(
        <div
          className="fixed p-3 bg-slate-800 text-white text-xs leading-relaxed rounded-lg shadow-xl normal-case tracking-normal font-normal text-left pointer-events-none"
          style={{
            left: pos.x,
            top: pos.y,
            transform: "translateX(-50%)",
            zIndex: 9999,
            width: "min(14rem, calc(100vw - 2rem))",
            maxWidth: "calc(100vw - 2rem)",
          }}
        >
          {text}
        </div>,
        document.body
      )}
    </span>
  );
}

export function CalculatorSection() {
  const [selectedType, setSelectedType] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [pageInputValue, setPageInputValue] = useState("1");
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
  const [emailSending, setEmailSending] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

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
  const sliderPercent = pagesToPercent(pageCount);

  // --- Conflict rules ---
  const typeName = currentType.label;

  const getPageConflict = (n: number): string | null => {
    if (typeName === "Landing" && n !== 1)
      return "Лендинг — одностраничный сайт. Для нескольких страниц выберите другой тип.";
    if (typeName === "Internet-shop" && n < 2)
      return "Интернет-магазин требует минимум 2 страницы (каталог + карточки товаров).";
    if (typeName === "Web-platform" && n < 10)
      return "Веб-платформа — масштабный проект, обычно от 10 страниц и более.";
    return null;
  };

  const minPagesForType = typeName === "Internet-shop" ? 2 : typeName === "Web-platform" ? 10 : 1;
  const maxPagesForType = typeName === "Landing" ? 1 : MAX_PAGES;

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

  const getContentConflict = (_optId: string): string | null => {
    // Мультиязычность для лендинга теперь разрешена.
    return null;
  };

  // Wrapped setters with conflict checks
  const handleTypeChange = (i: number) => {
    setSelectedType(i);
    const newType = SITE_TYPES[i].label;
    const corrections: string[] = [];

    // Pages
    if (newType === "Landing" && pageCount !== 1) {
      setPageCount(1);
      setPageInputValue("1");
      corrections.push("страницы → 1 (лендинг — одностраничный)");
    }
    if (newType === "Internet-shop" && pageCount < 2) {
      setPageCount(5);
      setPageInputValue("5");
      corrections.push("страницы → 5 (магазину нужен каталог)");
    }
    if (newType === "Web-platform" && pageCount < 10) {
      setPageCount(15);
      setPageInputValue("15");
      corrections.push("страницы → 15 (платформа — масштабный проект)");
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

    if (corrections.length > 0) {
      showConflict("Автокоррекция: " + corrections.join("; "));
    }
  };

  const commitPageCount = useCallback((n: number) => {
    const clamped = Math.max(1, Math.min(MAX_PAGES, Math.round(n)));
    const conflict = getPageConflict(clamped);
    if (conflict) {
      showConflict(conflict);
      setPageInputValue(String(pageCount));
      return;
    }
    setPageCount(clamped);
    setPageInputValue(String(clamped));
  }, [typeName, pageCount]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSliderUpdate = useCallback((clientX: number) => {
    const el = sliderRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    commitPageCount(percentToPages(pct));
  }, [commitPageCount]);

  const commitPageInput = () => {
    const n = parseInt(pageInputValue.replace(/\D/g, ""), 10);
    if (isNaN(n) || n < 1) {
      setPageInputValue(String(pageCount));
      return;
    }
    commitPageCount(n);
  };

  const stepPages = (delta: number) => commitPageCount(pageCount + delta);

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
  const designMultipliers: Record<string, number> = { template: 1, semi: 1.5, custom: 2 };
  const complexityAdders: Record<string, number> = { minimal: 0, animated: 0.15, interactive: 0.25, premium: 0.4 };

  const pageMult = pageMultiplier(pageCount);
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
        pages: pageCountToRange(pageCount),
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
      setEmailSent(false);
      setEmailSending(false);
      submitGuard.current = false;
    }
  };

  const handlePreferEmail = async () => {
    if (!estimateId || emailSending || emailSent) return;
    setEmailSending(true);
    try {
      await preferCalculatorEmail(estimateId);
      setEmailSent(true);
    } catch {
      setSubmitError("Не удалось отправить. Попробуйте позже.");
    } finally {
      setEmailSending(false);
    }
  };

  return (
    <section id="calculator" className="scroll-mt-20 relative">
      <style jsx>{`
        .slider-container { position: relative; width: 100%; height: 10px; background: rgba(200, 208, 220, 0.4); border-radius: 999px; box-shadow: inset 0 2px 6px rgba(0,0,0,0.06); cursor: pointer; }
        .slider-progress { position: absolute; height: 100%; background: linear-gradient(90deg, #2563EB, #3B82F6, #06B6D4, #60A5FA, #2563EB); background-size: 300% 100%; animation: gradientBorderFlow 4s linear infinite; border-radius: 999px; z-index: 1; box-shadow: 0 2px 12px rgba(37, 99, 235, 0.45), 0 0 8px rgba(6, 182, 212, 0.3); }
        @keyframes gradientBorderFlow { 0% { background-position: 0% 50%; } 100% { background-position: 300% 50%; } }
        .slider-thumb-glass { position: absolute; top: 50%; transform: translate(-50%, -50%); width: 44px; height: 28px; border-radius: 999px; cursor: grab; z-index: 2; background: rgba(195, 205, 225, 0.55); backdrop-filter: blur(16px) saturate(200%); -webkit-backdrop-filter: blur(16px) saturate(200%); border: 1px solid rgba(255, 255, 255, 0.5); overflow: hidden; transition: transform 0.15s ease, box-shadow 0.15s ease; box-shadow: 0 2px 12px rgba(0, 30, 63, 0.12), inset 1px 1px 0 rgba(255, 255, 255, 0.45), inset 0 0 20px rgba(255, 255, 255, 0.2); }
        .slider-thumb-glass:hover { box-shadow: 0 4px 16px rgba(0, 30, 63, 0.18), inset 1px 1px 0 rgba(255, 255, 255, 0.55), inset 0 0 24px rgba(255, 255, 255, 0.28); }
        .slider-thumb-glass:active { cursor: grabbing; transform: translate(-50%, -50%) scaleY(0.94) scaleX(1.08); }
        .slider-thumb-glass-overlay { position: absolute; inset: 0; z-index: 1; background: linear-gradient(180deg, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.05) 100%); }
        .slider-thumb-glass-specular { position: absolute; inset: 0; z-index: 2; border-radius: inherit; box-shadow: inset 1px 1px 0 rgba(37, 99, 235, 0.25), inset 0 0 22px rgba(255, 255, 255, 0.55), inset -1px -1px 0 rgba(37, 99, 235, 0.15); }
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
                        className={`relative p-4 rounded-2xl flex flex-col items-center text-center gap-2 cursor-pointer transition-all ${isSelected ? "neumorphic-inset" : "neumorphic-raised hover:scale-[1.02]"}`}
                        style={isSelected ? { border: "2px solid rgba(59,130,246,0.4)", boxShadow: "inset 6px 6px 18px #bebec8, inset -6px -6px 18px #ffffff, 0 0 16px rgba(37,99,235,0.2)" } : undefined}
                      >
                        <div className="absolute top-2 right-2"><InfoTooltip text={type.info} /></div>
                        <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${isSelected ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-400"}`}>
                          <span className="material-symbols-outlined text-xl">{type.icon}</span>
                        </div>
                        <span className={`font-medium text-xs ${isSelected ? "text-slate-800" : "text-slate-500"}`}>{type.displayLabel}</span>
                      </div>
                    );
                  })}
                </div>
              </section>
            </RevealSection>

            <RevealSection delay={2}>
              <section className="card-neu-light p-5 rounded-2xl space-y-5">
                <div className="flex justify-between items-end flex-wrap gap-3">
                  <div className="flex items-center gap-2">
                    <h3 className="label-font text-xs font-medium text-slate-400 uppercase tracking-widest">Масштаб</h3>
                    <InfoTooltip text="Количество страниц влияет на стоимость и сроки. 1 страница — лендинг. 5–10 — визитка или бизнес-сайт. 10–25 — каталог или блог. 25–50 — крупный корпоративный портал. 50+ — платформа/СМИ." />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="neumorphic-inset flex items-center gap-1 rounded-xl pl-1.5 pr-1.5 py-1">
                      <button
                        type="button"
                        aria-label="Уменьшить количество страниц"
                        onClick={() => stepPages(-1)}
                        disabled={pageCount <= minPagesForType}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-blue-600 disabled:text-slate-300 disabled:cursor-not-allowed hover:bg-blue-50 transition-colors text-lg font-medium leading-none"
                      >−</button>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={pageInputValue}
                        onChange={(e) => setPageInputValue(e.target.value.replace(/\D/g, "").slice(0, 3))}
                        onBlur={commitPageInput}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.currentTarget.blur(); } }}
                        className="w-12 text-center bg-transparent outline-none font-medium text-blue-600 text-sm"
                      />
                      <button
                        type="button"
                        aria-label="Увеличить количество страниц"
                        onClick={() => stepPages(+1)}
                        disabled={pageCount >= maxPagesForType}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-blue-600 disabled:text-slate-300 disabled:cursor-not-allowed hover:bg-blue-50 transition-colors text-lg font-medium leading-none"
                      >+</button>
                    </div>
                    <span className="text-slate-400 text-xs">{pageWord(pageCount)}</span>
                  </div>
                </div>
                <p className="headline-font text-lg text-slate-800 font-normal">Количество страниц</p>
                <div className="relative py-4 px-3">
                  <div ref={sliderRef} className="slider-container"
                    onMouseDown={(e) => { isDragging.current = true; updateSlider(e.clientX); }}
                    onTouchStart={(e) => { isDragging.current = true; updateSlider(e.touches[0].clientX); }}
                  >
                    <div className="slider-progress" style={{ width: `${sliderPercent}%` }} />
                    <div
                      className="slider-thumb-glass"
                      style={{ left: `calc((100% - 44px) * ${sliderPercent} / 100 + 22px)` }}
                    >
                      <div className="slider-thumb-glass-overlay" />
                      <div className="slider-thumb-glass-specular" />
                    </div>
                  </div>
                </div>
                <div className="relative h-4 mx-3 label-font text-xs text-slate-400 uppercase tracking-wider">
                  {[
                    { label: "1", n: 1 },
                    { label: "3", n: 3 },
                    { label: "5", n: 5 },
                    { label: "10", n: 10 },
                    { label: "25", n: 25 },
                    { label: "50", n: 50 },
                    { label: "100+", n: 100 },
                  ].map((tick) => (
                    <span
                      key={tick.label}
                      className="absolute -translate-x-1/2"
                      style={{ left: `${pagesToPercent(tick.n)}%` }}
                    >{tick.label}</span>
                  ))}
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
                      const isLocked = !isActive && !!getDesignConflict(level.id);
                      return (
                        <button
                          key={level.id}
                          onClick={() => handleDesignChange(level.id)}
                          className={`relative text-left p-4 rounded-xl transition-all duration-300 ${
                            isActive ? "neumorphic-inset" : isLocked ? "neumorphic-raised" : "neumorphic-raised hover:scale-[1.02]"
                          } ${isLocked ? "opacity-40 saturate-0 cursor-not-allowed" : ""}`}
                          aria-disabled={isLocked}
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
                          <p className={`text-xs font-semibold mb-0.5 transition-colors duration-300 flex items-center gap-1.5 ${isActive ? "text-slate-800" : "text-slate-600"}`}>
                            <span>{level.label}</span>
                            <InfoTooltip text={level.info} />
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
                          <p className={`text-sm font-medium transition-colors duration-300 flex items-center justify-center gap-1.5 ${isActive ? "text-slate-800" : "text-slate-600"}`}>
                            <span>{opt.label}</span>
                            <InfoTooltip text={opt.info} />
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
                          <p className={`text-sm font-medium transition-colors duration-300 flex items-center justify-center gap-1.5 ${isActive ? "text-slate-800" : "text-slate-600"}`}>
                            <span>{opt.label}</span>
                            <InfoTooltip text={opt.info} />
                          </p>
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
                    const isLocked = !isActive && !!getIntegrationConflict(opt.id);
                    return (
                      <button key={opt.id} onClick={() => toggleIntegrations(opt.id)}
                        className={`flex flex-col items-center text-center gap-2 p-5 rounded-xl transition-all duration-300 ${isActive ? "neumorphic-inset" : isLocked ? "neumorphic-raised" : "neumorphic-raised hover:scale-[1.02]"} ${isLocked ? "opacity-40 saturate-0 cursor-not-allowed" : ""}`}
                        aria-disabled={isLocked}
                        style={isActive ? { border: "1.5px solid rgba(59,130,246,0.3)", boxShadow: "inset 5px 5px 14px #bebec8, inset -5px -5px 14px #ffffff, 0 0 16px rgba(37,99,235,0.12)" } : undefined}
                      >
                        <div className={`w-10 h-10 flex items-center justify-center rounded-xl flex-shrink-0 transition-colors duration-300 ${isActive ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-400"}`}>
                          <span className="material-symbols-outlined text-xl">{opt.icon}</span>
                        </div>
                        <div>
                          <p className={`text-sm font-medium transition-colors duration-300 flex items-center justify-center gap-1.5 ${isActive ? "text-slate-800" : "text-slate-600"}`}>
                            <span>{opt.label}</span>
                            <InfoTooltip text={opt.info} />
                          </p>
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
                    const isLocked = !isActive && !!getSeoConflict(opt.id);
                    return (
                      <button key={opt.id} onClick={() => toggleSeo(opt.id)}
                        className={`flex flex-col items-center text-center gap-2 p-5 rounded-xl transition-all duration-300 ${isActive ? "neumorphic-inset" : isLocked ? "neumorphic-raised" : "neumorphic-raised hover:scale-[1.02]"} ${isLocked ? "opacity-40 saturate-0 cursor-not-allowed" : ""}`}
                        aria-disabled={isLocked}
                        style={isActive ? { border: "1.5px solid rgba(59,130,246,0.3)", boxShadow: "inset 5px 5px 14px #bebec8, inset -5px -5px 14px #ffffff, 0 0 16px rgba(37,99,235,0.12)" } : undefined}
                      >
                        <div className={`w-10 h-10 flex items-center justify-center rounded-xl flex-shrink-0 transition-colors duration-300 ${isActive ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-400"}`}>
                          <span className="material-symbols-outlined text-xl">{opt.icon}</span>
                        </div>
                        <div>
                          <p className={`text-sm font-medium transition-colors duration-300 flex items-center justify-center gap-1.5 ${isActive ? "text-slate-800" : "text-slate-600"}`}>
                            <span>{opt.label}</span>
                            <InfoTooltip text={opt.info} />
                          </p>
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
                        <p className={`text-xs font-semibold mb-0.5 transition-colors duration-300 flex items-center gap-1.5 ${isActive ? "text-slate-800" : "text-slate-600"}`}>
                          <span>{opt.label}</span>
                          <InfoTooltip text={opt.info} />
                        </p>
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
                        <p className={`text-xs font-semibold mb-0.5 transition-colors duration-300 flex items-center gap-1.5 ${isActive ? "text-slate-800" : "text-slate-600"}`}>
                          <span>{opt.label}</span>
                          <InfoTooltip text={opt.info} />
                        </p>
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
                    <div><p className="font-medium text-slate-800 mb-0.5 text-sm">Расчёт отправлен!</p><p className="text-xs text-slate-500">Подготовим КП и свяжемся в ближайшее время</p></div>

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

                    {emailSent ? (
                      <div className="w-full neumorphic-inset rounded-xl p-3 flex items-start gap-2">
                        <span className="material-symbols-outlined text-base text-emerald-500 mt-0.5">mark_email_read</span>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          Подтверждение отправлено на <span className="font-medium text-slate-700">{submitEmail}</span>. Свяжемся в ближайшее время.
                        </p>
                      </div>
                    ) : (
                      <button
                        onClick={handlePreferEmail}
                        disabled={emailSending}
                        className="w-full py-2.5 text-xs font-medium rounded-xl neumorphic-raised hover:scale-[1.02] transition-transform disabled:opacity-60 disabled:hover:scale-100 flex items-center justify-center gap-2"
                        style={{ color: "var(--text-primary)" }}>
                        <span className="material-symbols-outlined text-base">mail</span>
                        {emailSending ? "Отправка..." : "Оформить по Email"}
                      </button>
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
