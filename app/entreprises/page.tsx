"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight, Building2, Car, Cpu, GraduationCap, House, Package, Phone,
  Search, ShoppingBag, Sparkles, Truck, Users,
} from "lucide-react";
import { useDB, CompanyCard, Empty, Pager, Skeleton } from "@/components/ui";
import { MOROCCAN_CITIES } from "@/lib/store";
import type { User } from "@/lib/store";

const PER_PAGE = 9;
const CATEGORIES = [
  { name: "Distribution", icon: Package, terms: ["distribution", "distributeur", "grossiste"] },
  { name: "Immobilier", icon: House, terms: ["immobilier", "immobilière", "immobiliere"] },
  { name: "Technologie", icon: Cpu, terms: ["technologie", "tech", "logiciel", "informatique"] },
  { name: "Télécommunications", icon: Phone, terms: ["télécom", "telecom", "communication", "internet"] },
  { name: "Automobile", icon: Car, terms: ["automobile", "auto", "véhicule", "vehicule"] },
  { name: "Formation", icon: GraduationCap, terms: ["formation", "éducation", "education", "enseignement"] },
  { name: "Services", icon: Sparkles, terms: ["service", "b2b", "conseil"] },
  { name: "Agroalimentaire", icon: Package, terms: ["agroalimentaire", "agricole", "alimentaire", "agro"] },
  { name: "Commerce", icon: ShoppingBag, terms: ["commerce", "e-commerce", "retail", "vente"] },
  { name: "Logistique", icon: Truck, terms: ["logistique", "transport", "supply"] },
] as const;

function companyMatchesCategory(company: User, category: (typeof CATEGORIES)[number]) {
  const searchable = `${company.sector} ${company.bio} ${company.products}`.toLocaleLowerCase("fr");
  return category.terms.some(term => searchable.includes(term));
}

