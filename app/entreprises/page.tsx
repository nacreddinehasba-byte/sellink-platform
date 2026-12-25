"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useDB, useLocale, Empty, Pager, UserCard, SkeletonCards } from "@/components/ui";
import { t } from "@/lib/i18n";
import { Search, Building2, ArrowRight } from "lucide-react";

const PER = 9;

export default function Page() {
  const { db, error, retry } = useDB();
  const { loc } = useLocale();
  const tr = (k: Parameters<typeof t>[1]) => t(loc, k);
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [sector, setSector] = useState("");
  const [page, setPage] = useState(1);

  const all = useMemo(() => (db?.users ?? []).filter(u => u.role === "company"), [db]);
  const cities = useMemo(() => [...new Set(all.map(u => u.city))].sort(), [all]);
  const sectors = useMemo(() => [...new Set(all.map(u => u.sector))].sort(), [all]);
  const filtered = all.filter(u => (!city || u.city === city) && (!sector || u.sector === sector) && (u.name + " " + u.city + " " + u.sector + " " + (u.bio ?? "")).toLowerCase().includes(q.toLowerCase()));
  const list = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  const pages = Math.max(1, Math.ceil(list.length / PER));
  const cur = Math.min(page, pages);
  const missionsOf = (id: string) => (db?.missions ?? []).filter(m => m.companyId === id && (m.status ?? "publiée") === "publiée").length;

  return (
    <div className="container-x py-8 lg:py-12">
      <header className="max-w-3xl">
        <p className="eyebrow">{tr("companies.eyebrow")}</p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-2">{tr("companies.title")}</h1>
        <p className="text-slate-600 mt-3 text-[15px] leading-relaxed">{db ? all.length : "…"} {tr("list.resultsCompanies")} — {tr("companies.subtitle")}</p>
      </header>

      <div className="card p-3 mt-7 flex flex-col lg:flex-row gap-2">
        <div className="relative flex-1">
          <Search size={18} className="absolute start-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={q} onChange={e => { setQ(e.target.value); setPage(1); }} placeholder={tr("list.searchCompany")} aria-label={tr("list.ariaSearchCompany")} className="input !border-0 !bg-slate-50 !ps-11 !py-3" />
        </div>
        <select aria-label={tr("list.cityAll")} value={city} onChange={e => { setCity(e.target.value); setPage(1); }} className="input !py-3 text-sm min-w-0 lg:w-52"><option value="">{tr("list.cityAll")}</option>{cities.map(c => <option key={c}>{c}</option>)}</select>
        <select aria-label={tr("list.sectorAll")} value={sector} onChange={e => { setSector(e.target.value); setPage(1); }} className="input !py-3 text-sm min-w-0 lg:w-56"><option value="">{tr("list.sectorAll")}</option>{sectors.map(s => <option key={s}>{s}</option>)}</select>
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-6">
        <p className="font-extrabold">{list.length} {tr("list.resultsCompanies")}</p>
        {(q || city || sector) && <button onClick={() => { setQ(""); setCity(""); setSector(""); setPage(1); }} className="chip-toggle">{tr("list.clearFilters")}</button>}
        {error && <span className="badge badge-red">{tr("list.offline")}</span>}
      </div>

      {!db && !error && <div className="mt-4"><SkeletonCards n={6} /></div>}
      {error && <div className="card p-8 mt-4 text-center"><p className="font-bold">{tr("companies.error")}</p><button onClick={retry} className="btn btn-p mt-4">{tr("list.retry")}</button></div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">
        {list.slice((cur - 1) * PER, cur * PER).map(u => (
          <div key={u.id} className="flex flex-col gap-2">
            <UserCard u={u} />
            <p className="text-xs font-bold text-slate-500 px-1 inline-flex items-center gap-1.5"><Building2 size={13} />{missionsOf(u.id)} {tr("companies.openMissions")}</p>
          </div>
        ))}
      </div>

      {db && list.length === 0 && <div className="mt-4"><Empty text={tr("companies.empty")} cta={tr("companies.emptyCta")} href="/inscription?role=company" /></div>}
      {list.length > PER && <Pager page={cur} pages={pages} setPage={setPage} />}

      <div className="card p-6 mt-8 flex flex-wrap items-center gap-4 !bg-[#0A1128] !border-[#0A1128] text-white">
        <Building2 size={22} className="text-emerald-300" />
        <p className="font-bold flex-1 min-w-56">{tr("companies.cta")}</p>
        <Link href="/inscription?role=company" className="btn btn-white !py-2 text-sm">{tr("companies.ctaButton")} <ArrowRight size={15} /></Link>
      </div>
    </div>
  );
}
