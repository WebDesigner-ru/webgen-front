# WebGen Front — UI Component Library

Библиотека переиспользуемых фронтенд-компонентов в стилях **glassmorphism** и **neomorphism**. Готовые к интеграции React/Next.js (TSX) компоненты + CSS дизайн-система.

## Структура

```
webgen-front/
├── components/
│   ├── heroes/          # HeroFlower (hyperspace), HeroSection (видео), HeroAnimated (primitives)
│   ├── sections/        # DarkCTA, FAQAccordion, ProcessCards, StepsAccordion
│   ├── forms/           # CalculatorSection (калькулятор), ContactSection (форма)
│   ├── navigation/      # AgencyNavbar (glass + tracking + Lenis)
│   ├── carousels/       # BusinessCarousel (Embla), PortfolioSection (bento + modal)
│   ├── layout/          # AgencyFooter (4-column neumorphic)
│   ├── animations/      # RevealSection, LenisProvider, ScrollToTop
│   ├── utilities/       # GlassCard, BrandIcons, SectionDivider
│   └── index.ts         # Barrel exports
├── styles/
│   └── design-system.css  # Полная CSS дизайн-система (~1315 строк)
├── COMPONENTS.md          # Подробный каталог каждого компонента
├── CLAUDE.md              # Инструкции для AI-агентов
└── README.md              # Этот файл
```

## Компоненты (17 штук)

| Компонент | Категория | Стиль | LOC |
|-----------|-----------|-------|-----|
| **HeroFlower** | heroes | Canvas star tunnel + scroll zoom | 314 |
| **HeroSection** | heroes | Video bg + glass panel | 71 |
| **HeroAnimated** | heroes | Motion primitives (5 sub) | 50 |
| **DarkCTA** | sections | Glass + gradient text | 58 |
| **FAQAccordion** | sections | Neumorphic accordion | 93 |
| **ProcessCards** | sections | Stacked card deck | 191 |
| **StepsAccordion** | sections | Glass accordion | 199 |
| **CalculatorSection** | forms | Multi-section pricing | 1120 |
| **ContactSection** | forms | Neumorphic form | 252 |
| **AgencyNavbar** | navigation | Glass + section tracking | 231 |
| **BusinessCarousel** | carousels | Embla + glow | 118 |
| **PortfolioSection** | carousels | Bento grid + modal | 234 |
| **AgencyFooter** | layout | 4-col neumorphic card | 145 |
| **RevealSection** | animations | Scroll reveal wrapper | 46 |
| **LenisProvider** | animations | Smooth scroll | 103 |
| **GlassCard** | utilities | Glass wrapper | 13 |
| **BrandIcons** | utilities | TG/WA/Mail SVG icons | 53 |

## CSS Дизайн-система

~1315 строк в `styles/design-system.css`:

- **Tokens**: `--clay`, `--accent-blue`, `--accent-aqua`, `--neu-shadow-lg`, etc.
- **Surfaces**: `card-neu-light`, `glass-card-light`, `liquid-glass`, `neumorphic-raised/inset`
- **Buttons**: `btn-primary`, `btn-nav-cta`, `btn-gradient-border`, `btn-ghost`, etc.
- **Animations**: `gradientBorderFlow`, `ctaGlowShift`, `heroGradientShift`, `colorWave`, `timelineFlow`
- **Transitions**: `dark-to-arc`, `arc-to-dark`, `bg-portal-dark`
- **Utilities**: `reveal`, `section-spacing`, `max-container`, `scrollbar-hide`

## Использование

1. Скопируйте `styles/design-system.css` в проект (или нужные классы)
2. Скопируйте нужный компонент из `components/`
3. Подключите Google Fonts: `Manrope`, `Nunito Sans`
4. Подключите Material Symbols Outlined (иконки)
5. Убедитесь что Tailwind CSS подключен

### Зависимости

| Package | Компоненты |
|---------|-----------|
| `tailwindcss` | ВСЕ |
| `motion` (framer-motion) | HeroAnimated, HeroSection |
| `embla-carousel-react` | BusinessCarousel |
| `lenis` | LenisProvider, Navbar, Portfolio |
| `next/image`, `next/link` | Carousel, DarkCTA, Footer |

## Подробнее

- **COMPONENTS.md** — детальный каталог с props, вариантами, точками кастомизации
- **CLAUDE.md** — инструкции для AI-агентов

## Лицензия

Internal use — WebDesigner team.
