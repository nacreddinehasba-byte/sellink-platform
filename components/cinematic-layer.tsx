"use client";
import { useEffect, useRef } from "react";

/**
 * CinematicLayer — original Sellink implementation of the GetLayers idea:
 * a designed layer (motion + depth + atmosphere) behind the hero.
 * Canvas particle field on orbital rings, pointer parallax, scroll dolly,
 * film grain + vignette + letterbox reveal (CSS). No external assets,
 * no new dependencies. Static single frame under prefers-reduced-motion;
 * pauses off-screen and when the tab is hidden; DPR capped for perf.
 */
export default function CinematicLayer() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const parent = canvas.parentElement;
    if (!parent) return;

    let w = 0, h = 0, raf = 0, running = false, visible = true;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    type P = { a: number; r: number; s: number; z: number; hue: number };
    let parts: P[] = [];

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(1, rect.width); h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(340, Math.max(120, Math.round(w / 4)));
      parts = Array.from({ length: count }, (_, i) => ({
        a: (i / count) * Math.PI * 2 + Math.random() * 0.6,
        r: 0.16 + Math.pow(Math.random(), 1.4) * 0.62,
        s: 0.25 + Math.random() * 1.5,
        z: 0.35 + Math.random() * 0.65,
        hue: Math.random(),
      }));
      if (reduced) draw(0);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;
      const cx = w / 2 + pointer.x * 26;
      const cy = Math.min(h * 0.42, 430) + pointer.y * 18;
      const R = Math.max(w * 0.62, 560);
      const time = t * 0.000045;

      // Orbital rings (depth planes)
      for (let ring = 0; ring < 4; ring++) {
        const rr = R * (0.34 + ring * 0.19);
        ctx.beginPath();
        ctx.ellipse(cx, cy, rr, rr * 0.36, -0.16 + ring * 0.05, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(56,189,248,${0.20 - ring * 0.035})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      // Core glow
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.55);
      glow.addColorStop(0, "rgba(37,99,235,0.42)");
      glow.addColorStop(0.55, "rgba(56,189,248,0.10)");
      glow.addColorStop(1, "rgba(56,189,248,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Particles travelling the orbits, nearer = bigger/brighter/faster
      for (const p of parts) {
        const ang = p.a + time * (0.6 + p.z) * (p.r > 0.55 ? 0.55 : 1);
        const rr = R * p.r;
        const x = cx + Math.cos(ang) * rr + pointer.x * 34 * p.z;
        const y = cy + Math.sin(ang) * rr * 0.36 + Math.sin(ang * 3 + p.a) * 6 + pointer.y * 22 * p.z;
        const depth = 0.35 + 0.65 * ((Math.sin(ang) + 1) / 2);
        const alpha = Math.min(1,(0.30 + 0.85 * depth) * p.z);
        ctx.beginPath();
        ctx.arc(x, y, p.s * (0.9 + depth * 1.3), 0, Math.PI * 2);
        ctx.fillStyle = p.hue > 0.82
          ? `rgba(125,211,252,${alpha})`
          : `rgba(56,189,248,${alpha * 0.9})`;
        ctx.fill();
      }
      // Light sweep — a slow cinematic pass across the frame
      const sweep = ((t * 0.000028) % 1.6) - 0.3;
      const sx = sweep * w;
      const grad = ctx.createLinearGradient(sx - w * 0.22, 0, sx + w * 0.22, h * 0.4);
      grad.addColorStop(0, "rgba(125,211,252,0)");
      grad.addColorStop(0.5, "rgba(125,211,252,0.055)");
      grad.addColorStop(1, "rgba(125,211,252,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    };

    const loop = (t: number) => {
      draw(t);
      if (running) raf = requestAnimationFrame(loop);
    };
    const start = () => { if (!running && !reduced && visible && !document.hidden) { running = true; raf = requestAnimationFrame(loop); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const onScroll = () => {
      // Dolly: hero content scales/fades a touch as it leaves (CSS vars)
      const rect = parent.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));
      parent.style.setProperty("--cine-scroll", p.toFixed(3));
    };
    const onVis = () => { document.hidden ? stop() : start(); };

    resize(); onScroll();
    const ro = new ResizeObserver(resize); ro.observe(parent);
    const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; visible ? start() : stop(); }, { threshold: 0.02 });
    io.observe(parent);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    start();
    return () => {
      stop(); ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div className="cine-layer" aria-hidden="true">
      <canvas ref={ref} className="cine-canvas" />
      <span className="cine-grain" />
      <span className="cine-vignette" />
      <span className="cine-bar cine-bar-top" />
      <span className="cine-bar cine-bar-bottom" />
    </div>
  );
}
