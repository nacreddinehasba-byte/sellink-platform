"use client";
import Link from "next/link";
import { useState } from "react";
import "@/components/dashboard.css";
import { useLocale } from "@/components/ui";
import { t, type TranslationKey } from "@/lib/i18n";
import { commission } from "@/lib/commission";
import {
  ArrowRight, Banknote, Calculator, Check, Copy, FileText, Info,
  Receipt, Send, ShieldCheck, Upload, X,
} from "lucide-react";

const MAD = (n: number) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Math.round(n)) + " MAD";

/* Parcours unique : Déclarée → Confirmée → Paiement déclaré → Payée (clés i18n) */
const TIMELINE: [TranslationKey, TranslationKey, TranslationKey, TranslationKey][] = [
  ["pay.t1Title", "pay.t1Who", "pay.t1Delay", "pay.t1Text"],
  ["pay.t2Title", "pay.t2Who", "pay.t2Delay", "pay.t2Text"],
  ["pay.t3Title", "pay.t3Who", "pay.t3Delay", "pay.t3Text"],
  ["pay.t4Title", "pay.t4Who", "pay.t4Delay", "pay.t4Text"],
];

const STATUSES: [TranslationKey, TranslationKey, TranslationKey][] = [
  ["pay.s1", "pay.s1w", "pay.s1t"], ["pay.s2", "pay.s2w", "pay.s2t"],
  ["pay.s3", "pay.s3w", "pay.s3t"], ["pay.s4", "pay.s4w", "pay.s4t"],
  ["pay.s5", "pay.s5w", "pay.s5t"], ["pay.s6", "pay.s6w", "pay.s6t"],
];

const FAQ: [TranslationKey, TranslationKey][] = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(
  i => [`pay.faq${i}q`, `pay.faq${i}a`] as [TranslationKey, TranslationKey]
);

const PRESETS = [2000, 10000, 50000, 100000];
const INVOICE_FIELDS: TranslationKey[] = ["pay.inv1", "pay.inv2", "pay.inv3", "pay.inv4", "pay.inv5", "pay.inv6"];
const PROOFS: { icon: typeof FileText; label: TranslationKey; hint: TranslationKey }[] = [
  { icon: FileText, label: "pay.p1", hint: "pay.p1h" },
  { icon: Receipt, label: "pay.p2", hint: "pay.p2h" },
  { icon: Banknote, label: "pay.p3", hint: "pay.p3h" },
  { icon: Send, label: "pay.p4", hint: "pay.p4h" },
];
const COD: [TranslationKey, TranslationKey][] = [
  ["pay.cod1b", "pay.cod1"], ["pay.cod2b", "pay.cod2"], ["pay.cod3b", "pay.cod3"],
  ["pay.cod4b", "pay.cod4"], ["pay.cod5b", "pay.cod5"],
];

