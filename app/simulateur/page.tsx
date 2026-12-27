"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, Calculator, UserRound } from "lucide-react";
import { commission } from "@/lib/commission";
import { fmtMAD } from "@/lib/store";
import { useLocale } from "@/components/ui";

const T = {
  fr: { h: "Simulateur revenu & coût", s: "Commercial : votre part. Entreprise : commission seulement après vente confirmée, contre le coût fixe d'un recrutement. Hypothèses étiquetées, aucun chiffre inventé présenté comme réel.", rep: "Je suis commercial", co: "Je suis une entreprise", price: "Prix moyen d'une vente (MAD)", volume: "Ventes confirmées par mois (hypothèse)", salary: "Salaire mensuel envisagé (MAD, hypothèse)", charges: "Charges patronales estimées (%) — hypothèse à ajuster", fixed: "Coût fixe mensuel estimé (salaire + charges)", sellink: "Coût Sellink pour le même volume (commission + TVA sur la part Sellink)", gain: "Votre revenu mensuel estimé ", ca: "Chiffre d'affaires généré", note: "Estimation seulement : le revenu réel dépend des ventes confirmées. Sellink ne détient pas les fonds ; virement sous 15 jours après confirmation.", ctaRep: "Voir les missions", ctaCo: "Publier une mission gratuite" },
  en: { h: "Income & cost simulator", s: "Rep: your votre part share. Company: la commission only after a confirmed sale, vs the fixed cost of hiring. Assumptions labelled, nothing invented presented as real.", rep: "I am a sales rep", co: "I am a company", price: "Average sale price (MAD)", volume: "Confirmed sales per month (assumption)", salary: "Planned monthly salary (MAD, assumption)", charges: "Estimated employer charges (%) — adjust the assumption", fixed: "Estimated fixed monthly cost (salary + charges)", sellink: "Sellink cost for the same volume (la commission + VAT on the la part Sellink)", gain: "Your estimated monthly income ", ca: "Revenue generated", note: "Estimate only: real income depends on confirmed sales. Sellink never holds funds; transfer within 15 days of confirmation.", ctaRep: "Browse missions", ctaCo: "Publish a free mission" },
  ar: { h: "محاكاة الدخل والتكلفة", s: "التجاري: حصتك حصتك. الشركة: العمولة فقط بعد بيع مؤكد، مقابل التكلفة الثابتة للتوظيف. الفرضيات موسومة، ولا رقم مختلق يُقدَّم كحقيقة.", rep: "أنا تجاري", co: "أنا شركة", price: "متوسط ثمن البيع (درهم)", volume: "المبيعات المؤكدة شهريا (فرضية)", salary: "الراتب الشهري المتوقع (درهم، فرضية)", charges: "الأعباء التقديرية (٪) — عدّل الفرضية", fixed: "التكلفة الثابتة الشهرية التقديرية", sellink: "تكلفة Sellink لنفس الحجم (العمولة + TVA على حصة Sellink)", gain: "دخلك الشهري التقديري (حصتك)", ca: "رقم المعاملات", note: "تقدير فقط: الدخل الحقيقي يعتمد على المبيعات المؤكدة. Sellink لا يحتفظ بالأموال؛ التحويل خلال 15 يوما بعد التأكيد.", ctaRep: "تصفح المهام", ctaCo: "انشر مهمة مجانا" },
} as const;

export default function Page() {
  const { loc } = useLocale();
  const t = T[loc];
  const [mode, setMode] = useState<"rep" | "company">("rep");
  const [price, setPrice] = useState(1000);
  const [volume, setVolume] = useState(20);
  const [salary, setSalary] = useState(6000);
  const [charges, setCharges] = useState(25);

  const ca = Math.max(0, price) * Math.max(0, volume);
  const c = commission(ca);
  const sellinkCost = c.total + Math.round(c.platform * 0.2 * 100) / 100;
  const fixedCost = Math.max(0, salary) * (1 + Math.max(0, charges) / 100);

  const num = (label: string, value: number, set: (n: number) => void, min = 0) => (
    <label className="text-sm font-semibold block">{label}
      <input type="number" min={min} className="input mt-1.5" value={value}
        onChange={e => set(Number(e.target.value))} />
    </label>
  );

  return (
    <div className="container-x py-10 lg:py-14">
      <header className="max-w-3xl">
        <p className="eyebrow"><Calculator size={14} className="inline -mt-0.5" /> Simulateur</p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-2">{t.h}</h1>
        <p className="text-slate-600 mt-3 leading-relaxed">{t.s}</p>
      </header>

      <div className="flex flex-wrap gap-2 mt-8" role="tablist" aria-label="Mode du simulateur">
        <button role="tab" aria-selected={mode === "rep"} onClick={() => setMode("rep")}
          className={`btn min-h-11 ${mode === "rep" ? "btn-p" : "btn-o"}`}><UserRound size={16} /> {t.rep}</button>
        <button role="tab" aria-selected={mode === "company"} onClick={() => setMode("company")}
          className={`btn min-h-11 ${mode === "company" ? "btn-p" : "btn-o"}`}><Building2 size={16} /> {t.co}</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-6 items-start">
        <section className="card p-6 grid grid-cols-1 sm:grid-cols-2 gap-4" aria-label="Hypothèses">
          {num(t.price, price, setPrice)}
          {num(t.volume, volume, setVolume)}
          {mode === "company" && num(t.salary, salary, setSalary)}
          {mode === "company" && num(t.charges, charges, setCharges)}
        </section>

        <section className="card p-6 !bg-[#0B2E2A] !border-[#0B2E2A] text-white" aria-live="polite">
          <p className="text-sm font-bold text-slate-300">{t.ca} : {fmtMAD(ca)}</p>
          {mode === "rep" ? (
            <>
              <p className="text-sm text-slate-300 mt-4">{t.gain}</p>
              <p className="text-4xl sm:text-5xl font-extrabold text-[#BEF264] mt-1">{fmtMAD(c.rep)}</p>
              <p className="text-sm text-slate-300 mt-3">Votre part × {fmtMAD(ca)} · l&apos;entreprise paie {fmtMAD(sellinkCost)} au total (commission + TVA sur la part Sellink).</p>
              <Link href="/missions" className="btn btn-p mt-6">{t.ctaRep} <ArrowRight size={15} /></Link>
            </>
          ) : (
            <>
              <p className="text-sm text-slate-300 mt-4">{t.sellink}</p>
              <p className="text-4xl sm:text-5xl font-extrabold text-[#BEF264] mt-1">{fmtMAD(sellinkCost)}</p>
              <p className="text-sm text-slate-300 mt-3">{t.fixed} : <b className="text-white">{fmtMAD(fixedCost)}</b> — payé même sans aucune vente.</p>
              <p className="text-sm text-slate-300 mt-2">Avec Sellink : 0 MAD si rien ne se vend, {fmtMAD(c.rep)} pour le commercial et {fmtMAD(c.platform)} (+ TVA) pour Sellink quand ça vend.</p>
              <Link href="/dashboard#publier" className="btn btn-p mt-6">{t.ctaCo} <ArrowRight size={15} /></Link>
            </>
          )}
          <p className="text-xs text-slate-400 mt-5 leading-relaxed">{t.note}</p>
        </section>
      </div>
    </div>
  );
}
