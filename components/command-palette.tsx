"use client";
/* ⌘K command palette — liquid glass search across missions, commerciaux,
   entreprises and pages (original; pattern from CodeXr dashboards).
   Keyboard: ↑↓ navigate, Enter open, Esc close. Data = /api/data (public). */
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Briefcase, Users, Building2, Compass } from "lucide-react";
import { useDB } from "@/components/ui";

const PAGES: [string, string][] = [
  ["/missions", "Missions"], ["/agents", "Commerciaux"], ["/entreprises", "Entreprises"],
  ["/simulateur", "Simulateur de revenu"], ["/guides", "Guides"], ["/tarifs", "Tarifs"],
  ["/paiement", "Paiement & commissions"], ["/aide-technique", "Aide technique"],
  ["/dashboard", "Mon espace"], ["/connexion", "Connexion"], ["/inscription", "Inscription gratuite"],
  ["/faq", "FAQ"], ["/contact", "Contact"],
];

type Item = { href: string; label: string; sub: string; kind: string };

export function CommandPalette({ autoOpen = false }: { autoOpen?: boolean } = {}) {
  const { db } = useDB();
  const r = useRouter();
  const [open, setOpen] = useState(autoOpen);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault(); setOpen((v) => !v);
      }
      if (e.key === "Escape") setOpen(false);
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("sellink:cmdk", onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("sellink:cmdk", onOpen); };
  }, []);
  useEffect(() => {
    if (open) { setQ(""); setActive(0); setTimeout(() => inputRef.current?.focus(), 30); }
  }, [open ]);

  const items = useMemo<Item[]>(() => {
    const needle = q.trim().toLowerCase();
    const match = (...parts: (string | undefined)[]) =>
      !needle || parts.some((p) => p?.toLowerCase().includes(needle));
    const out: Item[] = [];
    for (const m of db?.missions ?? []) {
      if (match(m.title, m.city, m.sector, m.companyName))
        out.push({ href: `/missions/${m.id}`, label: m.title, sub: `${m.city} · ${m.sector}`, kind: "Mission" });
    }
    for (const u of db?.users ?? []) {
      if (u.role === "rep" && match(u.name, u.city, u.sector, u.skills))
        out.push({ href: `/agents/${u.id}`, label: u.name.split("—")[0].trim(), sub: `${u.city} · ${u.sector}`, kind: "Commercial" });
      if (u.role === "company" && match(u.name, u.city, u.sector))
        out.push({ href: `/entreprises/${u.id}`, label: u.name.split("—")[0].trim(), sub: `${u.city} · ${u.sector}`, kind: "Entreprise" });
    }
    for (const [href, label] of PAGES) if (match(label)) out.push({ href, label, sub: href, kind: "Page" });
    return out.slice(0, 12);
  }, [db, q]);

  if (!open) return null;
  const go = (item?: Item) => {
    const target = item ?? items[active];
    if (!target) return;
    setOpen(false); r.push(target.href);
  };
  const icon = (kind: string) =>
    kind === "Mission" ? <Briefcase size={17} /> : kind === "Commercial" ? <Users size={17} />
    : kind === "Entreprise" ? <Building2 size={17} /> : <Compass size={17} />;

  return (
    <div className="cmdk-backdrop" role="presentation" onClick={() => setOpen(false)}>
      <div className="cmdk" role="dialog" aria-modal="true" aria-label="Recherche rapide Sellink" aria-describedby="cmdk-hint"
        onClick={(e) => e.stopPropagation()}>
        <div className="cmdk-search">
          <Search size={20} aria-hidden="true" />
          <input ref={inputRef} value={q} placeholder="Rechercher mission, commercial, entreprise, page…"
            aria-label="Recherche rapide"
            onChange={(e) => { setQ(e.target.value); setActive(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(items.length - 1, a + 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
              if (e.key === "Enter") go();
            }} />
          <kbd>Esc</kbd>
        </div>
        <div className="cmdk-list" role="listbox" aria-label="Résultats">
          {items.length === 0
            ? <p className="cmdk-empty">Aucun résultat pour « {q} »</p>
            : items.map((item, i) => (
              <button key={item.href + item.label} type="button" role="option" aria-selected={i === active}
                className={`cmdk-item${i === active ? " is-active" : ""}`}
                onMouseEnter={() => setActive(i)} onClick={() => go(item)}>
                {icon(item.kind)}
                <span className="min-w-0">
                  <span className="block font-bold truncate">{item.label}</span>
                  <span className="block text-xs text-slate-400 truncate">{item.sub}</span>
                </span>
                <small>{item.kind}</small>
              </button>
            ))}
        </div>
        <div className="cmdk-foot" id="cmdk-hint"><span><kbd>↑</kbd><kbd>↓</kbd> naviguer</span><span><kbd>Entrée</kbd> ouvrir</span><span><kbd>⌘K</kbd> recherche</span></div>
      </div>
    </div>
  );
}

