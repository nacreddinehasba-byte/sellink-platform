"use client";
import "@/components/marketplace.css";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useDB, useLocale } from "@/components/ui";
import { KanboBoard } from "@/components/kanbo";
import { MkMissionCard } from "@/components/mission/mission-card";
import { t } from "@/lib/i18n";
import { SECTORS } from "@/lib/store";
import { Search, SlidersHorizontal, X, MapPin, RotateCcw, Sparkles, ArrowRight, AlertTriangle } from "lucide-react";

const PER = 9;
const MODES: [string, "list.modeTerrain" | "list.modeRemote" | "list.modeHybrid"][] = [["Terrain", "list.modeTerrain"], ["À distance", "list.modeRemote"], ["Hybride", "list.modeHybrid"]]; // valeur DB inchangée, libellé traduit
/** Taux lu dans le texte de commission publié (ex. « la commission après vente » → 10). */
const rateOf = (commission: string) => {
  const m = commission.replace(",", ".").match(/(\d+(?:\.\d+)?)\s*%/);
  return m ? Number(m[1]) : 0;
};

export default function Page() {
  const { db, error, retry } = useDB();
  const { loc } = useLocale();
  const tr = (k: Parameters<typeof t>[1]) => t(loc, k);
  const ready = useRef(false);
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [sector, setSector] = useState("");
  const [mode, setMode] = useState("");
  const [commission, setCommission] = useState("");
  const [sort, setSort] = useState("recent");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [view, setView] = useState<"list" | "board">("board");

  // Filtres partageables : ?q=, ?city=, ?sector=, ?mode=, ?commission=
  // (liens du chatbot, sitemap, partages). ?type= reste lu pour les anciens liens.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const get = (k: string) => params.get(k)?.slice(0, 80) ?? "";
    setQ(get("q"));
    setCity(get("city"));
    setSector(get("sector"));
    setMode(get("mode") || get("type"));
    setCommission(get("commission"));
    ready.current = true;
  }, []);

  // Reflète l'état des filtres dans l'URL sans recharger (copier/coller, retour arrière).
  useEffect(() => {
    if (!ready.current) return;
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (city) params.set("city", city);
    if (sector) params.set("sector", sector);
    if (mode) params.set("mode", mode);
    if (commission) params.set("commission", commission);
    const search = params.toString();
    window.history.replaceState(null, "", window.location.pathname + (search ? `?${search}` : ""));
  }, [q, city, sector, mode, commission]);

  const all = useMemo(() => (db?.missions ?? []).filter(m => (m.status ?? "publiée") === "publiée"), [db]);
  const cities = useMemo(() => [...new Set(all.map(m => m.city))].sort(), [all]);
  const sectors = useMemo(() => [...new Set([...SECTORS, ...all.map(m => m.sector)])], [all]);
  const commissions = useMemo(() => [...new Set(all.map(m => m.commission).filter(Boolean))].sort(), [all]);
  const filtered = all.filter(m =>
    (!q || (m.title + " " + m.description + " " + m.companyName + " " + m.sector + " " + m.city).toLowerCase().includes(q.toLowerCase()))
    && (!city || m.city === city)
    && (!sector || m.sector === sector)
    && (!mode || m.mode === mode)
    && (!commission || m.commission === commission));
  const list = [...filtered].sort((a, b) =>
    sort === "az" ? a.title.localeCompare(b.title)
    : sort === "city" ? a.city.localeCompare(b.city)
    : sort === "sector" ? a.sector.localeCompare(b.sector) || b.createdAt.localeCompare(a.createdAt)
    : sort === "commission" ? rateOf(b.commission) - rateOf(a.commission) || b.createdAt.localeCompare(a.createdAt)
    : b.createdAt.localeCompare(a.createdAt));
  const pages = Math.max(1, Math.ceil(list.length / PER));
  const cur = Math.min(page, pages);
  const activeFilters = [city, sector, mode, commission].filter(Boolean).length;
  const clear = () => { setQ(""); setCity(""); setSector(""); setMode(""); setCommission(""); setPage(1); };
  const pick = (set: (v: string) => void) => (v: string) => { set(v); setPage(1); };
  const topCities = cities.slice(0, 6);
  const fieldSm = { paddingBlock: ".55rem", fontSize: ".88rem" } as const;

  const FilterPanel = (
    <>
      <div className="mk-filter-head">
        <p className="mk-filter-title"><SlidersHorizontal size={16} />{tr("list.filters")}</p>
        {activeFilters > 0 && (
          <button type="button" onClick={clear} className="mk-reset"><RotateCcw size={12} />{tr("list.resetFilters")}</button>
        )}
      </div>

      <div className="mk-filter-group">
        <p className="mk-filter-label">{tr("list.cityAll")}</p>
        <div className="mk-chip-row">
          <button type="button" aria-pressed={!city} onClick={() => pick(setCity)("")} className="mk-chip">{tr("list.cityAll")}</button>
          {topCities.map(c => (
            <button key={c} type="button" aria-pressed={city === c} onClick={() => pick(setCity)(city === c ? "" : c)} className="mk-chip">{c}</button>
          ))}
        </div>
        <select aria-label={tr("list.cityAll")} value={city} onChange={e => pick(setCity)(e.target.value)} className="mk-field" style={{ ...fieldSm, marginTop: ".6rem" }}>
          <option value="">{tr("list.cityAll")}</option>
          {cities.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      <div className="mk-filter-group">
        <p className="mk-filter-label">{tr("list.sectorAll")}</p>
        <select aria-label={tr("list.sectorAll")} value={sector} onChange={e => pick(setSector)(e.target.value)} className="mk-field" style={fieldSm}>
          <option value="">{tr("list.sectorAll")}</option>
          {sectors.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="mk-filter-group">
        <p className="mk-filter-label">{tr("list.workMode")}</p>
        <div className="mk-chip-row">
          {MODES.map(([mo, labelKey]) => (
            <button key={mo} type="button" aria-pressed={mode === mo} onClick={() => pick(setMode)(mode === mo ? "" : mo)} className="mk-chip">{tr(labelKey)}</button>
          ))}
        </div>
      </div>

      <div className="mk-filter-group">
        <p className="mk-filter-label">{tr("list.commission")}</p>
        <select aria-label={tr("list.commission")} value={commission} onChange={e => pick(setCommission)(e.target.value)} className="mk-field" style={fieldSm}>
          <option value="">{tr("list.allCommissions")}</option>
          {commissions.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <p className="mk-note" style={{ marginTop: ".55rem" }}>{tr("list.commissionNote")}</p>
      </div>

      <div className="mk-side-cta">
        <p>{tr("list.hiring")}</p>
        <p>{tr("list.hiringText")}</p>
        <Link href="/inscription?role=company" className="mk-btn mk-btn-primary mk-btn-sm mk-btn-block" style={{ marginTop: ".8rem" }}>{tr("list.publishMission")}</Link>
      </div>
    </>
  );

  return (
    <div className="mk">
      <div className="mk-inner">
        <header>
          <p className="mk-eyebrow">{tr("list.missionsEyebrow")}</p>
          <h1 className="mk-title">{tr("list.missionsTitle")}</h1>
          <p className="mk-subtitle">{tr("list.missionsSubtitle")}</p>
          <div className="mk-hero-stats">
            <span className="mk-stat"><span className="mk-dot" /><b>{db ? all.length : "…"}</b> {tr("list.resultsMissions")}</span>
            <span className="mk-stat"><b>Commission</b> {tr("list.afterConfirmed")} · <b>partagée</b> {tr("list.agentShare")}</span>
            <span className="mk-stat">{tr("list.freeSignup")}</span>
          </div>
        </header>

        <div className="mk-toolbar" role="search">
          <div className="mk-search">
            <Search size={18} />
            <input value={q} onChange={e => pick(setQ)(e.target.value)} placeholder={tr("list.searchMission")} aria-label={tr("list.ariaSearchMission")} className="mk-field" />
          </div>
          <div className="mk-toolbar-selects">
            <select aria-label={tr("list.cityAll")} value={city} onChange={e => pick(setCity)(e.target.value)} className="mk-field">
              <option value="">{tr("list.cityAll")}</option>
              {cities.map(c => <option key={c}>{c}</option>)}
            </select>
            <select aria-label={tr("list.sort")} value={sort} onChange={e => { setSort(e.target.value); setPage(1); }} className="mk-field">
              <option value="recent">{tr("list.sortRecent")}</option>
              <option value="commission">{tr("list.commission")}</option>
              <option value="az">{tr("list.sortAz")}</option>
              <option value="city">{tr("list.sortCity")}</option>
              <option value="sector">{tr("list.sortSector")}</option>
            </select>
            <button type="button" onClick={() => setShowFilters(v => !v)} aria-expanded={showFilters} aria-controls="filtres-missions" className="mk-btn mk-btn-ghost mk-only-mobile" style={{ gridColumn: "1 / -1" }}>
              <SlidersHorizontal size={16} />{showFilters ? tr("list.hideFilters") : tr("list.filters")}{activeFilters > 0 && ` (${activeFilters})`}
            </button>
          </div>
        </div>

        {topCities.length > 0 && (
          <div className="mk-chip-row" style={{ marginTop: ".9rem" }} aria-label={tr("list.popular")}>
            <span className="mk-chip-label"><MapPin size={13} />{tr("list.popular")}</span>
            {topCities.map(c => (
              <button key={c} type="button" aria-pressed={city === c} onClick={() => pick(setCity)(city === c ? "" : c)} className="mk-chip">{c}</button>
            ))}
          </div>
        )}

        <div className="mk-layout">
          <aside id="filtres-missions" className={`mk-panel mk-panel-sticky${showFilters ? "" : " hidden"} lg:block`} style={{ scrollMarginTop: "6rem" }}>
            {FilterPanel}
          </aside>

          <div style={{ minWidth: 0 }}>
            <div className="mk-results-head">
              <p className="mk-results-count" aria-live="polite">
                {list.length} {tr("list.resultsMissions")}
                {q && <span> {tr("list.forQuery")} « {q} »</span>}
              </p>
              {(city || sector || mode || commission || q) && (
                <button type="button" onClick={clear} className="mk-chip"><X size={13} />{tr("list.clearFilters")}</button>
              )}
              {error && db && <span className="mk-badge mk-badge-pending">{tr("list.offline")}</span>}
            </div>

            {!db && !error && (
              <div className="mk-grid" aria-busy="true" aria-label={tr("list.loading")}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="mk-skeleton-card">
                    <div className="mk-shimmer" style={{ height: 18, width: "38%" }} />
                    <div className="mk-shimmer" style={{ height: 22, width: "82%", marginTop: 14 }} />
                    <div className="mk-shimmer" style={{ height: 16, width: "100%", marginTop: 12 }} />
                    <div className="mk-shimmer" style={{ height: 16, width: "64%", marginTop: 8 }} />
                    <div className="mk-shimmer" style={{ height: 42, width: "100%", marginTop: 20, borderRadius: 13 }} />
                  </div>
                ))}
              </div>
            )}

            {error && !db && (
              <div className="mk-state mk-state-error" role="alert">
                <span className="mk-state-icon"><AlertTriangle size={24} /></span>
                <p className="mk-state-title">{tr("list.errorLoad")}</p>
                <div className="mk-state-actions">
                  <button type="button" onClick={retry} className="mk-btn mk-btn-primary">{tr("list.retry")}</button>
                </div>
              </div>
            )}

            {db && list.length > 0 && (
              <div className="mk-chip-row" style={{ marginBottom: ".9rem" }} role="group" aria-label="Affichage des missions">
                <button type="button" aria-pressed={view === "board"} onClick={() => setView("board")} className="mk-chip">▦ Board Kanbo</button>
                <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")} className="mk-chip">☰ Liste</button>
              </div>
            )}
            {db && list.length > 0 && view === "board" && (
              <KanboBoard
                eyebrow="Missions en colonnes"
                title="Choisissez votre terrain de vente"
                sub="Les missions sont organisées par mode de travail, comme un board : terrain, à distance, hybride."
                workload={[
                  { label: "Missions", value: list.length, pct: Math.min(100, list.length * 10) },
                  { label: "Villes", value: cities.length, pct: Math.min(100, cities.length * 15) },
                  { label: "Terrain", value: list.filter(m => m.mode === "Terrain").length },
                  { label: "À distance", value: list.filter(m => m.mode === "À distance").length },
                ]}
                columns={MODES.map(([mo, labelKey], i) => ({
                  key: mo, label: tr(labelKey), color: ["#38bdf8", "#8b5cf6", "#34d399"][i],
                  empty: "Aucune mission dans ce mode pour ces filtres.",
                  cards: list.filter(m => m.mode === mo).slice(0, 9).map(m => ({
                    id: m.id, title: m.title, sub: `${m.companyName} · ${m.description.slice(0, 90)}…`,
                    tags: [{ label: m.city }, { label: m.sector }, ...(m.demo ? [{ label: "Démo", gold: true }] : [])],
                    href: `/missions/${m.id}`,
                  })),
                }))}
              />
            )}
            {db && list.length > 0 && view === "list" && (
              <div className="mk-grid">
                {list.slice((cur - 1) * PER, cur * PER).map(m => <MkMissionCard key={m.id} m={m} />)}
              </div>
            )}

            {db && list.length === 0 && (
              <div className="mk-state">
                <span className="mk-state-icon"><Search size={24} /></span>
                <h2>{tr("list.emptyMissions")}</h2>
                <p>{tr("list.emptyMissionsText")}</p>
                <div className="mk-state-actions">
                  <button type="button" onClick={clear} className="mk-btn mk-btn-ghost">{tr("list.resetFilters")}</button>
                  <Link href="/inscription?role=rep" className="mk-btn mk-btn-primary">{tr("list.createAgentProfile")}</Link>
                </div>
              </div>
            )}

            {list.length > PER && (
              <nav className="mk-pager" aria-label={tr("list.pagination")}>
                <button type="button" className="mk-btn mk-btn-ghost mk-btn-sm" disabled={cur <= 1} onClick={() => setPage(cur - 1)}>{tr("list.prev")}</button>
                <span className="mk-pager-info">{tr("list.page")} {cur} / {pages}</span>
                <button type="button" className="mk-btn mk-btn-ghost mk-btn-sm" disabled={cur >= pages} onClick={() => setPage(cur + 1)}>{tr("list.next")}</button>
              </nav>
            )}

            {list.length > 0 && (
              <div className="mk-cta">
                <Sparkles size={24} />
                <p>{tr("list.profileCta")}<span>{tr("list.profileCtaNote")}</span></p>
                <Link href="/inscription?role=rep" className="mk-btn mk-btn-primary">{tr("list.createProfileFree")} <ArrowRight size={15} /></Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
