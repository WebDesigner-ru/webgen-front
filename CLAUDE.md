# WebGen Front — UI Component Library

## What This Is

A library of reusable React/Next.js (TSX) UI components built with **glassmorphism** and **neomorphism** visual styles. Components are ready to copy-paste into any project that uses Tailwind CSS.

**Not a package.** Not published to npm. Copy what you need into your project.

## Repository Structure

```
webgen-front/
├── components/
│   ├── heroes/          # Hero sections (HeroFlower, HeroSection, HeroAnimated)
│   ├── sections/        # Content sections (DarkCTA, FAQ, ProcessCards, StepsAccordion)
│   ├── forms/           # Forms (CalculatorSection, ContactSection)
│   ├── navigation/      # Navbar (glass, section tracking, smooth scroll)
│   ├── carousels/       # Carousels (BusinessCarousel, PortfolioSection bento grid)
│   ├── layout/          # Layout (Footer)
│   ├── animations/      # Animation utilities (RevealSection, LenisProvider)
│   ├── utilities/       # Small helpers (GlassCard, BrandIcons, SectionDivider)
│   └── index.ts         # Barrel exports
├── styles/
│   └── design-system.css  # Full CSS design system (~1315 lines)
├── COMPONENTS.md          # Detailed catalog of every component
├── CLAUDE.md              # This file
└── README.md              # Quick overview
```

## How to Use This Library

### For Agents Building Sites

1. **Read `COMPONENTS.md`** — it has a decision tree and detailed specs for every component
2. **Pick components** based on the client's needs (hero style, forms, navigation type)
3. **Copy the component file** + its CSS module (if any) into the target project
4. **Copy relevant CSS classes** from `styles/design-system.css` into the project's globals.css
5. **Update import paths** — components use relative imports within this repo
6. **Replace hardcoded content** — most components have data arrays (ITEMS, STEPS, NAV_LINKS, etc.) at the top of the file that you should customize

### For Agents Working on webgen_v5

These components are **not part of webgen_v5** — they come from the webdesigner agency site. Use them as:
- **Reference** for visual styles and animation patterns
- **Source material** to copy into client projects that need custom sections beyond the standard 18 webgen_v5 section types
- **Inspiration** for new section types to add to webgen_v5

### Content Customization Pattern

Every component with hardcoded content follows the same pattern:

```tsx
// Data array at the top of the file — edit this
const ITEMS = [
  { title: "...", description: "...", icon: "..." },
  // ...
];

// Component below uses ITEMS — no need to change the component logic
export function MyComponent() {
  return ITEMS.map(item => ...);
}
```

To customize: edit the data array, keep the rendering logic.

## Visual Design System

Two main styles, can be mixed:

### Glassmorphism
- Frosted translucent surfaces (`backdrop-filter: blur()`)
- CSS classes: `glass-card-light`, `glass-card-dark`, `liquid-glass`, `liquid-glass-card`
- Best for: overlays, cards on image backgrounds, premium feel

### Neomorphism
- Soft 3D depth via light/dark shadows on clay (#E0E5EC) background
- CSS classes: `card-neu-light`, `card-neu-dark`, `neumorphic-raised`, `neumorphic-inset`
- Best for: form controls, buttons, elevated surfaces on light backgrounds

### Color Palette
- Background: `#E0E5EC` (clay)
- Text: `#2D3142` (primary), `#6B7280` (muted)
- Accent: `#2563EB` (blue), `#3B82F6` (indigo), `#06B6D4` (aqua)
- Dark sections: `#0f2847`

### Fonts
- Headlines: Manrope
- Logo/Nav: Nunito Sans
- Icons: Material Symbols Outlined

## Dependencies

Core: `react`, `react-dom`, `tailwindcss`

Optional (per component):
- `motion` (framer-motion) — HeroAnimated, HeroSection
- `embla-carousel-react` — BusinessCarousel
- `lenis` — LenisProvider, Navbar, PortfolioSection
- `next/image`, `next/link`, `next/navigation` — several components

## Key Rules

1. **Don't publish as a package** — copy what you need
2. **Always include `design-system.css`** classes for the components you use
3. **Replace hardcoded Russian text** with client content when copying
4. **Components use `"use client"`** — they're client-side React components
5. **Material Symbols** font must be loaded for icon components
6. **Tailwind must be configured** — components mix Tailwind classes with custom CSS
