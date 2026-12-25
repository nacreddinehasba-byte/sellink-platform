"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Aurora orbs + light beams for dark hero sections (static under reduced-motion, via CSS). */
export function AuroraField() {
  return (
    <div className="aurora-field" aria-hidden="true">
      <span className="aurora-orb aurora-orb-a" />
      <span className="aurora-orb aurora-orb-b" />
      <span className="aurora-orb aurora-orb-c" />
      <span className="aurora-beam aurora-beam-a" />
      <span className="aurora-beam aurora-beam-b" />
      <span className="aurora-stars" />
    </div>
  );
}

/** Word-by-word cinematic headline reveal. */
export function WordReveal({ text, className = "", delay = 0 }: { text: string; className?: string; delay?: number }) {
  const words = text.split(" ");
  return (
    <span aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className={`word-reveal ${className}`} style={{ animationDelay: `${delay + i * 0.09}s` }} aria-hidden="true">
          {w}{i < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </span>
  );
}

/** Scroll-triggered reveal wrapper (IntersectionObserver, reduced-motion safe via CSS). */
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) { setSeen(true); return; }
    const io = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) { setSeen(true); io.disconnect(); } },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${seen ? "reveal-in" : ""} ${className}`} style={{ transitionDelay: `${delay}s` }}>
      {children}
    </div>
  );
}

/** Infinite marquee strip (cities / sectors). Pauses on hover, static under reduced-motion. */
export function Marquee({ items, label }: { items: string[]; label: string }) {
  const row = [...items, ...items];
  return (
    <div className="marquee" role="marquee" aria-label={label}>
      <div className="marquee-track">
        {row.map((item, i) => (
          <span key={i} className="marquee-item" aria-hidden={i >= items.length}>
            <span className="marquee-dot" aria-hidden="true" />{item}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Live pulse ticker: rotating honest platform facts (no invented figures). */
export function PulseTicker({ items }: { items: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reducedMotion()) return;
    const id = setInterval(() => setI((v) => (v + 1) % items.length), 3600);
    return () => clearInterval(id);
  }, [items.length]);
  return (
    <p className="pulse-ticker" aria-live="off">
      <span className="pulse-dot" aria-hidden="true" />
      <span key={i} className="pulse-text">{items[i]}</span>
    </p>
  );
}

/** Animated count-up for real stats. */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const target = Number(value.replace(/[^\d]/g, ""));
    if (!Number.isFinite(target) || target <= 0 || value.includes("—") || reducedMotion()) { setShown(value); return; }
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / 1100);
        setShown(String(Math.round(target * (1 - Math.pow(1 - p, 3)))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <span ref={ref}>{shown}</span>;
}

/** Scroll progress bar + back-to-top + spotlight tracking (site-wide polish). */
export function SitePolish() {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      setShowTop(window.scrollY > 700);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onMove = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest?.(".spotlight") as HTMLElement | null;
      if (!t) return;
      const r = t.getBoundingClientRect();
      t.style.setProperty("--spot-x", `${e.clientX - r.left}px`);
      t.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("pointermove", onMove); };
  }, []);
  return (
    <>
      <div className="scroll-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      {showTop && (
        <button type="button" aria-label="Retour en haut" onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" })}
          className="back-to-top glass-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6" /></svg>
        </button>
      )}
    </>
  );
}
