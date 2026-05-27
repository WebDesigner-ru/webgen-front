"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

interface LenisInstance {
  scrollTo: (target: number, options?: { immediate?: boolean; force?: boolean }) => void;
  raf: (time: number) => void;
  destroy: () => void;
  scroll: number;
}

export function LenisProvider() {
  const lenisRef = useRef<LenisInstance | null>(null);
  const pathname = usePathname();
  const isFirstRender = useRef(true);

  // Disable browser scroll restoration
  useEffect(() => {
    history.scrollRestoration = "manual";
  }, []);

  // Init Lenis
  const rafIdRef = useRef<number>(0);

  useEffect(() => {
    async function init() {
      // Respect user preference for reduced motion
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // Clean up existing instance if any
      if (lenisRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        lenisRef.current.destroy();
        lenisRef.current = null;
      }

      const Lenis = (await import("lenis")).default;
      const instance = new Lenis({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        autoResize: true,
      }) as unknown as LenisInstance;

      lenisRef.current = instance;
      // Expose for navbar smooth scroll
      (window as unknown as Record<string, unknown>).__lenis = instance;
      // Sync Lenis with current native scroll position
      const currentScroll = document.documentElement.scrollTop || window.scrollY;
      if (currentScroll > 0) {
        instance.scrollTo(currentScroll, { immediate: true });
      }

      function raf(time: number) {
        instance.raf(time);
        rafIdRef.current = requestAnimationFrame(raf);
      }
      rafIdRef.current = requestAnimationFrame(raf);
    }

    init();

    // Listen for reinit requests (e.g. after portfolio modal closes)
    const handleReinit = () => { init(); };
    window.addEventListener("lenis-reinit", handleReinit);

    return () => {
      cancelAnimationFrame(rafIdRef.current);
      lenisRef.current?.destroy();
      lenisRef.current = null;
      delete (window as unknown as Record<string, unknown>).__lenis;
      window.removeEventListener("lenis-reinit", handleReinit);
    };
  }, []);

  // Scroll to top on route change
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const reset = () => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true, force: true });
      }
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
    };

    // Immediate
    reset();

    // Multiple retries to beat any async scroll restoration
    const timers = [0, 16, 50, 100, 200].map(ms => setTimeout(reset, ms));

    return () => timers.forEach(clearTimeout);
  }, [pathname]);

  return null;
}
