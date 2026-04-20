# WebGen Front — UI Component Library

Библиотека переиспользуемых фронтенд-компонентов в стилях **glassmorphism** и **neomorphism**. Готовые к интеграции React/Next.js (TSX) компоненты + CSS дизайн-система.

## Структура

```
webgen-front/
├── styles/
│   └── globals.css              # Полная CSS дизайн-система (tokens, surfaces, buttons, animations)
├── glassmorphism/               # Компоненты со стилем frosted glass
│   ├── hero/                    # Полноэкранный hero с видео-фоном и glass-панелью
│   ├── navbar/                  # Адаптивный навбар с glass-эффектом и sliding indicator
│   ├── carousel/                # Карусель с glow-эффектами и таб-навигацией
│   ├── card/                    # Универсальная glass-карточка (wrapper)
│   └── process-cards/           # Stacked deck UI — пошаговый процесс
├── neomorphism/                 # Компоненты со стилем neumorphic clay
│   ├── calculator/              # Мульти-шаговый калькулятор с динамическим ценообразованием
│   ├── contact-form/            # Контактная форма с кастомным select и валидацией
│   ├── faq-accordion/           # FAQ аккордеон с CSS-анимацией
│   └── portfolio-gallery/       # Bento-grid галерея с видео-hover и модальным окном
└── shared/                      # Утилитарные компоненты (стиль-агностик)
    ├── reveal-animation/        # Scroll reveal через IntersectionObserver
    └── hero-animated/           # Motion-анимации для hero (slide-up каскад)
```

---

## Glassmorphism

### `hero/HeroSection.tsx`
Полноэкранный hero-блок с фоновым видео, градиентным оверлеем и стеклянной центральной панелью.
- **Стиль**: `backdrop-filter: blur(28px) saturate(160%)`, полупрозрачные borders
- **Содержит**: badge, заголовок с анимированным градиентом, описание, CTA-кнопки
- **Зависимости**: `HeroAnimated` (shared), CSS классы `btn-primary-dark`, `btn-gradient-border-dark`

### `navbar/Navbar.tsx`
Фиксированный навбар с адаптивной стилизацией (dark/light зоны), smooth scroll навигацией, трекингом активной секции и анимированным стеклянным индикатором.
- **Стиль**: `glass-nav-dark` / `glass-nav-light` — переключается по scroll-позиции
- **Фичи**: sliding glass lens indicator, animated gradient active text, mobile menu
- **Зависимости**: `next/navigation`, Lenis (через `window.__lenis`)

### `carousel/BusinessCarousel.tsx`
Горизонтальная карусель с таб-навигацией, autoplay и radial glow за слайдами.
- **Стиль**: Тёмный фон + glass tabs + neon glow (`radial-gradient` с `blur(30px)`)
- **Фичи**: Swipe/drag, keyboard arrows, dot indicators, autoplay с reset при взаимодействии
- **Зависимости**: `embla-carousel-react`, `next/image`

### `card/GlassCard.tsx`
Простой wrapper-компонент, применяющий `liquid-glass-card` стиль.
- **Стиль**: `backdrop-filter: blur(24px) saturate(200%)`, gradient overlay `::before`
- **Зависимости**: Только CSS класс из `styles/globals.css`

### `process-cards/ProcessCards.tsx`
Stacked deck UI — 6 карточек процесса с навигацией и анимированным переключением.
- **Стиль**: Dark cards с glass accents, animated transforms (stack/spread)
- **Фичи**: Click navigation, step indicators with active expand, prev/next buttons
- **Зависимости**: Нет внешних (только React)

---

## Neomorphism

### `calculator/CalculatorSection.tsx`
Многошаговый калькулятор стоимости сайта с динамическим ценообразованием.
- **Стиль**: `card-neu-light`, `neumorphic-inset`/`neumorphic-raised` для selected/unselected состояний, custom glass slider thumb
- **Фичи**: Конфликт-система (auto-correction при несовместимых опциях), toast-уведомления, PDF генерация, Telegram bot интеграция
- **Зависимости**: `RevealSection` (shared), API-клиент (agency-api)

### `contact-form/ContactSection.tsx`
Контактная форма с кастомным dropdown select, валидацией полей и карточками контактов.
- **Стиль**: `card-neu-light` контейнер, `neumorphic-inset-soft` для полей ввода, neumorphic error state (red shadows)
- **Фичи**: Custom select overlay, inline validation, success state, contact cards с hover
- **Зависимости**: `RevealSection` (shared), API-клиент

### `faq-accordion/FAQAccordion.tsx`
Переиспользуемый FAQ-аккордеон с CSS-анимацией высоты и поддержкой тёмной/светлой темы.
- **Стиль**: `card-neu-light` или `card-neu-dark` (prop `variant`), icon rotate animation
- **Фичи**: Accessibility (keyboard, aria-expanded), smooth height transition
- **Зависимости**: Нет внешних (только React)

