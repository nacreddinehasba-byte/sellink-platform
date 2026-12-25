"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useDB, Empty, Pager, SkeletonCards, AgentCard } from "@/components/ui";
import { matchScore, MATCH_CRITERIA } from "@/lib/match";
import { Search, SlidersHorizontal, RotateCcw, Users, Sparkles, ArrowRight } from "lucide-react";

const PER = 9;

export default function Page() {
  const { db, act, error, retry } = useDB();
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [sector, setSector] = useState("");
  const [lang, setLang] = useState("");
  const [exp, setExp] = useState("");
  const [missionId, setMissionId] = useState("");
  const [page, setPage] = useState(1);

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
  const [showFilters, setShowFilters] = useState(false);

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
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0) || a.u.name.localeCompare(b.u.name));
  const pages = Math.max(1, Math.ceil(scored.length / PER));
  const cur = Math.min(page, pages);
  const activeFilters = [city, sector, lang, exp].filter(Boolean).length;
  const reset = () => { setQ(""); setCity(""); setSector(""); setLang(""); setExp(""); setPage(1); };

  const FilterPanel = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="font-extrabold inline-flex items-center gap-2"><SlidersHorizontal size={16} className="text-[#2563EB]" />Filtres</p>
        {activeFilters > 0 && <button onClick={reset} className="text-xs font-bold text-[#2563EB] inline-flex items-center gap-1"><RotateCcw size={12} />Réinitialiser</button>}
      </div>
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">Ville</p>
        <select aria-label="Ville" value={city} onChange={e => { setCity(e.target.value); setPage(1); }} className="input !py-2 text-sm">
          <option value="">Toutes les villes</option>{cities.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">Secteur</p>
        <select aria-label="Secteur" value={sector} onChange={e => { setSector(e.target.value); setPage(1); }} className="input !py-2 text-sm">
          <option value="">Tous les secteurs</option>{sectors.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">Langues</p>
        <div className="flex flex-wrap gap-1.5">
          {langs.slice(0, 6).map(l => <button key={l} onClick={() => { setLang(lang === l ? "" : l); setPage(1); }} className={`chip-toggle ${lang === l ? "!bg-[#2563EB] !text-white !border-[#2563EB]" : ""}`}>{l}</button>)}
        </div>
      </div>
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">Expérience minimum</p>
        <div className="flex flex-wrap gap-1.5">
          {["", "1", "3", "5"].map(v => <button key={v || "all"} onClick={() => { setExp(v); setPage(1); }} className={`chip-toggle ${exp === v ? "!bg-[#2563EB] !text-white !border-[#2563EB]" : ""}`}>{v ? `${v}+ ans` : "Toutes"}</button>)}
        </div>
      </div>
      <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4">
        <p className="text-sm font-extrabold text-emerald-900">Vous êtes agent ?</p>
        <p className="text-xs text-emerald-800/80 mt-1">Créez un profil gratuit pour être trouvé par les entreprises de votre secteur.</p>
        <Link href="/inscription?role=rep" className="btn btn-p !py-2 text-sm mt-3 w-full">Créer mon profil</Link>
      </div>
    </div>
  );

  if (error) return <div className="max-w-2xl mx-auto px-4 py-16"><div className="card p-10 text-center" role="alert"><p className="font-semibold">Impossible de charger les agents.</p><button onClick={retry} className="btn btn-p mt-4">Réessayer</button></div></div>;

  return (
    <div className="container-x py-8 lg:py-12">
      <header className="max-w-3xl">
        <p className="eyebrow">Agents commerciaux indépendants</p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-2">Trouvez le bon agent, en quelques minutes.</h1>
        <p className="text-slate-600 mt-3 text-[15px] leading-relaxed">
          Des commerciaux indépendants au Maroc, filtrés par ville, secteur, compétences et langues. {all.length} profil(s) — email et téléphone ne sont jamais publics. Les profils « démo » sont des exemples.
        </p>
      </header>

      <div className="card p-3 mt-7 flex flex-col lg:flex-row gap-2 lg:items-center">
        <div className="relative flex-1">
          <Search size={18} className="absolute start-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={q} onChange={e => { setQ(e.target.value); setPage(1); }} placeholder="Nom, compétence, langue…" aria-label="Rechercher un agent" className="input !border-0 !bg-slate-50 !ps-11 !py-3" />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <select aria-label="Ville" value={city} onChange={e => { setCity(e.target.value); setPage(1); }} className="input !py-3 text-sm min-w-0 sm:flex-1"><option value="">Ville (toutes)</option>{cities.map(c => <option key={c}>{c}</option>)}</select>
          <select aria-label="Secteur" value={sector} onChange={e => { setSector(e.target.value); setPage(1); }} className="input !py-3 text-sm min-w-0 sm:flex-1"><option value="">Secteur (tous)</option>{sectors.map(s => <option key={s}>{s}</option>)}</select>
          <button onClick={() => setShowFilters(v => !v)} aria-expanded={showFilters} aria-controls="filtres-agents" className="btn btn-o !py-3 text-sm lg:hidden col-span-2 sm:col-auto"><SlidersHorizontal size={16} />{showFilters ? "Masquer les filtres" : "Filtres"}{activeFilters > 0 && ` (${activeFilters})`}</button>
        </div>
      </div>

      {me?.role === "company" && myMissions.length > 0 && (
        <div className="card p-5 mt-4 !bg-blue-50/60 !border-blue-100">
          <div className="flex flex-wrap items-end gap-3">
            <div className="grow min-w-56">
              <label htmlFor="mission-match" className="font-extrabold inline-flex items-center gap-2"><Sparkles size={16} className="text-[#2563EB]" />Comparer les agents à une de vos missions</label>
              <select id="mission-match" className="input mt-2" value={missionId} onChange={e => { setMissionId(e.target.value); setPage(1); }}>
                <option value="">— Choisir une mission —</option>{myMissions.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
              </select>
            </div>
            {mission && <span className="badge badge-blue">Classement par correspondance</span>}
          </div>
          <p className="text-xs text-slate-500 mt-2">{MATCH_CRITERIA}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-7 mt-7 items-start">
        <aside id="filtres-agents" className={`${showFilters ? "" : "hidden"} lg:block card p-5 lg:sticky lg:top-24 scroll-mt-24`}>{FilterPanel}</aside>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-extrabold">{scored.length} agent(s)<span className="text-slate-500 font-semibold"> {activeFilters || q ? "correspondant à votre recherche" : "disponibles"}</span></p>
            {activeFilters > 0 && <button onClick={reset} className="chip-toggle">Effacer les filtres</button>}
          </div>

          {!db && <div className="mt-4"><SkeletonCards n={6} /></div>}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">
            {scored.slice((cur - 1) * PER, cur * PER).map(({ u, score, reasons }) => (
              <AgentCard key={u.id} u={u} score={score && score > 0 ? score : undefined} reasons={reasons}
                saved={db?.saved.includes(u.id)} onToggleSaved={async () => { await act("toggleSaved", { userId: u.id }); }} />
            ))}
          </div>

          {db && scored.length === 0 && <div className="mt-4"><Empty text="Aucun agent pour ces critères. Élargissez la ville ou le secteur, ou publiez une mission pour attirer des candidatures." cta="Publier une mission" href="/dashboard#publier" /></div>}
          {scored.length > PER && <Pager page={cur} pages={pages} setPage={setPage} />}

          <div className="card p-6 mt-8 flex flex-wrap items-center gap-4 !bg-[#0A1128] !border-[#0A1128] text-white">
            <Users size={22} className="text-emerald-300" />
            <p className="font-bold flex-1 min-w-56">Besoin d'un profil précis ? Publiez votre mission : les agents postulent, vous choisissez.</p>
            <Link href="/dashboard#publier" className="btn btn-white !py-2 text-sm">Publier une mission <ArrowRight size={15} /></Link>
          </div>
        </div>
      </div>
    </div>
  );
}
