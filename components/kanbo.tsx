"use client";
import "./kanbo.css";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";

export type KanboCard = {
  id: string; title: string; sub?: string; tags?: { label: string; gold?: boolean }[];
  href?: string; draggable?: boolean;
  moves?: { label: string; to: string }[];
};
export type KanboColumn = { key: string; label: string; color: string; cards: KanboCard[]; empty: string };

function useCountUp(value: number) {
  const [v, setV] = useState(0);
  const prev = useRef(0);
  useEffect(() => {
    const from = prev.current; prev.current = value;
    if (from === value) { setV(value); return; }
    const t0 = performance.now(); let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 800);
      setV(Math.round(from + (value - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return v;
}

function Workload({ items }: { items: { label: string; value: number; pct?: number }[] }) {
  return (
    <div className="kanbo-workload" aria-label="Charge de travail">
      {items.map(x => <Wl key={x.label} {...x} />)}
    </div>
  );
}
function Wl({ label, value, pct }: { label: string; value: number; pct?: number }) {
  const v = useCountUp(value);
  return (
    <div className="kanbo-wl"><b>{v}</b><span>{label}</span>
      {pct !== undefined && <div className="kanbo-bar" aria-hidden="true"><i style={{ width: Math.min(100, Math.max(0, pct)) + "%" }} /></div>}
    </div>
  );
}

/** Tableau Kanbo : colonnes glisser-déposer, hop à l'arrivée, pile, timeline, workload. */
export function KanboBoard({ eyebrow, title, sub, columns, workload, pile, onMove, hint }: {
  eyebrow: string; title: string; sub: string; columns: KanboColumn[];
  workload: { label: string; value: number; pct?: number }[];
  pile?: string[]; hint?: string;
  onMove?: (cardId: string, from: string, to: string) => void;
}) {
  const [over, setOver] = useState("");
  const [drag, setDrag] = useState("");
  const [hop, setHop] = useState("");
  // Demo hop loop: a different card hops every 2.8s so the motion is always visible.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ids = columns.flatMap(c => c.cards.map(x => x.id));
    if (!ids.length) return;
    let n = 0;
    const t = setInterval(() => { setHop(ids[n++ % ids.length]); setTimeout(() => setHop(""), 1000); }, 2800);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columns.map(c => c.cards.length).join(",")]);
  const drop = (to: string) => {
    const [from, id] = drag.split("::");
    setOver(""); setDrag("");
    if (!id || from === to || !onMove) return;
    setHop(id); setTimeout(() => setHop(""), 1000);
    onMove(id, from, to);
  };
  return (
    <section className="kanbo" aria-label={title}>
      <div className="kanbo-head">
        <div><p className="kanbo-eyebrow">{eyebrow}</p><h2 className="kanbo-title">{title}</h2><p className="kanbo-sub">{sub}</p></div>
        <Workload items={workload} />
      </div>
      <ol className="kanbo-timeline" aria-hidden="true">
        {columns.map((c, i) => (
          <li key={c.key} className={`kanbo-tl ${c.cards.length ? "is-on" : ""}`} style={{ "--i": i } as CSSProperties}>{c.label}</li>
        ))}
      </ol>
      <div className="kanbo-cols" style={{ "--cols": columns.length } as CSSProperties}>
        {columns.map(col => (
          <div key={col.key} className={`kanbo-col ${over === col.key ? "is-over" : ""}`}
            onDragOver={e => { e.preventDefault(); setOver(col.key); }}
            onDragLeave={() => setOver("")} onDrop={e => { e.preventDefault(); drop(col.key); }}>
            <p className="kanbo-col-head"><span className="kanbo-dot" style={{ "--c": col.color } as CSSProperties} />{col.label}
              <span className="kanbo-count">{col.cards.length}</span></p>
            <div className="kanbo-cards">
              {col.cards.map((card, i) => (
                <article key={card.id} draggable={!!card.draggable && !!onMove}
                  className={`kanbo-card ${drag.endsWith("::" + card.id) ? "is-drag" : ""} ${hop === card.id ? "is-hop" : ""}`}
                  style={{ "--i": i } as CSSProperties}
                  onDragStart={e => { setDrag(col.key + "::" + card.id); e.dataTransfer.setData("text/plain", card.id); e.dataTransfer.effectAllowed = "move";
                    const g = document.createElement("div"); g.className = "kanbo-ghost"; g.textContent = card.title;
                    g.style.width = (e.currentTarget as HTMLElement).offsetWidth + "px"; document.body.appendChild(g);
                    e.dataTransfer.setDragImage(g, 24, 24); setTimeout(() => g.remove(), 0); }}
                  onDragEnd={() => { setDrag(""); setOver(""); }}>
                  <h4>{card.href ? <Link href={card.href} className="hover:underline">{card.title}</Link> : card.title}</h4>
                  {card.sub && <p>{card.sub}</p>}
                  {!!card.tags?.length && <div className="kanbo-meta">{card.tags.map(t => <span key={t.label} className={`kanbo-tag ${t.gold ? "gold" : ""}`}>{t.label}</span>)}</div>}
                  {!!card.moves?.length && onMove && (
                    <div className="kanbo-move">
                      {card.moves.map(m => (
                        <button key={m.to} type="button" onClick={() => { setHop(card.id); setTimeout(() => setHop(""), 1000); onMove(card.id, col.key, m.to); }}>{m.label}</button>
                      ))}
                    </div>
                  )}
                </article>
              ))}
              {col.cards.length === 0 && <p className="kanbo-empty">{col.empty}</p>}
            </div>
          </div>
        ))}
      </div>
      {!!pile?.length && (
        <div className="kanbo-pile" aria-label="Pile des prochaines actions">
          {pile.slice(0, 4).map((p, i) => <div key={p} className="kanbo-pile-card" style={{ "--i": i } as CSSProperties}>{p}</div>)}
        </div>
      )}
      {hint && <p className="kanbo-hint">{hint}</p>}
    </section>
  );
}

export function KanboShell({ children }: { children: ReactNode }) { return <>{children}</>; }