export default function Page() {
  const { loc } = useLocale();
  const tr = (k: TranslationKey) => t(loc, k);
  const [amount, setAmount] = useState(10000);
  const [copied, setCopied] = useState(false);
  const [files, setFiles] = useState<string[]>([]);
  const a = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
  const { rep, platform, total } = commission(a);
  const netCompany = Math.max(0, a - total);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${tr("pay.copyHead")}\n${tr("pay.copySale")} : ${MAD(a)}\n${tr("pay.copyRep")} : ${MAD(rep)}\n${tr("pay.copySellink")} : ${MAD(platform)}\n${tr("pay.copyTotal")} : ${MAD(total)}\n${tr("pay.copyRemain")} : ${MAD(netCompany)}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch { setCopied(false); }
  };

  return (
    <div className="db-shell">
      <div className="container-x py-10 sm:py-14">
        <p className="db-eyebrow">{tr("pay.eyebrow")}</p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-2 max-w-3xl">{tr("pay.title")}</h1>
        <p className="db-muted mt-4 max-w-2xl leading-relaxed">
          {tr("pay.subPre")} <b className="text-white">{tr("pay.sub10")}</b>{tr("pay.subMid1")}{" "}
          <b className="text-white">{tr("pay.sub7")}</b> {tr("pay.subMid2")}{" "}
          <b className="text-white">{tr("pay.sub3")}</b> {tr("pay.subPost")}
        </p>
        <dl className="grid grid-cols-3 gap-2 sm:gap-3 mt-7 max-w-2xl">
          {[
            { k: "0 MAD", v: tr("pay.stat0") },
            { k: "Après vente", v: tr("pay.stat10") },
            { k: tr("pay.stat15k"), v: tr("pay.stat15") },
          ].map(x => (
            <div key={x.k} className="db-panel px-3 sm:px-4 py-3 min-w-0">
              <dt className="text-lg sm:text-xl font-extrabold">{x.k}</dt>
              <dd className="text-[11px] sm:text-xs db-muted mt-1 leading-snug">{x.v}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs db-muted mt-4 flex items-start gap-2 max-w-2xl">
          <Info size={14} className="mt-0.5 shrink-0" />{tr("pay.note")}
        </p>

        <section id="parcours" className="card p-5 sm:p-8 mt-10 scroll-mt-28" aria-labelledby="parcours-h">
          <h2 id="parcours-h" className="text-xl sm:text-2xl font-extrabold">{tr("pay.journeyTitle")}</h2>
          <p className="db-muted text-sm mt-1.5">{tr("pay.journeySub")}</p>
          <ol className="db-timeline mt-7">
            {TIMELINE.map(([title, who, delay, text], i) => (
              <li key={title} className="db-step">
                <span className="db-step-dot" aria-hidden="true">{i + 1}</span>
                <p className="db-step-title">{tr(title)}</p>
                <p className="db-step-meta">{tr(who)} · {tr(delay)}</p>
                <p className="db-step-text">{tr(text)}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="simulateur" className="card p-5 sm:p-8 mt-5 scroll-mt-28" aria-labelledby="sim-h">
          <div className="flex flex-wrap items-start gap-3 justify-between">
            <div>
              <h2 id="sim-h" className="text-xl sm:text-2xl font-extrabold">{tr("pay.simTitle")}</h2>
              <p className="db-muted text-sm mt-1.5">{tr("pay.simSub")}</p>
            </div>
            <button onClick={copy} className="btn btn-o !py-2.5 text-sm" aria-live="polite">
              {copied ? <><Check size={16} className="text-emerald-500" /> {tr("pay.copied")}</> : <><Copy size={16} /> {tr("pay.copy")}</>}
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 mt-6">
            <div className="min-w-0">
              <label htmlFor="amount" className="flex items-center gap-2"><Calculator size={16} /> {tr("pay.amountLabel")}</label>
              <div className="relative mt-2.5">
                <input id="amount" type="number" inputMode="numeric" min="0" max="10000000" step="100" value={amount}
                  onChange={e => setAmount(Number(e.target.value))}
                  className="input !py-3.5 text-xl font-extrabold pe-14" />
                <span className="absolute end-4 top-1/2 -translate-y-1/2 text-sm font-bold db-muted">MAD</span>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {PRESETS.map(p => (
                  <button key={p} onClick={() => setAmount(p)} aria-pressed={a === p} className="chip-toggle">{MAD(p)}</button>
                ))}
              </div>
              <input type="range" min="0" max="200000" step="500" value={Math.min(a, 200000)} aria-label={tr("pay.sliderAria")}
                onChange={e => setAmount(Number(e.target.value))} className="w-full mt-5" />
              <div className="flex justify-between text-xs font-bold db-muted"><span>0</span><span>200 000 MAD</span></div>
              <div className="db-split mt-6" aria-hidden="true">
                <div className="db-split-rep" style={{ width: "70%" }} />
                <div className="db-split-platform" style={{ width: "30%" }} />
              </div>
              <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between text-xs font-bold mt-2">
                <span className="text-emerald-500">● {tr("pay.repLegend")} — {MAD(rep)}</span>
                <span>● Part Sellink — {MAD(platform)}</span>
              </div>
            </div>
            <div className="min-w-0" aria-live="polite">
              <dl className="divide-y divide-white/10">
                {[
                  { l: tr("pay.rowSale"), v: MAD(a) },
                  { l: tr("pay.rowRep"), v: MAD(rep) },
                  { l: tr("pay.rowSellink"), v: MAD(platform) },
                  { l: tr("pay.rowTotal"), v: MAD(total) },
                  { l: tr("pay.rowRemain"), v: MAD(netCompany) },
                ].map(r => (
                  <div key={r.l} className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="text-sm db-muted font-semibold">{r.l}</dt>
                    <dd className="text-base sm:text-lg font-extrabold">{r.v}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-sm db-muted mt-3 flex items-start gap-2">
                <ShieldCheck size={17} className="shrink-0 mt-0.5 text-emerald-500" />{tr("pay.simNote")}
              </p>
            </div>
          </div>
        </section>

        <section id="cod" className="card p-5 sm:p-8 mt-5 scroll-mt-28" aria-labelledby="cod-h">
          <p className="db-eyebrow">COD</p>
          <h2 id="cod-h" className="text-xl sm:text-2xl font-extrabold mt-1.5">{tr("pay.codTitle")}</h2>
          <p className="db-muted mt-2 max-w-3xl">{tr("pay.codIntroPre")} <b className="text-white">{tr("pay.codIntroBold")}</b> {tr("pay.codIntroPost")}</p>
          <ul className="mt-4 space-y-2.5 text-sm sm:text-base leading-relaxed db-muted">
            {COD.map(([b, rest]) => (
              <li key={b}><b className="text-white">{tr(b)}</b> {tr(rest)}</li>
            ))}
          </ul>
        </section>

        <section id="statuts" className="mt-10 scroll-mt-28" aria-labelledby="statuts-h">
          <h2 id="statuts-h" className="text-xl sm:text-2xl font-extrabold">{tr("pay.statusTitle")}</h2>
          <p className="db-muted text-sm mt-1.5">{tr("pay.statusSub")}</p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-5">
            {STATUSES.map(([label, who, text]) => (
              <li key={label} className="db-panel p-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-extrabold text-sm">{tr(label)}</h3>
                  <span className="text-[11px] font-bold uppercase tracking-wide ms-auto db-muted">{tr(who)}</span>
                </div>
                <p className="text-sm mt-2 leading-relaxed db-muted">{tr(text)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="preuves" className="card p-5 sm:p-8 mt-5 scroll-mt-28" aria-labelledby="preuves-h">
          <div className="flex flex-wrap items-start gap-3 justify-between">
            <div className="min-w-0">
              <h2 id="preuves-h" className="text-xl sm:text-2xl font-extrabold">{tr("pay.proofTitle")}</h2>
              <p className="db-muted text-sm mt-1.5 max-w-2xl">{tr("pay.proofSub")}</p>
            </div>
            <Link href="/dashboard#vente" className="btn btn-o !py-2.5 text-sm shrink-0">{tr("pay.declareSale")}</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
            {PROOFS.map(p => {
              const Icon = p.icon;
              return (
                <div key={p.label} className="db-panel p-4 flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl grid place-items-center shrink-0 bg-white/5"><Icon size={19} /></span>
                  <div className="min-w-0"><p className="font-bold text-sm leading-snug">{tr(p.label)}</p><p className="text-xs db-muted">{tr(p.hint)}</p></div>
                  <Check size={17} className="text-emerald-500 ms-auto shrink-0" />
                </div>
              );
            })}
          </div>
          <label htmlFor="proof" className="mt-4 flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-white/20 bg-white/[0.03] px-4 py-7 text-center cursor-pointer hover:border-emerald-500/60 transition">
            <Upload size={22} />
            <span className="text-sm font-bold">{tr("pay.uploadTitle")}</span>
            <span className="text-xs db-muted">{tr("pay.uploadSub")}</span>
            <input id="proof" type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="sr-only"
              onChange={e => setFiles([...Array.from(e.target.files ?? [])].map(f => `${f.name} · ${(f.size / 1024 / 1024).toFixed(2)} Mo`))} />
          </label>
          {files.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {files.map((f, i) => (
                <li key={f + i} className="flex items-center gap-2 text-sm db-panel px-3 py-2">
                  <FileText size={15} className="db-muted shrink-0" />
                  <span className="truncate min-w-0">{f}</span>
                  <button onClick={() => setFiles(files.filter((_, j) => j !== i))} className="ms-auto db-muted hover:text-red-400 shrink-0" aria-label={`${tr("pay.removeFile")} ${f}`}><X size={15} /></button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card px-5 sm:px-8 py-2 mt-5" aria-label={tr("pay.detailsAria")}>
          <details className="db-details" id="facture">
            <summary>{tr("pay.invoiceSummary")}</summary>
            <div className="db-details-body">
              <p>{tr("pay.invoiceIntro")}</p>
              <ul className="mt-2 space-y-1.5">
                {INVOICE_FIELDS.map(f => (
                  <li key={f} className="flex gap-2"><Check size={16} className="text-emerald-500 shrink-0 mt-0.5" />{tr(f)}</li>
                ))}
              </ul>
              <article className="db-panel p-5 mt-4" aria-label={tr("pay.invExampleAria")}>
                <p className="text-xs font-extrabold uppercase tracking-wider db-muted">{tr("pay.invExample")}</p>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between gap-3"><dt>{tr("pay.invBase")}</dt><dd className="font-bold whitespace-nowrap text-white">{MAD(a)}</dd></div>
                  <div className="flex justify-between gap-3"><dt>{tr("pay.invRep")}</dt><dd className="font-bold whitespace-nowrap text-emerald-400">{MAD(rep)}</dd></div>
                  <div className="flex justify-between gap-3"><dt>{tr("pay.invSellink")}</dt><dd className="font-bold whitespace-nowrap text-white">{MAD(platform)}</dd></div>
                  <div className="flex justify-between gap-3 border-t border-white/10 pt-2"><dt className="font-bold text-white">{tr("pay.invTotal")}</dt><dd className="font-extrabold whitespace-nowrap text-white">{MAD(total)}</dd></div>
                </dl>
                <p className="text-[11px] mt-3">{tr("pay.invVat")}</p>
              </article>
              <p className="mt-3"><Link href="/dashboard#paiements">{tr("pay.invLink1")}</Link> · <Link href="/remboursement">{tr("pay.invLink2")}</Link></p>
            </div>
          </details>

          <details className="db-details" id="moyens">
            <summary>{tr("pay.meansSummary")}</summary>
            <div className="db-details-body">
              <div className="table-wrap">
                <table className="table-sellink min-w-[520px]">
                  <caption className="sr-only">{tr("pay.tableCaption")}</caption>
                  <thead><tr><th>{tr("pay.thWho")}</th><th>{tr("pay.thWhat")}</th><th>{tr("pay.thMeans")}</th><th>{tr("pay.thDelay")}</th></tr></thead>
                  <tbody>
                    <tr><td className="font-bold">{tr("pay.whoCompany")}</td><td>{tr("pay.what10")}</td><td>{tr("pay.meansTransfer")}</td><td className="whitespace-nowrap">{tr("pay.delay15")}</td></tr>
                    <tr><td className="font-bold">{tr("pay.whoRep")}</td><td>{tr("pay.what7")}</td><td>{tr("pay.meansReceived")}</td><td className="whitespace-nowrap">{tr("pay.delay15")}</td></tr>
                    <tr><td className="font-bold">Sellink</td><td>{tr("pay.what3")}</td><td>{tr("pay.meansReceived")}</td><td className="whitespace-nowrap">{tr("pay.delay15")}</td></tr>
                    <tr><td className="font-bold">{tr("pay.whoCancel")}</td><td>{tr("pay.whatCancel")}</td><td>—</td><td className="whitespace-nowrap">{tr("pay.delay14")}</td></tr>
                    <tr><td className="font-bold">{tr("pay.whoDispute")}</td><td>{tr("pay.whatMediation")}</td><td>{tr("pay.meansProofs")}</td><td className="whitespace-nowrap">{tr("pay.delay10w")}</td></tr>
                  </tbody>
                </table>
              </div>
              <ul className="mt-3 space-y-1.5">
                <li><b className="text-white">{tr("pay.means1b")}</b> {tr("pay.means1")}</li>
                <li><b className="text-white">{tr("pay.means2b")}</b> {tr("pay.means2")}</li>
                <li><b className="text-white">{tr("pay.means3b")}</b> {tr("pay.means3")}</li>
              </ul>
              <p className="mt-3"><Link href="/conditions">{tr("pay.linkTerms")}</Link> · <Link href="/mentions-legales">{tr("pay.linkLegal")}</Link> · <Link href="/tarifs">{tr("pay.linkPricing")}</Link></p>
            </div>
          </details>
        </section>

        <section id="faq-paiement" className="mt-10 scroll-mt-28" aria-labelledby="faq-h">
          <h2 id="faq-h" className="text-xl sm:text-2xl font-extrabold">{tr("pay.faqTitle")}</h2>
          <div className="card px-5 sm:px-8 py-2 mt-5">
            {FAQ.map(([q, ans], i) => (
              <details key={q} className="db-details" open={i === 0}>
                <summary>{tr(q)}</summary>
                <p className="db-details-body">{tr(ans)}</p>
              </details>
            ))}
          </div>
          <div className="card p-5 mt-4 flex flex-wrap items-center gap-3">
            <p className="text-sm db-muted flex-1 min-w-56">{tr("pay.contactQ")}</p>
            <Link href="/contact" className="btn btn-o !py-2.5 text-sm">{tr("pay.contactBtn")}</Link>
            <Link href="/faq" className="btn btn-p !py-2.5 text-sm">{tr("pay.helpBtn")}</Link>
          </div>
        </section>

        <section className="db-panel p-6 sm:p-9 mt-10">
          <h2 className="text-xl sm:text-3xl font-extrabold">{tr("pay.ctaTitle")}</h2>
          <p className="db-muted mt-2 max-w-2xl">{tr("pay.ctaSub")}</p>
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-5">
            <Link href="/inscription?role=company" className="btn btn-p !py-3">{tr("pay.ctaCompany")} <ArrowRight size={16} /></Link>
            <Link href="/inscription?role=rep" className="btn btn-o !py-3">{tr("pay.ctaRep")}</Link>
            <Link href="/tarifs" className="btn btn-ghost !py-3">{tr("pay.ctaPricing")}</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
