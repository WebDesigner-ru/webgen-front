"use client";

import { useEffect, useRef, useCallback } from "react";
import styles from "./HeroFlower.module.css";

const WORDS = ["Премиально", "Современно", "Быстро", "Выгодно", "Персонально"];

/* ── helpers ── */
function clamp(v: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}
function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/* ── hyperspace star particle ── */
interface Star {
  x: number; y: number; z: number; pz: number;
}

function createStars(count: number): Star[] {
  const stars: Star[] = [];
  for (let i = 0; i < count; i++) {
    const z = Math.random() * 1000;
    stars.push({
      x: (Math.random() - 0.5) * 2000,
      y: (Math.random() - 0.5) * 2000,
      z,
      pz: z,
    });
  }
  return stars;
}

export function HeroFlower() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const wordsRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const starsRef = useRef<Star[]>([]);
  const uRef = useRef(0);
  const reducedRef = useRef(false);

  const uFromScroll = useCallback(() => {
    const el = scrollRef.current!;
    const total = el.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    const progress = clamp(-el.getBoundingClientRect().top / total);
    const HOLD = 0.02;
    const DONE = 0.98;
    return easeInOut(clamp((progress - HOLD) / (DONE - HOLD)));
  }, []);

  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    starsRef.current = createStars(800);

    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    let w = 0, h = 0;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();

    /* ── draw stars ── */
    function drawStars(speed: number) {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2;
      const stars = starsRef.current;

      for (const s of stars) {
        s.pz = s.z;
        s.z -= speed;
        if (s.z <= 1) {
          s.x = (Math.random() - 0.5) * 2000;
          s.y = (Math.random() - 0.5) * 2000;
          s.z = 1000;
          s.pz = 1000;
        }

        const sx = (s.x / s.z) * (w / 4) + cx;
        const sy = (s.y / s.z) * (h / 4) + cy;
        const px = (s.x / s.pz) * (w / 4) + cx;
        const py = (s.y / s.pz) * (h / 4) + cy;

        if (sx < 0 || sx > w || sy < 0 || sy > h) continue;

        const depth = 1 - s.z / 1000;
        const brightness = depth * 0.9 + 0.1;
        const lineWidth = depth * 2.5 + 0.3;

        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.strokeStyle = `rgba(147, 197, 253, ${brightness})`;
        ctx.lineWidth = lineWidth;
        ctx.stroke();

        // bright dot at the head
        if (depth > 0.3) {
          ctx.beginPath();
          ctx.arc(sx, sy, lineWidth * 0.6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(224, 242, 255, ${brightness * 0.8})`;
          ctx.fill();
        }
      }
    }

    /* ── apply scroll state ── */
    function apply(u: number) {
      // Phase 1: 0→0.32 — title stays readable, then gently zooms toward you and fades
      const titleEl = titleRef.current!;
      const titlePhase = clamp(u / 0.32);
      // quadratic scale — slow at the start (readable), accelerates only when flying past
      const titleScale = 1 + titlePhase * titlePhase * 11;
      const titleOp = titlePhase < 0.55 ? 1 : clamp(1 - (titlePhase - 0.55) / 0.45);
      titleEl.style.transform = `translate(-50%, -50%) scale(${titleScale})`;
      titleEl.style.opacity = String(titleOp);

      // Phase 2: 0.34→0.99 — words appear one by one, eased and unhurried
      const wordsEl = wordsRef.current!;
      const wordEls = wordsEl.children as HTMLCollectionOf<HTMLElement>;
      const wordsStart = 0.34;
      const wordsEnd = 0.99;
      const wordsU = clamp((u - wordsStart) / (wordsEnd - wordsStart));
      const n = WORDS.length;
      // within each word's slot: gentle fade-in, long readable hold, soft fly-away
      const APPEAR = 0.28;
      const HOLD = 0.46;

      for (let i = 0; i < wordEls.length; i++) {
        const el = wordEls[i];
        const local = (wordsU - i / n) * n; // 0..1 progress within this word's slot

        if (local < 0 || local >= 1) {
          el.style.opacity = "0";
          el.style.transform = "translate(-50%, -50%) scale(0.72)";
          el.style.filter = "blur(10px)";
        } else if (local < APPEAR) {
          // eased fade-in — no abrupt pop
          const t = easeInOut(local / APPEAR);
          el.style.opacity = String(t);
          el.style.transform = `translate(-50%, -50%) scale(${0.72 + t * 0.28})`;
          el.style.filter = `blur(${(1 - t) * 7}px)`;
        } else if (local < APPEAR + HOLD) {
          // hold — fully visible, time to read
          el.style.opacity = "1";
          el.style.transform = "translate(-50%, -50%) scale(1)";
          el.style.filter = "blur(0px)";
        } else {
          // eased, gentle fly-away
          const t = easeInOut((local - APPEAR - HOLD) / (1 - APPEAR - HOLD));
          el.style.opacity = String(1 - t);
          el.style.transform = `translate(-50%, -50%) scale(${1 + t * 1.8})`;
          el.style.filter = `blur(${t * 7}px)`;
        }
      }

      // Star tunnel: speed based on scroll progress
      const tunnelIntensity = u < 0.15 ? clamp(u / 0.15) : 1;
      const speed = tunnelIntensity * 28 + 2;
      drawStars(speed);

      // canvas opacity
      canvas.style.opacity = String(clamp(u / 0.1) * 0.85);

      if (hintRef.current) hintRef.current.style.opacity = u > 0.05 ? "0" : "1";
    }

    // smoothed scrub
    let targetU = 0;
    let curU = 0;
    let raf = 0;
    function frame() {
      curU += (targetU - curU) * 0.085;
      const settled = Math.abs(targetU - curU) < 0.0006;
      if (settled) curU = targetU;
      uRef.current = curU;
      apply(curU);
      raf = settled ? 0 : requestAnimationFrame(frame);
    }
    function kick() {
      if (!raf) raf = requestAnimationFrame(frame);
    }
    function onScroll() {
      targetU = uFromScroll();
      kick();
    }
    function onResize() {
      resize();
      targetU = reducedRef.current ? 1 : uFromScroll();
      apply(curU);
      kick();
    }

    // idle animation — stars drift slowly even without scroll
    let idleRaf = 0;
    function idleFrame() {
      if (uRef.current < 0.01) {
        drawStars(1.5);
      }
      idleRaf = requestAnimationFrame(idleFrame);
    }
    idleRaf = requestAnimationFrame(idleFrame);

    if (reducedRef.current) {
      apply(1);
    } else {
      apply(0);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onResize);
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (idleRaf) cancelAnimationFrame(idleRaf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [uFromScroll]);

  return (
    <div
      ref={scrollRef}
      id="hero"
      className={`${styles.scroll} ${reducedRef.current ? styles.reducedScroll : ""}`}
    >
      <div className={styles.sticky}>
        <div className={styles.bottomFade} />

        {/* star tunnel canvas */}
        <canvas
          ref={canvasRef}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            zIndex: 2,
            opacity: 0,
          }}
        />

        {/* WebDesigner title — zooms toward user on scroll */}
        <div
          ref={titleRef}
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            zIndex: 5,
            whiteSpace: "nowrap",
            pointerEvents: "none",
          }}
        >
          <span
            className="logo-font gradient-text-animated"
            style={{
              fontSize: "clamp(2.4rem, 6vw, 4.2rem)",
              fontWeight: 700,
              display: "block",
              lineHeight: 1.2,
              paddingBottom: "0.1em",
            }}
          >
            WebDesigner
          </span>
        </div>

        {/* words — appear one by one at center, then zoom past */}
        <div ref={wordsRef} style={{ position: "absolute", inset: 0, zIndex: 4, pointerEvents: "none" }}>
          {WORDS.map((word) => (
            <div
              key={word}
              className="headline-font"
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%) scale(0.5)",
                opacity: 0,
                fontSize: "clamp(1.6rem, 4.5vw, 3rem)",
                fontWeight: 600,
                background: "linear-gradient(90deg, #2563EB, #3B82F6, #06B6D4, #60A5FA, #2563EB)",
                backgroundSize: "300% 100%",
                animation: "gradientBorderFlow 4s linear infinite",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                whiteSpace: "nowrap",
                willChange: "transform, opacity, filter",
              }}
            >
              {word}
            </div>
          ))}
        </div>

        <div ref={hintRef} className={styles.hint}>
          <span>Листайте вниз</span>
          <div className={styles.mouse}>
            <div className={styles.wheel} />
          </div>
        </div>
      </div>
    </div>
  );
}
