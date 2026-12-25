"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useDB, MissionCard, Pager, SkeletonCards } from "@/components/ui";
import { SECTORS } from "@/lib/store";
import { Search, SlidersHorizontal, X, MapPin, RotateCcw, Sparkles, ArrowRight } from "lucide-react";

const PER = 9;
const MODES = ["Terrain", "À distance", "Hybride"];

export default function Page() {
  const { db, error, retry } = useDB();
  const router = useRouter();
  const ready = useRef(false);
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [sector, setSector] = useState("");
  const [mode, setMode] = useState("");

  // Filtres partageables : ?q=, ?city=, ?sector=, ?mode= (liens du chatbot, sitemap, partages).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const get = (k: string) => params.get(k)?.slice(0, 80) ?? "";
    const vq = get("q"), vcity = get("city"), vsector = get("sector"), vmode = get("mode");
    if (vq) setQ(vq);
    if (vcity) setCity(vcity);
    if (vsector) setSector(vsector);
    if (vmode) setMode(vmode);
  }, []);

  // Reflète l'état des filtres dans l'URL sans recharger (copier/coller et retour arrière).
  useEffect(() => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (city) params.set("city", city);
    if (sector) params.set("sector", sector);
    if (mode) params.set("mode", mode);
    const search = params.toString();
    const url = window.location.pathname + (search ? `?${search}` : "");
    window.history.replaceState(null, "", url);
    setPage(1);
  }, [q, city, sector, mode]);
  const [sort, setSort] = useState("recent");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    setQ(sp.get("q") ?? ""); setCity(sp.get("city") ?? ""); setSector(sp.get("sector") ?? ""); setMode(sp.get("type") ?? "");
    ready.current = true;
  }, []);
  useEffect(() => {
    if (!ready.current) return;
    const p = new URLSearchParams();
    if (q) p.set("q", q); if (city) p.set("city", city); if (sector) p.set("sector", sector); if (mode) p.set("type", mode);
    router.replace("/missions" + (p.size ? "?" + p : ""), { scroll: false });
  }, [q, city, sector, mode, router]);

  const all = useMemo(() => (db?.missions ?? []).filter(m => (m.status ?? "publiée") === "publiée"), [db]);
  const cities = useMemo(() => [...new Set([...all.map(m => m.city)])].sort(), [all]);
  const sectors = useMemo(() => [...new Set([...SECTORS, ...all.map(m => m.sector)])], [all]);
  const filtered = all.filter(m => (!q || (m.title + " " + m.description + " " + m.companyName + " " + m.sector + " " + m.city).toLowerCase().includes(q.toLowerCase())) && (!city || m.city === city) && (!sector || m.sector === sector) && (!mode || m.mode === mode));
  const list = [...filtered].sort((a, b) => sort === "az" ? a.title.localeCompare(b.title) : sort === "city" ? a.city.localeCompare(b.city) : sort === "sector" ? a.sector.localeCompare(b.sector) || b.createdAt.localeCompare(a.createdAt) : b.createdAt.localeCompare(a.createdAt));
  const pages = Math.max(1, Math.ceil(list.length / PER));
  const cur = Math.min(page, pages);
  const activeFilters = [city, sector, mode].filter(Boolean).length;
  const clear = () => { setQ(""); setCity(""); setSector(""); setMode(""); setPage(1); };
  const onCity = (v: string) => { setCity(v); setPage(1); };
  const topCities = (cities.length ? cities : ["Casablanca", "Rabat", "Marrakech", "Tanger", "Agadir", "Fès"]).slice(0, 6);

  const FilterPanel = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="font-extrabold inline-flex items-center gap-2"><SlidersHorizontal size={16} className="text-[#2563EB]" />Filtres</p>
        {activeFilters > 0 && <button onClick={clear} className="text-xs font-bold text-[#2563EB] inline-flex items-center gap-1"><RotateCcw size={12} />Réinitialiser</button>}
      </div>
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">Ville</p>
        <div className="flex flex-wrap gap-1.5">
          <button onClick={() => onCity("")} className={`chip-toggle ${!city ? "!bg-[#2563EB] !text-white !border-[#2563EB]" : ""}`}>Toutes</button>
          {topCities.map(c => <button key={c} onClick={() => onCity(c)} className={`chip-toggle ${city === c ? "!bg-[#2563EB] !text-white !border-[#2563EB]" : ""}`}>{c}</button>)}
        </div>
        <select aria-label="Toutes les villes" value={city} onChange={e => onCity(e.target.value)} className="input mt-2 !py-2 text-sm">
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
        <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">Mode de travail</p>
        <div className="flex flex-wrap gap-1.5">
          {MODES.map(mo => <button key={mo} onClick={() => { setMode(mode === mo ? "" : mo); setPage(1); }} className={`chip-toggle ${mode === mo ? "!bg-[#2563EB] !text-white !border-[#2563EB]" : ""}`}>{mo}</button>)}
        </div>
      </div>
      <div className="rounded-2xl bg-blue-50 border border-blue-100 p-4">
        <p className="text-sm font-extrabold text-slate-800">Vous recrutez plutôt ?</p>
        <p className="text-xs text-slate-600 mt-1">Publiez une mission gratuitement et recevez des candidatures d'agents qualifiés.</p>
        <Link href="/inscription?role=company" className="btn btn-p !py-2 text-sm mt-3 w-full">Publier une mission</Link>
      </div>
    </div>
  );

  return (
    <div className="container-x py-8 lg:py-12">
      <header className="max-w-3xl">
        <p className="eyebrow">Missions commerciales</p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-2">Des missions près de chez vous.</h1>
        <p className="text-slate-600 mt-3 text-[15px] leading-relaxed">
          {db ? all.length : "…"} mission(s) active(s) au Maroc. Postuler est gratuit : vous touchez <b>7 % du montant confirmé</b> après chaque vente, l'entreprise paie la commission de 10 %.
        </p>
      </header>

      {/* Barre de recherche */}
      <div className="card p-3 mt-7 flex flex-col lg:flex-row gap-2 lg:items-center">
        <div className="relative flex-1">
          <Search size={18} className="absolute start-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={q} onChange={e => { setQ(e.target.value); setPage(1); }} placeholder="Poste, secteur, entreprise, ville…" aria-label="Rechercher une mission" className="input !border-0 !bg-slate-50 !ps-11 !py-3" />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <select aria-label="Ville" value={city} onChange={e => onCity(e.target.value)} className="input !py-3 text-sm min-w-0 sm:flex-1">
            <option value="">Ville (toutes)</option>{cities.map(c => <option key={c}>{c}</option>)}
          </select>
          <select aria-label="Trier" value={sort} onChange={e => setSort(e.target.value)} className="input !py-3 text-sm min-w-0 sm:flex-1">
            <option value="recent">Récentes</option><option value="az">Titre A → Z</option><option value="city">Ville A → Z</option><option value="sector">Secteur A → Z</option>
          </select>
          <button onClick={() => setShowFilters(v => !v)} aria-expanded={showFilters} aria-controls="filtres-missions" className="btn btn-o !py-3 text-sm lg:hidden col-span-2 sm:col-auto"><SlidersHorizontal size={16} />{showFilters ? "Masquer les filtres" : "Filtres"}{activeFilters > 0 && ` (${activeFilters})`}</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-3" aria-label="Villes populaires">
        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 self-center me-1 inline-flex items-center gap-1"><MapPin size={13} />Populaire</span>
        {topCities.map(c => <Link key={c} href={`/missions?city=${encodeURIComponent(c)}`} className={`chip-toggle ${city === c ? "!bg-[#2563EB] !text-white !border-[#2563EB]" : ""}`}>{c}</Link>)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-7 mt-8 items-start">
        <aside id="filtres-missions" className={`${showFilters ? "" : "hidden"} lg:block card p-5 lg:sticky lg:top-24 scroll-mt-24`}>{FilterPanel}</aside>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-extrabold">{list.length} mission(s){q && <> pour « {q} »</>}</p>
            {(city || sector || mode || q) && <button onClick={clear} className="chip-toggle inline-flex items-center gap-1"><X size={12} />Effacer les filtres</button>}
            {error && <span className="badge badge-red">Connexion interrompue</span>}
          </div>

          {!db && !error && <div className="mt-4"><SkeletonCards n={6} /></div>}
          {error && <div className="card p-8 mt-4 text-center"><p className="font-bold">Impossible de charger les missions.</p><button onClick={retry} className="btn btn-p mt-4">Réessayer</button></div>}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">
            {list.slice((cur - 1) * PER, cur * PER).map(m => <MissionCard key={m.id} m={m} />)}
          </div>

          {db && list.length === 0 && (
            <div className="card p-10 mt-4 text-center">
              <span className="w-12 h-12 rounded-2xl bg-blue-50 text-[#2563EB] grid place-items-center mx-auto"><Search size={22} /></span>
              <p className="font-extrabold text-lg mt-3">Aucune mission pour cette recherche</p>
              <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">Essayez une autre ville ou un autre secteur — de nouvelles missions sont publiées chaque semaine.</p>
              <div className="flex gap-2 justify-center mt-4 flex-wrap">
                <button onClick={clear} className="btn btn-o !py-2 text-sm">Réinitialiser les filtres</button>
                <Link href="/inscription?role=rep" className="btn btn-p !py-2 text-sm">Créer mon profil agent</Link>
              </div>
            </div>
          )}

          {list.length > PER && <Pager page={cur} pages={pages} setPage={setPage} />}

          {list.length > 0 && (
            <div className="card p-6 mt-8 flex flex-wrap items-center gap-4 !bg-[#0A1128] !border-[#0A1128] text-white">
              <Sparkles size={22} className="text-emerald-300" />
              <p className="font-bold flex-1 min-w-56">Complétez votre profil pour recevoir des missions qui vous correspondent vraiment.</p>
              <Link href="/inscription?role=rep" className="btn btn-white !py-2 text-sm">Créer mon profil gratuit <ArrowRight size={15} /></Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
