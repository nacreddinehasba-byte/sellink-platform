"use client";
import { useState } from "react";
import Link from "next/link";
import { Check, ArrowRight, BadgePercent, Building2, UserRound, Calculator, ShieldCheck } from "lucide-react";
import { fmtMAD } from "@/lib/store";

const company = ["Inscription gratuite", "Publication de missions illimitée", "Candidatures et messagerie incluses", "Tableau de bord et analytics", "Export CSV de vos données", "Médiation des litiges par Sellink"];
const rep = ["Inscription et profil gratuits", "Candidatures illimitées", "Missions recommandées selon votre profil", "Suivi des ventes et commissions", "Notifications et messagerie", "Aucune exclusivité, plusieurs entreprises"];

export default function Page() {
  const [amount, setAmount] = useState(20000);
  const rep7 = amount * 0.07, sell3 = amount * 0.03, total = amount * 0.1;

  return (
    <div className="container-x py-10 lg:py-16">
      <header className="max-w-3xl">
        <p className="eyebrow">Tarifs transparents</p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-2">0 MAD pour commencer. 10 % après une vente confirmée.</h1>
        <p className="text-slate-600 mt-3 text-[15px] leading-relaxed">Pas d'abonnement, pas de frais fixes, pas de commission sur les candidatures. Sellink ne détient pas les fonds : l'entreprise paie par virement sous 15 jours après confirmation de la vente.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-9">
        <article className="card p-7 sm:p-8 relative overflow-hidden">
          <span className="absolute top-6 end-6 badge badge-blue">Le plus choisi</span>
          <span className="w-11 h-11 rounded-2xl bg-blue-50 text-[#2563EB] grid place-items-center"><Building2 size={20} /></span>
          <h2 className="text-xl font-extrabold mt-4">Entreprise</h2>
          <p className="text-sm text-slate-500 mt-1">Recrutez, pilotez et payez au résultat.</p>
          <p className="text-4xl font-extrabold mt-5">0 <span className="text-lg font-bold text-slate-500">MAD / mois</span></p>
          <p className="text-sm text-slate-500 mt-1">+ 10 % de commission sur chaque vente confirmée</p>
          <Link href="/inscription?role=company" className="btn btn-p w-full mt-5">Créer un compte entreprise <ArrowRight size={16} /></Link>
          <ul className="mt-6 space-y-2.5 text-sm text-slate-700">{company.map(x => <li key={x} className="flex gap-2.5"><Check size={17} className="text-emerald-500 shrink-0" />{x}</li>)}</ul>
        </article>

        <article className="card p-7 sm:p-8">
          <span className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 grid place-items-center"><UserRound size={20} /></span>
          <h2 className="text-xl font-extrabold mt-4">Commercial indépendant</h2>
          <p className="text-sm text-slate-500 mt-1">Des missions, des commissions, zéro frais.</p>
          <p className="text-4xl font-extrabold mt-5">0 <span className="text-lg font-bold text-slate-500">MAD / mois</span></p>
          <p className="text-sm text-slate-500 mt-1">Vous touchez 7 % de chaque vente confirmée</p>
          <Link href="/inscription?role=rep" className="btn btn-dark w-full mt-5">Créer mon profil commercial <ArrowRight size={16} /></Link>
          <ul className="mt-6 space-y-2.5 text-sm text-slate-700">{rep.map(x => <li key={x} className="flex gap-2.5"><Check size={17} className="text-emerald-500 shrink-0" />{x}</li>)}</ul>
        </article>
      </div>

      {/* Simulateur */}
      <section className="card p-7 sm:p-9 mt-6" aria-labelledby="calc-h">
        <div className="flex flex-wrap items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-blue-50 text-[#2563EB] grid place-items-center"><Calculator size={20} /></span>
          <div><h2 id="calc-h" className="text-xl font-extrabold">Calculez votre commission</h2><p className="text-sm text-slate-500">Exemple illustratif, pas une garantie de revenu.</p></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-7 mt-6 items-center">
          <div>
            <label htmlFor="sale" className="text-sm font-bold text-slate-600">Montant d'une vente confirmée</label>
            <div className="flex items-center gap-4 mt-3">
              <input id="sale" type="range" min={1000} max={200000} step={1000} value={amount} onChange={e => setAmount(Number(e.target.value))} className="flex-1 accent-[#2563EB]" />
              <input type="number" min={0} value={amount} onChange={e => setAmount(Math.max(0, Number(e.target.value)))} aria-label="Montant en MAD" className="input !w-32 !py-2 text-sm font-extrabold" />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {[5000, 10000, 20000, 50000].map(v => <button key={v} onClick={() => setAmount(v)} className={`chip-toggle ${amount === v ? "!bg-[#2563EB] !text-white !border-[#2563EB]" : ""}`}>{fmtMAD(v)}</button>)}
            </div>
          </div>
          <div className="rounded-3xl bg-[#0A1128] text-white p-6">
            <p className="text-xs font-extrabold uppercase tracking-wider text-blue-200">Total commission 10 %</p>
            <p className="text-3xl font-extrabold mt-1">{fmtMAD(total)}</p>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between border-t border-white/10 pt-2"><span className="text-blue-100">Commercial (7 %)</span><b className="text-emerald-300">{fmtMAD(rep7)}</b></div>
              <div className="flex justify-between"><span className="text-blue-100">Sellink (3 %)</span><b className="text-blue-200">{fmtMAD(sell3)}</b></div>
              <div className="flex justify-between"><span className="text-blue-100">Payé par</span><b>l'entreprise</b></div>
            </div>
          </div>
        </div>
      </section>

      {/* Règles */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        {[
          { icon: BadgePercent, t: "Aucun frais caché", d: "0 MAD à l'inscription, 0 MAD par candidature. La seule somme due est la commission de 10 % après une vente confirmée, hors livraison et taxes." },
          { icon: ShieldCheck, t: "Paiement vérifié", d: "L'entreprise déclare le virement, le commercial confirme la réception. Une commission n'est « payée » qu'après confirmation des deux parties." },
          { icon: ArrowRight, t: "Annulation simple", d: "Retour client sous 14 jours : commission annulée. Au-delà, médiation Sellink sous 10 jours ouvrés avec les preuves des deux parties." },
          { icon: ShieldCheck, t: "Paiement à la livraison (COD)", d: "Le client peut payer l'entreprise en espèces à la livraison. Le COD ne change pas la commission : après paiement du client et confirmation, l'entreprise verse 10 % par virement sous 15 jours. Sellink ne collecte pas l'argent du COD." },
        ].map(({ icon: Icon, t, d }) => <div key={t} className="card p-6"><span className="w-10 h-10 rounded-2xl bg-slate-100 grid place-items-center text-[#2563EB]"><Icon size={18} /></span><h3 className="font-extrabold mt-3">{t}</h3><p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{d}</p></div>)}
      </section>

      <div className="card p-6 mt-6 flex flex-wrap items-center gap-4">
        <p className="font-bold flex-1 min-w-56">Une question sur la facturation, la TVA ou un cas particulier ?</p>
        <Link href="/paiement" className="btn btn-o !py-2 text-sm">Comprendre le paiement</Link>
        <Link href="/contact" className="btn btn-p !py-2 text-sm">Nous contacter</Link>
      </div>
      <p className="text-xs text-slate-500 mt-4">Montants en dirhams (MAD), fuseau de référence Casablanca (GMT+1). Quand la TVA marocaine de 20 % s'applique à la facturation du service Sellink, elle est indiquée sur la facture.</p>
    </div>
  );
}
