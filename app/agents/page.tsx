"use client";
import "@/components/marketplace.css";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useDB, useLocale } from "@/components/ui";
import { MkAgentCard } from "@/components/agent/agent-card";
import { t } from "@/lib/i18n";
import { matchScore, MATCH_CRITERIA } from "@/lib/match";
import { Search, SlidersHorizontal, RotateCcw, Users, Sparkles, ArrowRight, AlertTriangle, ShieldCheck, X } from "lucide-react";

const PER = 9;

export default function Page() {
  const { db, act, error, retry } = useDB();
  const { loc } = useLocale();
  const tr = (k: Parameters<typeof t>[1]) => t(loc, k);
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [sector, setSector] = useState("");
  const [lang, setLang] = useState("");
  const [exp, setExp] = useState("");
  const [missionId, setMissionId] = useState("");
  const [sort, setSort] = useState("relevance");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Filtres partageables : ?q=, ?city=, ?sector=, ?lang=, ?mission= (matching depuis une mission).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const get = (k: string) => params.get(k)?.slice(0, 80) ?? "";
    const vq = get("q"), vcity = get("city"), vsector = get("sector"), vlang = get("lang"), vmission = get("mission");
    if (vq) setQ(vq);
    if (vcity) setCity(vcity);
    if (vsector) setSector(vsector);
    if (vlang) setLang(vlang);
    if (vmission) setMissionId(vmission);
  }, []);

  const me = db?.users.find(u => u.id === db.session);
  const all = useMemo(() => (db?.users ?? []).filter(u => u.role === "rep"), [db]);
  const cities = useMemo(() => [...new Set(all.map(u => u.city))].sort(), [all]);
  const sectors = useMemo(() => [...new Set(all.map(u => u.sector))].sort(), [all]);
  const langs = useMemo(() => [...new Set(all.flatMap(u => u.languages.split(",").map(x => x.trim()).filter(Boolean)))], [all]);
  const myMissions = useMemo(() => (db?.missions ?? []).filter(m => m.companyId === me?.id), [db, me?.id]);
  const mission = myMissions.find(m => m.id === missionId);
  const years = (u: typeof all[number]) => parseInt(u.experience) || 0;

  const filtered = all.filter(u => (!city || u.city === city) && (!sector || u.sector === sector)
    && (!lang || u.languages.toLowerCase().includes(lang.toLowerCase()))
    && (!exp || years(u) >= Number(exp))
    && (u.name + " " + (u.title ?? "") + " " + u.city + " " + u.sector + " " + u.skills + " " + u.languages).toLowerCase().includes(q.toLowerCase()));
  const scored = filtered.map(u => ({ u, ...(mission ? matchScore(u, mission) : { score: undefined as number | undefined, reasons: [] as string[] }) }))
    .sort((a, b) =>
      sort === "name" ? a.u.name.localeCompare(b.u.name)
      : sort === "experience" ? years(b.u) - years(a.u) || a.u.name.localeCompare(b.u.name)
      : (b.score ?? 0) - (a.score ?? 0) || a.u.name.localeCompare(b.u.name));
  const pages = Math.max(1, Math.ceil(scored.length / PER));
  const cur = Math.min(page, pages);
  const activeFilters = [city, sector, lang, exp].filter(Boolean).length;
  const reset = () => { setQ(""); setCity(""); setSector(""); setLang(""); setExp(""); setPage(1); };
  const pick = (set: (v: string) => void) => (v: string) => { set(v); setPage(1); };
  const fieldSm = { paddingBlock: ".55rem", fontSize: ".88rem" } as const;

  const FilterPanel = (
    <>
      <div className="mk-filter-head">
        <p className="mk-filter-title"><SlidersHorizontal size={16} />{tr("list.filters")}</p>
        {activeFilters > 0 && (
          <button type="button" onClick={reset} className="mk-reset"><RotateCcw size={12} />{tr("list.resetFilters")}</button>
        )}
      </div>

      <div className="mk-filter-group">
        <p className="mk-filter-label">{tr("list.cityAll")}</p>
        <select aria-label={tr("list.cityAll")} value={city} onChange={e => pick(setCity)(e.target.value)} className="mk-field" style={fieldSm}>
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

      {langs.length > 0 && (
        <div className="mk-filter-group">
          <p className="mk-filter-label">{tr("list.languages")}</p>
          <div className="mk-chip-row">
            {langs.slice(0, 8).map(l => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => pick(setLang)(lang === l ? "" : l)} className="mk-chip">{l}</button>
            ))}
          </div>
        </div>
      )}

      <div className="mk-filter-group">
        <p className="mk-filter-label">{tr("list.minExperience")}</p>
        <div className="mk-chip-row">
          {["", "1", "3", "5"].map(v => (
            <button key={v || "all"} type="button" aria-pressed={exp === v} onClick={() => pick(setExp)(v)} className="mk-chip">{v ? `${v}${tr("list.yearsPlus")}` : tr("list.allF")}</button>
          ))}
        </div>
      </div>

      <div className="mk-side-cta">
        <p>{tr("list.areYouAgent")}</p>
        <p>{tr("list.agentSideText")}</p>
        <Link href="/inscription?role=rep" className="mk-btn mk-btn-primary mk-btn-sm mk-btn-block" style={{ marginTop: ".8rem" }}>{tr("list.createAgentProfile")}</Link>
      </div>
    </>
  );

  if (error && !db) return (
    <div className="mk">
      <div className="mk-inner">
        <div className="mk-state mk-state-error" role="alert" style={{ maxWidth: "42rem", marginInline: "auto" }}>
          <span className="mk-state-icon"><AlertTriangle size={24} /></span>
          <p className="mk-state-title">{tr("agents.error")}</p>
          <div className="mk-state-actions">
            <button type="button" onClick={retry} className="mk-btn mk-btn-primary">{tr("list.retry")}</button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="mk">
      <div className="mk-inner">
        <header>
          <p className="mk-eyebrow">{tr("agents.eyebrow")}</p>
          <h1 className="mk-title">{tr("agents.title")}</h1>
          <p className="mk-subtitle">{tr("agents.subtitle")}</p>
          <div className="mk-hero-stats">
            <span className="mk-stat"><span className="mk-dot" /><b>{db ? all.length : "…"}</b> {tr("list.resultsAgents")}</span>
            <span className="mk-stat"><ShieldCheck size={14} /> {tr("list.contactsNeverPublic")}</span>
            <span className="mk-stat"><b>10 %</b> {tr("list.afterConfirmed")} · <b>7 %</b> {tr("list.agentShare")} · <b>3 %</b> Sellink</span>
          </div>
        </header>

        <div className="mk-toolbar" role="search">
          <div className="mk-search">
            <Search size={18} />
            <input value={q} onChange={e => pick(setQ)(e.target.value)} placeholder={tr("list.searchAgent")} aria-label={tr("list.ariaSearchAgent")} className="mk-field" />
          </div>
          <div className="mk-toolbar-selects">
            <select aria-label={tr("list.cityAll")} value={city} onChange={e => pick(setCity)(e.target.value)} className="mk-field">
              <option value="">{tr("list.cityAll")}</option>
              {cities.map(c => <option key={c}>{c}</option>)}
            </select>
            <select aria-label={tr("list.sort")} value={sort} onChange={e => { setSort(e.target.value); setPage(1); }} className="mk-field">
              <option value="relevance">{mission ? tr("agents.ranking") : tr("list.relevance")}</option>
              <option value="experience">{tr("list.experience")}</option>
              <option value="name">{tr("list.nameAz")}</option>
            </select>
            <button type="button" onClick={() => setShowFilters(v => !v)} aria-expanded={showFilters} aria-controls="filtres-agents" className="mk-btn mk-btn-ghost mk-only-mobile" style={{ gridColumn: "1 / -1" }}>
              <SlidersHorizontal size={16} />{showFilters ? tr("list.hideFilters") : tr("list.filters")}{activeFilters > 0 && ` (${activeFilters})`}
            </button>
          </div>
        </div>

        {me?.role === "company" && myMissions.length > 0 && (
          <div className="mk-panel" style={{ marginTop: "1rem" }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: ".9rem" }}>
              <div style={{ flex: 1, minWidth: "14rem" }}>
                <label htmlFor="mission-match" className="mk-filter-title" style={{ fontSize: ".92rem" }}>
                  <Sparkles size={16} />{tr("agents.compare")}
                </label>
                <select id="mission-match" className="mk-field" style={{ marginTop: ".55rem" }} value={missionId} onChange={e => { setMissionId(e.target.value); setPage(1); }}>
                  <option value="">{tr("agents.chooseMission")}</option>
                  {myMissions.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
                </select>
              </div>
              {mission && <span className="mk-badge mk-badge-accent">{tr("agents.ranking")}</span>}
            </div>
            <p className="mk-note">{MATCH_CRITERIA}</p>
          </div>
        )}

        <div className="mk-layout">
          <aside id="filtres-agents" className={`mk-panel mk-panel-sticky${showFilters ? "" : " hidden"} lg:block`} style={{ scrollMarginTop: "6rem" }}>
            {FilterPanel}
          </aside>

          <div style={{ minWidth: 0 }}>
            <div className="mk-results-head">
              <p className="mk-results-count" aria-live="polite">
                {scored.length} {tr("list.resultsAgents")}
                <span> {activeFilters || q ? tr("agents.matching") : tr("agents.available")}</span>
              </p>
              {(activeFilters > 0 || q) && (
                <button type="button" onClick={reset} className="mk-chip"><X size={13} />{tr("list.clearFilters")}</button>
              )}
              {error && db && <span className="mk-badge mk-badge-pending">{tr("list.offline")}</span>}
            </div>

            {!db && (
              <div className="mk-grid" aria-busy="true" aria-label={tr("list.loading")}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="mk-skeleton-card">
                    <div className="mk-shimmer" style={{ height: 52, width: 52, borderRadius: 999 }} />
                    <div className="mk-shimmer" style={{ height: 20, width: "70%", marginTop: 14 }} />
                    <div className="mk-shimmer" style={{ height: 16, width: "100%", marginTop: 12 }} />
                    <div className="mk-shimmer" style={{ height: 42, width: "100%", marginTop: 20, borderRadius: 13 }} />
                  </div>
                ))}
              </div>
            )}

            {db && scored.length > 0 && (
              <div className="mk-grid">
                {scored.slice((cur - 1) * PER, cur * PER).map(({ u, score, reasons }) => (
                  <MkAgentCard
                    key={u.id}
                    u={u}
                    score={score && score > 0 ? score : undefined}
                    reasons={reasons}
                    saved={db.saved.includes(u.id)}
                    onToggleSaved={async () => { await act("toggleSaved", { userId: u.id }); }}
                  />
                ))}
              </div>
            )}

            {db && scored.length === 0 && (
              <div className="mk-state">
                <span className="mk-state-icon"><Users size={24} /></span>
                <h2>{tr("list.emptyAgents")}</h2>
                <p>{tr("agents.empty")}</p>
                <div className="mk-state-actions">
                  <button type="button" onClick={reset} className="mk-btn mk-btn-ghost">{tr("list.resetFilters")}</button>
                  <Link href="/dashboard#publier" className="mk-btn mk-btn-primary">{tr("list.publishMission")}</Link>
                </div>
              </div>
            )}

            {scored.length > PER && (
              <nav className="mk-pager" aria-label={tr("list.pagination")}>
                <button type="button" className="mk-btn mk-btn-ghost mk-btn-sm" disabled={cur <= 1} onClick={() => setPage(cur - 1)}>{tr("list.prev")}</button>
                <span className="mk-pager-info">{tr("list.page")} {cur} / {pages}</span>
                <button type="button" className="mk-btn mk-btn-ghost mk-btn-sm" disabled={cur >= pages} onClick={() => setPage(cur + 1)}>{tr("list.next")}</button>
              </nav>
            )}

            <div className="mk-cta">
              <Users size={24} />
              <p>{tr("agents.cta")}<span>{tr("list.agentCtaNote")}</span></p>
              <Link href="/dashboard#publier" className="mk-btn mk-btn-primary">{tr("list.publishMission")} <ArrowRight size={15} /></Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
