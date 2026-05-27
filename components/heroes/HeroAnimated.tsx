"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

const transition = { ease: [0.25, 0.1, 0.25, 1] as const, duration: 0.7 };

function SlideUp({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ ...transition, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HeroPanel({ children, className, style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <motion.div
      initial={{ y: 60, opacity: 0, scale: 0.97 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      transition={{ ...transition, duration: 0.9 }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
}

export function HeroBadge({ children, className, style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return <SlideUp delay={0.3} className={className}><span style={style}>{children}</span></SlideUp>;
}

export function HeroTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <SlideUp delay={0.5} className={className}>{children}</SlideUp>;
}

export function HeroDescription({ children, className }: { children: ReactNode; className?: string }) {
  return <SlideUp delay={0.7} className={className}>{children}</SlideUp>;
}

export function HeroActions({ children, className }: { children: ReactNode; className?: string }) {
  return <SlideUp delay={0.9} className={className}>{children}</SlideUp>;
}
