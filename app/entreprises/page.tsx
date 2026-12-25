"use client";
import "@/components/marketplace.css";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useDB, useLocale } from "@/components/ui";
import { MkAvatar, MkTrustBadge } from "@/components/mission/mission-card";
import { t } from "@/lib/i18n";
import type { User } from "@/lib/store";
import { Search, Building2, ArrowRight, AlertTriangle, BadgeCheck, Briefcase, MapPin, Package, X } from "lucide-react";

const PER = 9;

export default function Page() {
  const { db, error, retry } = useDB();
  const { loc } = useLocale();
  const tr = (k: Parameters<typeof t>[1]) => t(loc, k);
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [sector, setSector] = useState("");
  const [trust, setTrust] = useState("");
  const [sort, setSort] = useState("name");
  const [page, setPage] = useState(1);

  const all = useMemo(() => (db?.users ?? []).filter(u => u.role === "company"), [db]);
  const cities = useMemo(() => [...new Set(all.map(u => u.city))].sort(), [all]);
  const sectors = useMemo(() => [...new Set(all.map(u => u.sector))].sort(), [all]);
  const missionsOf = (id: string) => (db?.missions ?? []).filter(m => m.companyId === id && (m.status ?? "publiée") === "publiée").length;
  const matchesTrust = (u: User) =>
    !trust
    || (trust === "verified" && !u.demo && u.verificationStatus === "verified")
    || (trust === "demo" && Boolean(u.demo))
    || (trust === "unverified" && !u.demo && u.verificationStatus !== "verified");
  const filtered = all.filter(u =>
    (!city || u.city === city) && (!sector || u.sector === sector) && matchesTrust(u)
    && (u.name + " " + u.city + " " + u.sector + " " + (u.bio ?? "") + " " + (u.products ?? "")).toLowerCase().includes(q.toLowerCase()));
  const list = [...filtered].sort((a, b) =>
    sort === "missions" ? missionsOf(b.id) - missionsOf(a.id) || a.name.localeCompare(b.name)
    : a.name.localeCompare(b.name));
  const pages = Math.max(1, Math.ceil(list.length / PER));
  const cur = Math.min(page, pages);
  const clear = () => { setQ(""); setCity(""); setSector(""); setTrust(""); setPage(1); };
  const pick = (set: (v: string) => void) => (v: string) => { set(v); setPage(1); };

  return (
    <div className="mk">
      <div className="mk-inner">
        <header>
          <p className="mk-eyebrow">{tr("companies.eyebrow")}</p>
          <h1 className="mk-title">{tr("companies.title")}</h1>
          <p className="mk-subtitle">{tr("companies.subtitle")}</p>
          <div className="mk-hero-stats">
            <span className="mk-stat"><span className="mk-dot" /><b>{db ? all.length : "…"}</b> {tr("list.resultsCompanies")}</span>
            <span className="mk-stat"><BadgeCheck size={14} /> {tr("list.verifiedBadgeNote")}</span>
            <span className="mk-stat">{tr("list.demoProfilesNote")}</span>
          </div>
        </header>

        <div className="mk-toolbar" role="search">
          <div className="mk-search">
            <Search size={18} />
            <input value={q} onChange={e => pick(setQ)(e.target.value)} placeholder={tr("list.searchCompany")} aria-label={tr("list.ariaSearchCompany")} className="mk-field" />
          </div>
          <div className="mk-toolbar-selects">
            <select aria-label={tr("list.cityAll")} value={city} onChange={e => pick(setCity)(e.target.value)} className="mk-field">
              <option value="">{tr("list.cityAll")}</option>
              {cities.map(c => <option key={c}>{c}</option>)}
            </select>
            <select aria-label={tr("list.sectorAll")} value={sector} onChange={e => pick(setSector)(e.target.value)} className="mk-field">
              <option value="">{tr("list.sectorAll")}</option>
              {sectors.map(s => <option key={s}>{s}</option>)}
            </select>
            <select aria-label={tr("list.trustStatus")} value={trust} onChange={e => pick(setTrust)(e.target.value)} className="mk-field">
              <option value="">{tr("list.allStatuses")}</option>
              <option value="verified">{tr("list.verifiedF")}</option>
              <option value="unverified">{tr("list.unverifiedF")}</option>
              <option value="demo">{tr("list.demo")}</option>
            </select>
            <select aria-label={tr("list.sort")} value={sort} onChange={e => { setSort(e.target.value); setPage(1); }} className="mk-field">
              <option value="name">{tr("list.nameAz")}</option>
              <option value="missions">{tr("list.openMissionsSort")}</option>
            </select>
          </div>
        </div>

        <div className="mk-results-head" style={{ marginTop: "1.6rem" }}>
          <p className="mk-results-count" aria-live="polite">{list.length} {tr("list.resultsCompanies")}</p>
          {(q || city || sector || trust) && (
            <button type="button" onClick={clear} className="mk-chip"><X size={13} />{tr("list.clearFilters")}</button>
          )}
          {error && db && <span className="mk-badge mk-badge-pending">{tr("list.offline")}</span>}
        </div>

        {!db && !error && (
          <div className="mk-grid" aria-busy="true" aria-label={tr("list.loading")}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="mk-skeleton-card">
                <div className="mk-shimmer" style={{ height: 52, width: 52, borderRadius: 16 }} />
                <div className="mk-shimmer" style={{ height: 20, width: "70%", marginTop: 14 }} />
                <div className="mk-shimmer" style={{ height: 16, width: "100%", marginTop: 12 }} />
                <div className="mk-shimmer" style={{ height: 42, width: "100%", marginTop: 20, borderRadius: 13 }} />
              </div>
            ))}
          </div>
        )}

        {error && !db && (
          <div className="mk-state mk-state-error" role="alert">
            <span className="mk-state-icon"><AlertTriangle size={24} /></span>
            <p className="mk-state-title">{tr("companies.error")}</p>
            <div className="mk-state-actions">
              <button type="button" onClick={retry} className="mk-btn mk-btn-primary">{tr("list.retry")}</button>
            </div>
          </div>
        )}

        {db && list.length > 0 && (
          <div className="mk-grid">
            {list.slice((cur - 1) * PER, cur * PER).map(u => {
              const open = missionsOf(u.id);
              return (
                <article key={u.id} className="mk-card">
                  <div className="mk-company-row" style={{ marginTop: 0 }}>
                    <MkAvatar name={u.name} size={52} square />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <h3 className="mk-card-title" style={{ marginTop: 0, fontSize: "1.02rem" }}>
                        <Link href={`/entreprises/${u.id}`}>{u.name}</Link>
                      </h3>
                      <p style={{ color: "var(--mk-faint)", fontSize: ".82rem", marginTop: ".15rem" }}>{u.sector} · {u.city}</p>
                    </div>
                    <span style={{ flexShrink: 0 }}><MkTrustBadge u={u} feminine /></span>
                  </div>

                  {u.bio && <p className="mk-card-desc">{u.bio}</p>}

                  <div className="mk-meta">
                    <span><MapPin size={14} />{u.city}</span>
                    <span><Building2 size={14} />{u.sector}</span>
                    {u.products && <span><Package size={14} />{u.products}</span>}
                  </div>

                  <div className="mk-card-foot">
                    <div className="mk-commission">
                      <span className="mk-commission-main" style={{ display: "inline-flex", alignItems: "center", gap: ".45rem" }}>
                        <Briefcase size={16} />{open} {tr("companies.openMissions")}
                      </span>
                      <span className="mk-commission-sub">{tr("list.afterConfirmedShort")}</span>
                    </div>
                    <div className="mk-card-actions">
                      <Link href={`/entreprises/${u.id}`} className="mk-btn mk-btn-primary mk-btn-sm">{tr("list.viewProfile")}</Link>
                      <Link href={`/entreprises/${u.id}#missions-entreprise`} className="mk-btn mk-btn-ghost mk-btn-sm">{tr("list.itsMissions")}</Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {db && list.length === 0 && (
          <div className="mk-state">
            <span className="mk-state-icon"><Building2 size={24} /></span>
            <h2>{tr("list.emptyCompanies")}</h2>
            <p>{tr("companies.empty")}</p>
            <div className="mk-state-actions">
              <button type="button" onClick={clear} className="mk-btn mk-btn-ghost">{tr("list.resetFilters")}</button>
              <Link href="/inscription?role=company" className="mk-btn mk-btn-primary">{tr("companies.emptyCta")}</Link>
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

        <div className="mk-cta">
          <Building2 size={24} />
          <p>{tr("companies.cta")}<span>{tr("list.companyCtaNote")}</span></p>
          <Link href="/inscription?role=company" className="mk-btn mk-btn-primary">{tr("companies.ctaButton")} <ArrowRight size={15} /></Link>
        </div>
      </div>
    </div>
  );
}
