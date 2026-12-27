"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { Avatar } from "@/components/ui";

/* Satsuma-inspired curved cylinder wheel (OpenLandingPage, MIT — see NOTICE).
   Cards sit on a cylinder: position/lean/scale derive from angular offset.
   Drag/fling with momentum, gentle auto-drift, pause on hover/focus,
   keyboard arrows, reduced-motion = static curved row. */
export type WheelCard = {
  id: string; href: string; kind: "mission" | "agent";
  title: string; meta: string; city: string; demo?: boolean; accent: string;
};

export function MarketplaceWheel({ cards, label }: { cards: WheelCard[]; label: string }) {
  const [offset, setOffset] = useState(0);
  const state = useRef({ offset: 0, vel: 0, dragging: false, lastX: 0, paused: false, reduced: false });
  const raf = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    state.current.reduced = mq.matches;
    const onMq = () => { state.current.reduced = mq.matches; };
    mq.addEventListener?.("change", onMq);
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(50, now - last); last = now;
      const s = state.current;
      if (!s.dragging && !s.reduced) {
        if (Math.abs(s.vel) > 0.0004) { s.offset += s.vel * dt; s.vel *= Math.pow(0.94, dt / 16.7); }
        else if (!s.paused) s.offset += dt * 0.00016; // gentle drift
        setOffset(s.offset);
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf.current); mq.removeEventListener?.("change", onMq); };
  }, []);

  const n = cards.length;
  const wrap = useCallback((v: number) => {
    if (!n) return 0;
    let r = ((v % n) + n) % n;
    if (r > n / 2) r -= n;
    return r;
  }, [n]);

  if (!n) return null;
  const radius = 560;

  const onPointerDown = (e: React.PointerEvent) => {
    const s = state.current;
    s.dragging = true; s.lastX = e.clientX; s.vel = 0;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = state.current;
    if (!s.dragging) return;
    const dx = e.clientX - s.lastX; s.lastX = e.clientX;
    const d = -dx / 220;
    s.offset += d; s.vel = d / 16;
    setOffset(s.offset);
  };
  const endDrag = () => { state.current.dragging = false; };
  const nudge = (dir: number) => { state.current.vel = dir * 0.012; };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); nudge(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); nudge(-1); }
  };

  return (
    <div className="wheel-wrap" role="region" aria-label={label}>
      <div
        className="wheel-stage"
        tabIndex={0}
        onKeyDown={onKey}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onMouseEnter={() => { state.current.paused = true; }}
        onMouseLeave={() => { state.current.paused = false; }}
        onFocus={() => { state.current.paused = true; }}
        onBlur={() => { state.current.paused = false; }}
        aria-roledescription="carrousel"
      >
        {cards.map((c, i) => {
          const rel = wrap(i - offset);
          const x = Math.sin(rel * 0.62) * radius;
          const z = -Math.abs(rel) * 110;
          const lean = -rel * 18;
          const scale = 1 - Math.min(Math.abs(rel), 3) * 0.08;
          const opacity = Math.abs(rel) > 2.35 ? 0 : 1 - Math.abs(rel) * 0.18;
          return (
            <Link
              key={c.id}
              href={c.href}
              draggable={false}
              aria-hidden={Math.abs(rel) > 2.35 || undefined}
              tabIndex={Math.abs(rel) > 2.35 ? -1 : undefined}
              className="wheel-card"
              style={{
                transform: `translate(-50%,-50%) translateX(${x.toFixed(1)}px) translateZ(${z.toFixed(1)}px) rotateY(${lean.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
                opacity, zIndex: 100 - Math.round(Math.abs(rel) * 10),
                pointerEvents: opacity === 0 ? "none" : undefined,
              }}
            >
              <span className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest">
                <span className={c.kind === "mission" ? "text-[#A3E635]" : "text-emerald-400"}>
                  {c.kind === "mission" ? "Mission" : "Commercial"}
                </span>
                {c.demo && <span className="badge badge-amber !text-[10px]">démo</span>}
                <span className="ms-auto inline-flex items-center gap-1 normal-case tracking-normal text-slate-400 font-semibold">
                  <MapPin size={11} aria-hidden="true" />{c.city}
                </span>
              </span>
              {c.kind === "agent" ? (
                <span className="flex items-center gap-3 mt-3">
                  <Avatar name={c.title} size={44} />
                  <span className="font-extrabold text-white leading-snug">{c.title}</span>
                </span>
              ) : (
                <span className="block font-extrabold text-white leading-snug mt-3">{c.title}</span>
              )}
              <span className="block text-xs text-slate-400 mt-2 leading-relaxed">{c.meta}</span>
              <span className="block text-sm font-extrabold text-[#BEF264] mt-3">{c.accent}</span>
            </Link>
          );
        })}
      </div>
      <div className="flex items-center justify-center gap-3 mt-1">
        <button type="button" onClick={() => nudge(-1)} aria-label="Carte précédente" className="wheel-btn">
          <ChevronLeft size={19} className="rtl:rotate-180" aria-hidden="true" />
        </button>
        <p className="text-xs font-bold text-slate-400">Glissez pour explorer · exemples marqués « démo »</p>
        <button type="button" onClick={() => nudge(1)} aria-label="Carte suivante" className="wheel-btn">
          <ChevronRight size={19} className="rtl:rotate-180" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