export default function EntreprisesPage() {
  const { db, error, retry } = useDB();
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [sector, setSector] = useState("");
  const [category, setCategory] = useState("");
  const [activity, setActivity] = useState("all");
  const [sort, setSort] = useState("name");
  const [page, setPage] = useState(1);

  const companies = useMemo(() => (db?.users ?? []).filter(user => user.role === "company"), [db]);
  const publishedByCompany = useMemo(() => {
    const counts = new Map<string, number>();
    for (const mission of db?.missions ?? []) {
      if ((mission.status ?? "publiée") === "publiée") {
        counts.set(mission.companyId, (counts.get(mission.companyId) ?? 0) + 1);
      }
    }
    return counts;
  }, [db]);
  const cities = [...new Set([...MOROCCAN_CITIES, ...companies.map(company => company.city)])];
  const sectors = [...new Set(companies.map(company => company.sector).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const selectedCategory = CATEGORIES.find(item => item.name === category);

  const categoryCounts = CATEGORIES.map(item => ({
    ...item,
    count: companies.filter(company => companyMatchesCategory(company, item)).length,
  }));
  const filtered = companies.filter(company => {
    const searchable = `${company.name} ${company.sector} ${company.city} ${company.bio} ${company.products}`.toLocaleLowerCase("fr");
    const count = publishedByCompany.get(company.id) ?? 0;
    return (!query || searchable.includes(query.toLocaleLowerCase("fr")))
      && (!city || company.city === city)
      && (!sector || company.sector === sector)
      && (!category || (!!selectedCategory && companyMatchesCategory(company, selectedCategory)))
      && (activity === "all" || (activity === "active" && count > 0) || (activity === "inactive" && count === 0)
        || (activity === "verified" && company.verificationStatus === "verified"));
  });
  const list = [...filtered].sort((a, b) => {
    if (sort === "missions") return (publishedByCompany.get(b.id) ?? 0) - (publishedByCompany.get(a.id) ?? 0) || a.name.localeCompare(b.name);
    if (sort === "city") return a.city.localeCompare(b.city) || a.name.localeCompare(b.name);
    return a.name.localeCompare(b.name);
  });
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const currentPage = Math.min(page, pages);
  const clearFilters = () => {
    setQueryInput(""); setQuery(""); setCity(""); setSector(""); setCategory(""); setActivity("all"); setSort("name"); setPage(1);
  };
  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setQuery(queryInput.trim());
    setPage(1);
    document.getElementById("companies-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!db && !error) {
    return <div className="max-w-7xl mx-auto px-4 py-10"><div className="listing-hero p-7 sm:p-10">
      <p className="section-eyebrow">Réseau Sellink · Maroc</p><h1 className="text-3xl sm:text-5xl font-extrabold mt-3">Découvrez les entreprises qui recrutent des agents commerciaux.</h1>
      <p className="text-gray-600 mt-3 max-w-2xl">Explorez les entreprises marocaines, découvrez leurs activités et trouvez de nouvelles opportunités de collaboration.</p>
    </div><Skeleton/></div>;
  }
  if (error || !db) {
    return <div className="max-w-3xl mx-auto px-4 py-14"><div className="card p-9 text-center" role="alert">
      <Building2 className="mx-auto text-emerald-800" size={34}/><h1 className="text-xl font-extrabold mt-3">Impossible de charger les entreprises.</h1>
      <p className="text-gray-500 mt-2">Réessayez dans quelques instants.</p><button onClick={retry} className="btn btn-p mt-5">Réessayer</button>
    </div></div>;
  }

  const previewCompanies = [...companies].sort((a, b) => Number(!!a.demo) - Number(!!b.demo)).slice(0, 2);
  const hasFilters = !!(query || queryInput || city || sector || category || activity !== "all");

  return <div>
    <section className="hero-surface text-white">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:py-16 lg:py-20 grid lg:grid-cols-[1.1fr_.9fr] gap-10 items-center">
        <div>
          <p className="hero-eyebrow inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"><Building2 size={14}/> Réseau Sellink · Maroc</p>
          <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-extrabold leading-tight tracking-tight mt-5">Découvrez les entreprises qui recrutent des agents commerciaux.</h1>
          <p className="text-gray-300 text-base sm:text-lg leading-relaxed mt-5 max-w-2xl">Explorez les entreprises marocaines, découvrez leurs activités et trouvez de nouvelles opportunités de collaboration.</p>
          <div className="flex flex-wrap gap-3 mt-6">
            <a href="#companies-results" className="btn btn-p !bg-emerald-600 hover:!bg-emerald-700">Parcourir les entreprises <ArrowRight size={16}/></a>
            <Link href="/missions" className="btn bg-white/10 border border-white/20 text-white hover:bg-white/15">Voir les missions</Link>
          </div>
          <form onSubmit={submitSearch} className="grid gap-2 mt-8 rounded-2xl bg-white p-3 sm:grid-cols-[1.2fr_1fr_1fr_auto] shadow-2xl" role="search" aria-label="Rechercher une entreprise">
            <label className="flex min-w-0 items-center gap-2 px-2">
              <Search size={19} className="shrink-0 text-gray-400"/>
              <input value={queryInput} onChange={event=>setQueryInput(event.target.value)} placeholder="Nom de l’entreprise" aria-label="Nom de l’entreprise" className="w-full min-w-0 py-2 text-sm text-gray-900 outline-none"/>
            </label>
            <select className="input !py-2 text-sm" aria-label="Ville" value={city} onChange={event=>{setCity(event.target.value);setPage(1);}}>
              <option value="">Toutes les villes</option>{cities.map(item=><option key={item}>{item}</option>)}
            </select>
            <select className="input !py-2 text-sm" aria-label="Secteur" value={sector} onChange={event=>{setSector(event.target.value);setCategory("");setPage(1);}}>
              <option value="">Tous les secteurs</option>{sectors.map(item=><option key={item}>{item}</option>)}
            </select>
            <button type="submit" className="btn btn-p !py-2.5"><Search size={16}/> Rechercher</button>
          </form>
        </div>

        <div className="relative min-w-0 lg:ps-5" aria-label="Aperçu des entreprises Sellink">
          <div className="green-panel rounded-3xl p-5 sm:p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3"><div><p className="text-xs uppercase tracking-widest text-emerald-200">Explorer le réseau</p><h2 className="text-xl font-extrabold mt-1">Des partenaires, près de vous.</h2></div>
              <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-100">{companies.length} entreprise{companies.length===1?"":"s"}</span></div>
            <div className="space-y-3 mt-5">
              {previewCompanies.map(company=><Link key={company.id} href={`/entreprises/${company.id}`} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 hover:bg-white/10 transition">
                <span className="avatar-mark company-mark w-11 h-11 rounded-xl">{company.name.charAt(0)}</span>
                <span className="min-w-0 flex-1"><span className="flex items-center gap-2 font-semibold">{company.name}{company.demo&&<span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">démo</span>}</span>
                  <span className="block text-sm text-gray-300 mt-1">{company.sector} · {company.city}</span></span><ArrowRight size={16} className="shrink-0 text-emerald-200"/></Link>)}
              {previewCompanies.length===0&&<div className="rounded-2xl border border-dashed border-white/20 p-5 text-sm text-gray-300">Les profils des entreprises s’afficheront ici dès leur inscription.</div>}
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="rounded-xl bg-white/5 p-3"><p className="text-xs text-gray-300">Missions actives</p><p className="text-xl font-bold mt-1">{[...publishedByCompany.values()].reduce((sum,count)=>sum+count,0)}</p></div>
              <div className="rounded-xl bg-white/5 p-3"><p className="text-xs text-gray-300">Villes couvertes</p><p className="text-xl font-bold mt-1">{new Set(companies.map(company=>company.city)).size}</p></div>
            </div>
            <p className="text-[11px] text-gray-400 mt-3">Comptages calculés depuis les profils et missions actuellement disponibles.</p>
          </div>
        </div>
      </div>
    </section>

    <section className="max-w-7xl mx-auto px-4 py-12 sm:py-14" aria-labelledby="industry-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="section-eyebrow">Découverte par secteur</p><h2 id="industry-title" className="text-2xl sm:text-3xl font-extrabold mt-2">Explorer les industries</h2>
          <p className="text-gray-500 mt-2">Choisissez un secteur pour affiner les entreprises affichées.</p></div>
        {category&&<button onClick={()=>{setCategory("");setPage(1);}} className="text-sm font-semibold text-emerald-800">Effacer le secteur</button>}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-6">
        {categoryCounts.map(({name,icon:Icon,count})=><button key={name} onClick={()=>{setCategory(category===name?"":name);setSector("");setPage(1);}}
          aria-pressed={category===name} className={`card p-4 text-start hover:-translate-y-0.5 ${category===name?"!border-emerald-700 !bg-emerald-50":""}`}>
          <span className="avatar-mark w-9 h-9 rounded-xl"><Icon size={18}/></span><span className="block font-bold text-sm mt-3">{name}</span>
          {count>0&&<span className="block text-xs text-gray-500 mt-1">{count} entreprise{count===1?"":"s"}</span>}
        </button>)}
      </div>
    </section>

    <section id="companies-results" className="soft-section scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="section-eyebrow">Le réseau</p><h2 className="text-2xl sm:text-3xl font-extrabold mt-2">Entreprises à découvrir</h2>
            <p className="text-gray-600 mt-2">{list.length} résultat{list.length===1?"":"s"} · Profils de démonstration identifiés</p></div>
          <div className="flex items-center gap-2 text-sm text-gray-500"><Users size={17}/>{companies.length} profil{companies.length===1?"":"s"} au total</div>
        </div>

        <div className="filter-panel p-4 sm:p-5 mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="sm:col-span-2 lg:col-span-1">Rechercher
            <div className="relative mt-1"><Search className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400" size={17}/>
              <input className="input ps-10" placeholder="Nom, activité, produit…" value={queryInput} onChange={event=>setQueryInput(event.target.value)}
                onKeyDown={event=>{if(event.key==="Enter"){event.preventDefault();setQuery(queryInput.trim());setPage(1);}}}/></div>
          </label>
          <label>Ville<select className="input mt-1" value={city} onChange={event=>{setCity(event.target.value);setPage(1);}}><option value="">Toutes les villes</option>{cities.map(item=><option key={item}>{item}</option>)}</select></label>
          <label>Industrie<select className="input mt-1" value={sector} onChange={event=>{setSector(event.target.value);setCategory("");setPage(1);}}><option value="">Tous les secteurs</option>{sectors.map(item=><option key={item}>{item}</option>)}</select></label>
          <label>Activité<select className="input mt-1" value={activity} onChange={event=>{setActivity(event.target.value);setPage(1);}}>
            <option value="all">Toutes les entreprises</option><option value="active">Avec missions actives</option><option value="inactive">Sans mission active</option><option value="verified">Vérifiées uniquement</option></select></label>
          <label className="sm:col-span-2 lg:col-span-2">Trier par<select className="input mt-1" value={sort} onChange={event=>setSort(event.target.value)}>
            <option value="name">Nom · A à Z</option><option value="city">Ville · A à Z</option><option value="missions">Missions actives</option></select></label>
          <div className="sm:col-span-2 flex items-end gap-2">
            <button onClick={()=>{setQuery(queryInput.trim());setPage(1);}} className="btn btn-p flex-1"><Search size={16}/> Appliquer la recherche</button>
            {hasFilters&&<button onClick={clearFilters} className="btn btn-o" aria-label="Effacer tous les filtres">Effacer</button>}
          </div>
        </div>

        {category&&<p className="mt-4 text-sm text-gray-600">Secteur sélectionné : <strong>{category}</strong></p>}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {list.slice((currentPage-1)*PER_PAGE,currentPage*PER_PAGE).map(company=><CompanyCard key={company.id} u={company} missionCount={publishedByCompany.get(company.id)??0}/>)}
        </div>
        {list.length===0&&<div className="card mt-6 p-8 sm:p-12 text-center">
          <span className="avatar-mark mx-auto w-14 h-14 rounded-2xl"><Building2 size={26}/></span>
          <h3 className="text-xl font-extrabold mt-4">Aucune entreprise ne correspond à ces filtres.</h3>
          <p className="text-gray-500 mt-2 max-w-xl mx-auto">Modifiez votre recherche ou effacez les filtres. Vous pouvez aussi rejoindre Sellink pour publier votre entreprise.</p>
          <div className="flex flex-wrap justify-center gap-3 mt-5">
            {hasFilters&&<button onClick={clearFilters} className="btn btn-o">Réinitialiser les filtres</button>}
            <Link href="/inscription?role=company" className="btn btn-p">Inscrire mon entreprise</Link>
          </div>
        </div>}
        <Pager page={currentPage} pages={pages} setPage={setPage}/>
      </div>
    </section>

    <section className="max-w-7xl mx-auto px-4 py-12 grid lg:grid-cols-2 gap-5">
      <article className="card p-6 sm:p-8">
        <span className="avatar-mark w-11 h-11 rounded-xl"><Users size={21}/></span>
        <h2 className="text-xl font-extrabold mt-4">Indépendant, mais jamais sans opportunités.</h2>
        <p className="text-gray-600 mt-2">Découvrez des produits, choisissez les missions qui vous intéressent et développez votre expérience commerciale en toute indépendance.</p>
        <p className="text-sm text-gray-500 mt-3">Suivez vos candidatures et vos commissions depuis votre espace agent.</p>
        <Link href="/missions" className="btn btn-p mt-5">Découvrir les missions <ArrowRight size={16}/></Link>
      </article>
      <article className="green-panel rounded-3xl p-6 sm:p-8 text-white">
        <span className="inline-grid place-items-center rounded-xl bg-white/10 w-11 h-11"><Building2 size={21}/></span>
        <h2 className="text-xl font-extrabold mt-4">Vous représentez une entreprise ?</h2>
        <p className="text-gray-300 mt-2">Rejoignez Sellink et développez votre réseau commercial grâce à des agents indépendants.</p>
        <Link href="/inscription?role=company" className="btn btn-p !bg-emerald-600 hover:!bg-emerald-700 mt-5">Inscrire mon entreprise <ArrowRight size={16}/></Link>
      </article>
    </section>
  </div>;
}
