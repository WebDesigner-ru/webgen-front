"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function ScrollToTop() {
  const pathname = usePathname();
  const prevPathname = useRef(pathname);

  // Disable browser scroll restoration globally
  useEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
  }, []);

  useEffect(() => {
    if (prevPathname.current === pathname) return;
    prevPathname.current = pathname;

    const scrollUp = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    // Immediate
    scrollUp();

    // After paint
    requestAnimationFrame(scrollUp);

    // After Lenis init
    const t1 = setTimeout(scrollUp, 0);
    const t2 = setTimeout(scrollUp, 50);
    const t3 = setTimeout(scrollUp, 100);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [pathname]);

  return null;
}
