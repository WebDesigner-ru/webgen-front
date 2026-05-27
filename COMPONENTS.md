# Component Catalog — WebGen Front

Библиотека UI-компонентов в стилях **glassmorphism** и **neomorphism**. React/Next.js (TSX) + Tailwind CSS.

## Quick Reference

| # | Component | Category | Style | Variants | LOC | Dependencies |
|---|-----------|----------|-------|----------|-----|-------------|
| 1 | HeroFlower | heroes | Dark + Canvas particles | Hyperspace tunnel | 314 | Canvas 2D |
| 2 | HeroSection | heroes | Glass + Video bg | Slide-up cascade | 71 | motion/react |
| 3 | HeroAnimated | heroes | Motion primitives | 5 sub-components | 50 | motion/react |
| 4 | DarkCTA | sections | Glass on dark | Banner | 58 | next/link |
| 5 | FAQAccordion | sections | Neumorphic cards | Light/Dark | 93 | — |
| 6 | ProcessCards | sections | Dark stacked deck | 6 steps | 191 | — |
| 7 | StepsAccordion | sections | Glass accordion | 5 steps | 199 | — |
| 8 | CalculatorSection | forms | Neumorphic controls | Multi-section | 1120 | createPortal |
| 9 | ContactSection | forms | Neumorphic form | Custom select | 252 | — |
| 10 | AgencyNavbar | navigation | Glass dark/light | Sliding indicator | 231 | Lenis |
| 11 | BusinessCarousel | carousels | Glass + glow | Auto-play | 118 | embla-carousel |
| 12 | PortfolioSection | carousels | Bento grid + modal | Hover video | 234 | createPortal |
| 13 | AgencyFooter | layout | Neumorphic card | 4-col grid | 145 | BrandIcons |
| 14 | RevealSection | animations | — | Scroll reveal | 46 | IntersectionObserver |
| 15 | LenisProvider | animations | — | Smooth scroll | 103 | lenis |
| 16 | GlassCard | utilities | Glass wrapper | — | 13 | — |
| 17 | BrandIcons | utilities | SVG icons | Telegram, WA, Mail | 53 | — |

---

## Heroes

