"use client";
import { useState } from "react";
import Link from "next/link";
import { Check, ArrowRight, BadgePercent, Building2, UserRound, Calculator, ShieldCheck } from "lucide-react";
import { fmtMAD } from "@/lib/store";
import { useLocale } from "@/components/ui";
import { t } from "@/lib/i18n";

const COMPANY_KEYS = ["co1", "co2", "co3", "co4", "co5", "co6"] as const;
const REP_KEYS = ["rep1", "rep2", "rep3", "rep4", "rep5", "rep6"] as const;

export default function Page() {
  const { loc } = useLocale();
  const tr = (k: Parameters<typeof t>[1]) => t(loc, k);
  const [amount, setAmount] = useState(20000);
  const rep7 = amount * 0.07, sell3 = amount * 0.03, total = amount * 0.1;

  return (
    <div className="container-x py-10 lg:py-16">
      <header className="max-w-3xl">
        <p className="eyebrow">{tr("pricingPage.eyebrow")}</p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-2">{tr("pricingPage.title")}</h1>
        <p className="text-slate-600 mt-3 text-[15px] leading-relaxed">{tr("pricingPage.subtitle")}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-9">
        <article className="card p-7 sm:p-8 relative overflow-hidden">
          <span className="absolute top-6 end-6 badge badge-blue">{tr("pricingPage.popular")}</span>
          <span className="w-11 h-11 rounded-2xl bg-blue-50 text-[#2563EB] grid place-items-center"><Building2 size={20} /></span>
          <h2 className="text-xl font-extrabold mt-4">{tr("pricingPage.company")}</h2>
          <p className="text-sm text-slate-500 mt-1">{tr("pricingPage.companyPitch")}</p>
          <p className="text-4xl font-extrabold mt-5">0 <span className="text-lg font-bold text-slate-500">{tr("pricingPage.perMonth")}</span></p>
          <p className="text-sm text-slate-500 mt-1">{tr("pricingPage.companyFee")}</p>
          <Link href="/inscription?role=company" className="btn btn-p w-full mt-5">{tr("pricingPage.companyCta")} <ArrowRight size={16} /></Link>
          <ul className="mt-6 space-y-2.5 text-sm text-slate-700">{COMPANY_KEYS.map(k => <li key={k} className="flex gap-2.5"><Check size={17} className="text-emerald-500 shrink-0" />{tr(`pricingPage.${k}`)}</li>)}</ul>
        </article>

        <article className="card p-7 sm:p-8">
          <span className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 grid place-items-center"><UserRound size={20} /></span>
          <h2 className="text-xl font-extrabold mt-4">{tr("pricingPage.rep")}</h2>
          <p className="text-sm text-slate-500 mt-1">{tr("pricingPage.repPitch")}</p>
          <p className="text-4xl font-extrabold mt-5">0 <span className="text-lg font-bold text-slate-500">{tr("pricingPage.perMonth")}</span></p>
          <p className="text-sm text-slate-500 mt-1">{tr("pricingPage.repFee")}</p>
          <Link href="/inscription?role=rep" className="btn btn-dark w-full mt-5">{tr("pricingPage.repCta")} <ArrowRight size={16} /></Link>
          <ul className="mt-6 space-y-2.5 text-sm text-slate-700">{REP_KEYS.map(k => <li key={k} className="flex gap-2.5"><Check size={17} className="text-emerald-500 shrink-0" />{tr(`pricingPage.${k}`)}</li>)}</ul>
        </article>
      </div>

      {/* Simulateur */}
      <section className="card p-7 sm:p-9 mt-6" aria-labelledby="calc-h">
        <div className="flex flex-wrap items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-blue-50 text-[#2563EB] grid place-items-center"><Calculator size={20} /></span>
          <div><h2 id="calc-h" className="text-xl font-extrabold">{tr("pricingPage.calcTitle")}</h2><p className="text-sm text-slate-500">{tr("pricingPage.calcNote")}</p></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-7 mt-6 items-center">
          <div>
            <label htmlFor="sale" className="text-sm font-bold text-slate-600">{tr("pricingPage.calcLabel")}</label>
            <div className="flex items-center gap-4 mt-3">
              <input id="sale" type="range" min={1000} max={200000} step={1000} value={amount} onChange={e => setAmount(Number(e.target.value))} className="flex-1 accent-[#2563EB]" />
              <input type="number" min={0} value={amount} onChange={e => setAmount(Math.max(0, Number(e.target.value)))} aria-label={tr("pricingPage.calcAria")} className="input !w-32 !py-2 text-sm font-extrabold" />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {[5000, 10000, 20000, 50000].map(v => <button key={v} onClick={() => setAmount(v)} className={`chip-toggle ${amount === v ? "!bg-[#2563EB] !text-white !border-[#2563EB]" : ""}`}>{fmtMAD(v)}</button>)}
            </div>
          </div>
          <div className="rounded-3xl bg-[#0A1128] text-white p-6">
            <p className="text-xs font-extrabold uppercase tracking-wider text-blue-200">{tr("pricingPage.total")}</p>
            <p className="text-3xl font-extrabold mt-1">{fmtMAD(total)}</p>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between border-t border-white/10 pt-2"><span className="text-blue-100">{tr("pricingPage.repShare")}</span><b className="text-emerald-300">{fmtMAD(rep7)}</b></div>
              <div className="flex justify-between"><span className="text-blue-100">{tr("pricingPage.sellinkShare")}</span><b className="text-blue-200">{fmtMAD(sell3)}</b></div>
              <div className="flex justify-between"><span className="text-blue-100">{tr("pricingPage.paidBy")}</span><b>{tr("pricingPage.paidByCompany")}</b></div>
            </div>
          </div>
        </div>
      </section>

      {/* Règles */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        {[
          { icon: BadgePercent, t: tr("pricingPage.rule1Title"), d: tr("pricingPage.rule1Text") },
          { icon: ShieldCheck, t: tr("pricingPage.rule2Title"), d: tr("pricingPage.rule2Text") },
          { icon: ArrowRight, t: tr("pricingPage.rule3Title"), d: tr("pricingPage.rule3Text") },
        ].map(({ icon: Icon, t, d }) => <div key={t} className="card p-6"><span className="w-10 h-10 rounded-2xl bg-slate-100 grid place-items-center text-[#2563EB]"><Icon size={18} /></span><h3 className="font-extrabold mt-3">{t}</h3><p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{d}</p></div>)}
      </section>

      <div className="card p-6 mt-6 flex flex-wrap items-center gap-4">
        <p className="font-bold flex-1 min-w-56">{tr("pricingPage.questTitle")}</p>
        <Link href="/paiement" className="btn btn-o !py-2 text-sm">{tr("pricingPage.questPayment")}</Link>
        <Link href="/contact" className="btn btn-p !py-2 text-sm">{tr("pricingPage.questContact")}</Link>
      </div>
      <p className="text-xs text-slate-500 mt-4">{tr("pricingPage.vatNote")}</p>
    </div>
  );
}
