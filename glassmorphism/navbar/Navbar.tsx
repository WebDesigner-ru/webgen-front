"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "#hero", label: "Главная" },
  { href: "#services", label: "Возможности" },
  { href: "#work", label: "Портфолио" },
  { href: "#calculator", label: "Калькулятор" },
  { href: "#process", label: "Процесс" },
  { href: "#about", label: "О нас" },
  { href: "#contact", label: "Контакты" },
];

const SECTION_IDS = NAV_LINKS.map((l) => l.href.slice(1));

export function AgencyNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const pathname = usePathname();
  const navRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, opacity: 0 });
  const [isDarkBg, setIsDarkBg] = useState(true);
  const clickLockRef = useRef(false);

  const isHomepage = pathname === "/";

  // Track active section by scroll position
  useEffect(() => {
    if (!isHomepage) return;

    let ticking = false;
    const update = () => {
      // Don't override during click animation
      if (clickLockRef.current) { ticking = false; return; }
      const offset = 80;
      let active = SECTION_IDS[0];
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= offset) {
          active = id;
        }
      }
      setActiveSection(active);
      ticking = false;
    };
    const onScroll = () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } };

    window.addEventListener("scroll", onScroll, { passive: true });
    const t = setTimeout(update, 200);
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(t);
    };
  }, [isHomepage, pathname]);

  // Track dark/light zone for navbar styling
  // With alternating zones, check all transition markers to determine current zone
  useEffect(() => {
    if (!isHomepage) {
      setIsDarkBg(false);
      return;
    }

    let ticking2 = false;
    const check = () => {
      const darkToArcs = document.querySelectorAll(".dark-to-arc");
      const arcToDarks = document.querySelectorAll(".arc-to-dark");
      const markers: { top: number; type: "toLight" | "toDark" }[] = [];
      darkToArcs.forEach((el) => markers.push({ top: el.getBoundingClientRect().top, type: "toLight" }));
      arcToDarks.forEach((el) => markers.push({ top: el.getBoundingClientRect().top, type: "toDark" }));
      markers.sort((a, b) => a.top - b.top);
      let dark = true;
      for (const m of markers) {
        if (m.top < 72) {
          dark = m.type === "toDark";
        } else {
          break;
        }
      }
      setIsDarkBg(dark);
      ticking2 = false;
    };
    const onScroll2 = () => { if (!ticking2) { requestAnimationFrame(check); ticking2 = true; } };

    window.addEventListener("scroll", onScroll2, { passive: true });
    const t = setTimeout(check, 100);
    return () => {
      window.removeEventListener("scroll", onScroll2);
      clearTimeout(t);
    };
  }, [isHomepage, pathname]);

  // Smooth scroll to section
  const scrollToSection = useCallback((e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const id = href.slice(1);
    const el = document.getElementById(id);
    if (!el) return;

    // Immediately set active section and lock scroll observer
    setActiveSection(id);
    clickLockRef.current = true;
    // Unlock after animation completes
    setTimeout(() => { clickLockRef.current = false; }, 1500);

    const offset = 72; // navbar height
    const top = el.getBoundingClientRect().top + window.scrollY - offset;

    const lenis = (window as unknown as Record<string, unknown>).__lenis as { scrollTo: (target: number, opts?: { duration?: number }) => void } | undefined;
    if (lenis) {
      lenis.scrollTo(top, { duration: 1.2 });
    } else {
      window.scrollTo({ top, behavior: "smooth" });
    }

    setMobileOpen(false);
  }, []);

  // Update sliding indicator
  const updateIndicator = useCallback(() => {
    if (!navRef.current) return;
    const el = navRef.current.querySelector<HTMLAnchorElement>(".nav-link-active");
    if (el) {
      const navRect = navRef.current.getBoundingClientRect();
      const linkRect = el.getBoundingClientRect();
      setIndicator({ left: linkRect.left - navRect.left, width: linkRect.width, opacity: 1 });
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(updateIndicator, 50);
    return () => clearTimeout(t);
  }, [activeSection, updateIndicator]);

  useEffect(() => {
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [updateIndicator]);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 ${isDarkBg ? "glass-nav-dark" : "glass-nav-light"}`}>
      <div className="max-container flex items-center justify-between h-[72px]">
        <a href="#hero" onClick={(e) => scrollToSection(e, "#hero")} className="logo-font text-xl font-medium gradient-text-animated">
          WebDesigner
        </a>

        <div ref={navRef} className="hidden md:flex items-center gap-1 relative">
          {/* Sliding glass lens */}
          <div
            className="absolute top-0 rounded-xl pointer-events-none overflow-hidden"
            style={{
              left: indicator.left,
              width: indicator.width,
              height: "100%",
              opacity: indicator.opacity,
              backdropFilter: "blur(1px) brightness(1.15) contrast(1.05) saturate(200%)",
              WebkitBackdropFilter: "blur(1px) brightness(1.15) contrast(1.05) saturate(200%)",
              border: "1px solid rgba(255,255,255,0.2)",
              boxShadow: "inset 0 0 12px rgba(255,255,255,0.08), 0 0 1px rgba(255,255,255,0.15)",
              transition: "left 0.4s cubic-bezier(0.4,0,0.2,1), width 0.4s cubic-bezier(0.4,0,0.2,1), opacity 0.3s ease",
            }}
          >
            <div className="absolute inset-0 rounded-xl" style={{
              background: "linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 40%, rgba(255,255,255,0.04) 60%, transparent 100%)",
            }} />
          </div>

          {NAV_LINKS.map((link) => {
            const isActive = isHomepage && activeSection === link.href.slice(1);
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => scrollToSection(e, link.href)}
                className={`nav-link relative z-10 ${isActive ? "nav-link-active" : ""}`}
                style={!isActive ? { color: isDarkBg ? "rgba(255,255,255,0.8)" : undefined } : undefined}
              >
                {link.label}
              </a>
            );
          })}
        </div>

        <a href="#calculator" onClick={(e) => scrollToSection(e, "#calculator")} className="btn-nav-cta hidden md:inline-flex items-center gap-2">
          Рассчитать стоимость
        </a>

        <button
          className="md:hidden flex flex-col gap-1.5 p-2 rounded-xl"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Menu"
          aria-expanded={mobileOpen}
          style={{ border: "1px solid rgba(255,255,255,0.12)" }}
        >
          <span className={`block w-5 h-0.5 ${isDarkBg ? "bg-white" : "bg-[var(--text-primary)]"}`} />
          <span className={`block w-5 h-0.5 ${isDarkBg ? "bg-white" : "bg-[var(--text-primary)]"}`} />
          <span className={`block w-5 h-0.5 ${isDarkBg ? "bg-white" : "bg-[var(--text-primary)]"}`} />
        </button>
      </div>

      {mobileOpen && (
        <div
          className="md:hidden border-t border-white/10 px-6 py-4 flex flex-col gap-1"
          style={{ backdropFilter: "blur(40px) saturate(180%)", WebkitBackdropFilter: "blur(40px) saturate(180%)" }}
        >
          {NAV_LINKS.map((link) => {
            const isActive = isHomepage && activeSection === link.href.slice(1);
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => scrollToSection(e, link.href)}
                className={`nav-link block py-3${isActive ? " nav-link-active" : ""}`}
                style={!isActive ? { color: isDarkBg ? "rgba(255,255,255,0.8)" : undefined } : undefined}
              >
                {link.label}
              </a>
            );
          })}
          <a href="#calculator" onClick={(e) => scrollToSection(e, "#calculator")} className="btn-nav-cta text-center mt-2">
            Рассчитать стоимость
          </a>
        </div>
      )}
    </nav>
  );
}