### `portfolio-gallery/PortfolioSection.tsx`
Bento-grid галерея проектов с hover-видео превью и полноэкранным модальным окном.
- **Стиль**: `card-neu-light` карточки, gradient overlays на hover, white modal с shadow
- **Фичи**: Video on hover, React Portal modal, Lenis destroy/reinit для scroll lock, keyboard (Escape)
- **Зависимости**: `RevealSection` (shared), `createPortal`

---

## Shared (Style-agnostic)

### `reveal-animation/RevealSection.tsx`
Wrapper, добавляющий scroll-reveal анимацию через IntersectionObserver.
- **Логика**: При пересечении viewport добавляет класс `.revealed` (opacity 0→1, translateY 24px→0)
- **Props**: `delay` (0-4) — каскадные задержки
- **Зависимости**: Только CSS классы `.reveal`, `.revealed`, `.reveal-delay-N`

### `hero-animated/HeroAnimated.tsx`
Набор motion-компонентов для hero: `HeroPanel`, `HeroBadge`, `HeroTitle`, `HeroDescription`, `HeroActions`.
- **Логика**: Каскадные slide-up анимации с delays 0.3s → 0.9s
- **Зависимости**: `motion/react` (framer-motion)

---

## CSS Дизайн-система (`styles/globals.css`)

~1275 строк — полная система tokens, surfaces, buttons, animations.

### Tokens
| Token | Value | Usage |
|-------|-------|-------|
| `--clay` | `#E0E5EC` | Основной фон (light) |
| `--accent-indigo` | `#3B82F6` | Акцентный цвет |
| `--accent-blue` | `#2563EB` | Primary accent |
| `--accent-aqua` | `#06B6D4` | Secondary accent |
| `--neu-shadow-lg` | neumorphic shadows | Поднятые поверхности |

### Surfaces
| Class | Style | Theme |
|-------|-------|-------|
| `card-neu-light` | Neumorphic raised card | Light (clay bg) |
| `card-neu-dark` | Subtle raised surface | Dark (#0f2847 bg) |
| `glass-card-light` | Frosted glass 35% | Light overlay |
| `glass-card-dark` | Frosted glass 6% | Dark overlay |
| `liquid-glass` | Full neomorph + glass + blur | Premium |
| `liquid-glass-card` | Simplified liquid glass | Card |
| `neumorphic-raised` | Glass-neumorphic hybrid | Buttons/elements |
| `neumorphic-inset` | Depressed surface | Selected/input |
| `glass-nav-light/dark` | Navbar glass | Navigation |

### Buttons
| Class | Description |
|-------|-------------|
| `btn-primary` | Blue gradient, neumorphic shadow |
| `btn-primary-dark` | Blue gradient on dark bg |
| `btn-nav-cta` | Animated gradient background (4s cycle) |
| `btn-gradient-border` | Animated gradient border (light) |
| `btn-gradient-border-dark` | Animated gradient border (dark) |
| `btn-secondary` | Gray, neumorphic |
| `btn-ghost` | White glass on dark |
| `btn-accent` | Uppercase accent |
| `btn-webild` | Blue gradient (flat style) |

### Animations
| Keyframe | Duration | Usage |
|----------|----------|-------|
| `gradientBorderFlow` | 4s linear | Border/button gradient shift |
| `ctaGlowShift` | 8s ease | CTA background pulsing |
| `heroGradientShift` | 12s ease | Hero mesh gradient |
| `colorWave` | 3s per-letter | Staggered text color |
| `timelineFlow` | 4s linear | Timeline line gradient |
| `spinBorder` | 3s linear | Rainbow spinning border |

### Zone Transitions
| Class | Description |
|-------|-------------|
| `dark-to-arc` | Dark (#0f2847) → aqua → clay gradient arc |
| `arc-to-dark` | Clay → aqua → dark gradient arc |
| `bg-portal-dark` | Dark bg + blurred color orbs |

---

## Использование

1. Скопируйте `styles/globals.css` в свой проект (или отдельные классы)
2. Скопируйте нужный компонент
3. Подключите Google Fonts: `Manrope`, `Nunito Sans`
4. Подключите Material Symbols Outlined (icons)
5. Убедитесь что Tailwind CSS подключен (компоненты используют Tailwind-классы)

### Минимальные зависимости
```
react, react-dom
tailwindcss
```

### Опциональные зависимости (по компоненту)
| Package | Компоненты |
|---------|-----------|
| `motion` (framer-motion) | HeroAnimated |
| `embla-carousel-react` | BusinessCarousel |
| `lenis` | LenisProvider, Navbar, Portfolio |
| `next/image`, `next/navigation` | Carousel, Navbar |

---

## Лицензия

Internal use — WebDesigner team.