### HeroFlower
**File:** `components/heroes/HeroFlower.tsx` + `HeroFlower.module.css`
**Style:** Dark background (#0f2847) + canvas-rendered hyperspace star tunnel
**Animation:** Scroll-driven — title zooms toward user, then words appear one by one
**Best for:** Agency/studio landing page with wow-factor hero

**Features:**
- 800 3D star particles with depth-based brightness
- Title phase (0→32% scroll): brand text scales + fades
- Words phase (34→99%): words appear/hold/fly-away sequentially
- Scroll hint animation (mouse wheel)
- Respects `prefers-reduced-motion`

**Customization points:**
- `WORDS` array (line 6) — change the cycling words
- Title text (line 271) — change the brand name
- Background colors in CSS module `.sticky` — change dark gradient
- Star count in `createStars(800)` — more/fewer particles

**CSS required:** `HeroFlower.module.css` + `gradientBorderFlow` keyframe from design-system

---

### HeroSection
**File:** `components/heroes/HeroSection.tsx`
**Style:** Video background + gradient overlay + glass panel
**Animation:** Framer Motion slide-up cascade (delays 0.5s, 0.7s, 0.9s)
**Best for:** Video-first hero with clear CTA

**Customization:**
- Video source (background)
- Title/subtitle text
- CTA buttons and links

**Dependencies:** `motion/react`, `HeroAnimated`

---

### HeroAnimated (Primitives)
**File:** `components/heroes/HeroAnimated.tsx`
**Exports:** `HeroPanel`, `HeroBadge`, `HeroTitle`, `HeroDescription`, `HeroActions`
**Animation:** Staggered slide-up + fade-in, scale-in for panels
**Usage:** Compose your own hero by combining these sub-components

---

## Sections

### DarkCTA
**File:** `components/sections/DarkCTA.tsx`
**Props:** `subtitle`, `title`, `description`, `primaryText`, `primaryHref`, `secondaryText?`, `secondaryHref?`
**Style:** Glass background with gradient text
**Best for:** Call-to-action blocks on any page

---

### FAQAccordion
**File:** `components/sections/FAQAccordion.tsx`
**Style:** Neumorphic cards (light/dark variant via prop)
**Animation:** Smooth height expand/collapse, icon rotation
**Best for:** FAQ sections, terms, knowledge bases

**Customization:**
- `FAQS` array — questions and answers
- `variant` prop — `"light"` or `"dark"`

---

### ProcessCards
**File:** `components/sections/ProcessCards.tsx`
**Style:** Dark stacked card deck with neumorphic borders
**Animation:** Active card scales up, others scale down + fade
**Best for:** Process/workflow visualization (steps 01→06)

**Customization:**
- `STEPS` array — icon, duration, title, description, tags per step

---

### StepsAccordion
**File:** `components/sections/StepsAccordion.tsx`
**Style:** Light glass accordion with ambient art images
**Animation:** Glass circular buttons with expand panel
**Best for:** Process overview, simpler than ProcessCards

**Customization:**
- `STEPS` array — num, label, icon (Material Symbols), description

---

## Forms

### CalculatorSection
**File:** `components/forms/CalculatorSection.tsx`
**Style:** Full neumorphic control suite (sliders, toggles, cards, sidebar)
**Complexity:** ~1120 lines — multi-section pricing calculator
**Best for:** Service pricing, project estimation

**Sections:**
1. Site type selector (4 types with pricing)
2. Pages slider (logarithmic 1-100)
3. Design level (template/semi/custom — multipliers)
4. Complexity toggles (minimal/animated/interactive/premium)
5. Content multi-select (copywriting, photo, video, translation)
6. Integrations (CRM, analytics, payment, chat, email)
7. SEO options
8. Support plan (none/basic/full with monthly cost)
9. Hosting plan (self/basic/premium)
10. Sticky sidebar with breakdown + submit form

**Features:**
- Conflict detection (auto-corrections for incompatible choices)
- Toast notifications for auto-corrections
- Dynamic pricing with cascading multipliers
- PDF download + Telegram bot integration
- Email/phone validation, GDPR consent

**Requires:** API client functions (`submitCalculatorEstimate`, `getPdfUrl`, `preferCalculatorEmail`)

---

### ContactSection
**File:** `components/forms/ContactSection.tsx`
**Style:** Neumorphic form with custom dropdown select
**Best for:** Contact/inquiry forms

**Fields:** name, email, phone, company, project type (select), budget (select), message
**Features:** Validation, GDPR consent checkbox, success state with checkmark
**Requires:** API client function (`submitContactForm`)

---

## Navigation

### AgencyNavbar
**File:** `components/navigation/Navbar.tsx`
**Style:** Fixed glass navbar (auto dark/light mode)
**Best for:** Single-page scrolling sites

**Features:**
- Active section tracking by scroll position
- Sliding glass lens indicator
- Dark/light zone detection via `.dark-to-arc` / `.arc-to-dark` markers
- Smooth scroll via Lenis
- Mobile hamburger menu with backdrop blur
- Animated gradient CTA button

**Customization:**
- `NAV_LINKS` array — href (#section-id) + label
- Logo text (line 146)
- CTA button text/href

---

## Carousels

### BusinessCarousel
**File:** `components/carousels/BusinessCarousel.tsx`
**Style:** Glass cards with radial glow behind slides
**Dependencies:** `embla-carousel-react`, `next/image`

**Features:**
- Center alignment + looping
- Auto-play (5s, resets on interaction)
- Dot indicators (pill-shaped)
- Keyboard navigation (arrow keys)
- Lazy-loaded images

---

### PortfolioSection
**File:** `components/carousels/PortfolioSection.tsx`
**Style:** Bento grid gallery with hover effects + fullscreen modal

**Features:**
- Mixed-size grid layout (masonry-style)
- Video playback on hover
- Portal-based modal (replaces main content)
- Lenis destroy/restore on modal open/close
- ESC key to close

**Customization:**
- `ITEMS` array — title, label, image, video, description, tags

---

## Layout

### AgencyFooter
**File:** `components/layout/Footer.tsx`
**Style:** Neumorphic raised card, 4-column grid

**Sections:** Brand + social, Services, Company, Contacts
**Dependencies:** `BrandIcons`

---

## Animations

### RevealSection
**File:** `components/animations/RevealSection.tsx`
**Purpose:** Scroll-triggered reveal wrapper
**Props:** `children`, `className`, `delay` (0-4 for stagger)

Adds `.revealed` class on viewport intersection (threshold 0.15, rootMargin -50px).
Requires CSS classes `.reveal`, `.revealed`, `.reveal-delay-N` from design-system.

---

### LenisProvider
**File:** `components/animations/LenisProvider.tsx`
**Purpose:** Smooth scroll initialization
**Dependencies:** `lenis` package

**Features:**
- Lazy-loads Lenis
- Custom easing
- Scroll position syncing on route change
- Respects `prefers-reduced-motion`
- Exposes to `window.__lenis` for Navbar integration
- Re-init listener for modal close

---

## Utilities

### GlassCard
**File:** `components/utilities/GlassCard.tsx`
**Purpose:** Wrapper applying `liquid-glass-card` CSS class

### BrandIcons
**File:** `components/utilities/BrandIcons.tsx`
**Exports:** `TelegramIcon`, `WhatsAppIcon`, `MailIcon`, `BRAND_COLORS`

---

## Design System (`styles/design-system.css`)

### Tokens
| Token | Value | Usage |
|-------|-------|-------|
| `--clay` | `#E0E5EC` | Light background |
| `--text-primary` | `#2D3142` | Body text |
| `--text-secondary` | `#6B7280` | Muted text |
| `--accent-blue` | `#2563EB` | Primary accent |
| `--accent-indigo` | `#3B82F6` | Secondary accent |
| `--accent-aqua` | `#06B6D4` | Tertiary accent |

### Surfaces
| Class | Description |
|-------|-------------|
| `card-neu-light` | Neumorphic raised card (light bg) |
| `card-neu-dark` | Subtle raised surface (dark bg) |
| `glass-card-light` | Frosted glass 35% (light) |
| `glass-card-dark` | Frosted glass 6% (dark) |
| `liquid-glass` | Premium neomorph + glass + blur |
| `liquid-glass-card` | Simplified liquid glass card |
| `neumorphic-raised` | Glass-neumorphic hybrid |
| `neumorphic-inset` | Depressed surface |
| `neumorphic-inset-soft` | Soft inset (form inputs) |
| `glass-nav-light/dark` | Navbar glass |

### Buttons
| Class | Description |
|-------|-------------|
| `btn-primary` | Blue gradient, neumorphic shadow |
| `btn-primary-dark` | Blue gradient on dark bg |
| `btn-nav-cta` | Animated gradient bg (4s cycle) |
| `btn-gradient-border` | Animated gradient border (light) |
| `btn-gradient-border-dark` | Animated gradient border (dark) |
| `btn-secondary` | Gray neumorphic |
| `btn-ghost` | White glass on dark |
| `btn-accent` | Uppercase accent |
| `btn-webild` | Blue gradient (flat) |

### Key Animations
| Keyframe | Duration | Usage |
|----------|----------|-------|
| `gradientBorderFlow` | 4s | Gradient shift on borders/buttons |
| `ctaGlowShift` | 8s | CTA background pulsing |
| `heroGradientShift` | 12s | Hero mesh gradient morph |
| `colorWave` | 3s/letter | Staggered text color |
| `timelineFlow` | 4s | Timeline line gradient |
| `spinBorder` | 3s | Rainbow spinning border |
| `beam-rotate` | 7s | Border beam light sweep |

### Zone Transitions
| Class | Description |
|-------|-------------|
| `dark-to-arc` | Dark → aqua → clay gradient (260px) |
| `arc-to-dark` | Clay → aqua → dark gradient (260px) |
| `bg-portal-dark` | Dark bg + blurred color orbs |
| `bg-portal-dark-top` | Same, top-aligned |

---

## Decision Tree: Choosing Components

### Need a hero?
- **Wow-factor, scroll-driven animation** → `HeroFlower`
- **Video background + glass overlay** → `HeroSection`
- **Custom composition** → Use `HeroAnimated` primitives

### Need content sections?
- **FAQ** → `FAQAccordion`
- **Process steps (visual, stacked)** → `ProcessCards`
- **Process steps (simple accordion)** → `StepsAccordion`
- **Call to action** → `DarkCTA`

### Need forms?
- **Pricing calculator** → `CalculatorSection`
- **Contact/inquiry** → `ContactSection`

### Need a gallery?
- **Bento grid + modal** → `PortfolioSection`
- **Image carousel** → `BusinessCarousel`

### Need navigation?
- **Single-page with sections** → `AgencyNavbar`
- **Multi-page site** → Use webgen_v5 built-in Navbar

### Need smooth scroll?
- Add `LenisProvider` to your layout

### Need scroll animations?
- Wrap sections in `RevealSection`

---

## Integration Guide

### Minimal setup
```bash
# 1. Copy styles
cp styles/design-system.css your-project/src/app/globals.css

# 2. Copy needed component folder
cp -r components/heroes/HeroFlower.tsx your-project/src/components/
cp -r components/heroes/HeroFlower.module.css your-project/src/components/

# 3. Add Google Fonts to layout
# Manrope (headlines), Nunito Sans (logo/nav)
# Material Symbols Outlined (icons)

# 4. Ensure Tailwind is configured
```

### Required dependencies by component
| Package | Components |
|---------|-----------|
| `tailwindcss` | ALL |
| `motion` (framer-motion) | HeroAnimated, HeroSection |
| `embla-carousel-react` | BusinessCarousel |
| `lenis` | LenisProvider, AgencyNavbar, PortfolioSection |
| `next/image` | BusinessCarousel |
| `next/link` | DarkCTA, Footer |
| `next/navigation` | AgencyNavbar, LenisProvider |

### Google Fonts
```html
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Nunito+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0" rel="stylesheet">
```
