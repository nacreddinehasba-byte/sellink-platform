"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight, BadgeCheck, Banknote, Calculator, Check, Clock, Copy, FileText, Info,
  Landmark, Receipt, ShieldCheck, Upload, Wallet, X, AlertTriangle, Send, RefreshCw,
} from "lucide-react";

const MAD = (n: number) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Math.round(n)) + " MAD";
const pct = (n: number) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(n) + " %";

/* ---------- Parcours de paiement ---------- */
const FLOW = [
  {
    n: "01", title: "La vente est réalisée", who: "Commercial", delay: "Jour 0",
    text: "Le commercial vend le produit ou le service de l'entreprise, dans les conditions écrites dans la mission acceptée : prix, remise, zone, client cible.",
    icon: BadgeCheck,
  },
  {
    n: "02", title: "Déclaration avec preuve", who: "Commercial", delay: "Sous 7 jours",
    text: "Il déclare la vente sur Sellink : montant, référence client et preuve (facture, bon de commande signé, preuve du paiement client ou reçu du paiement à la livraison COD). Sans preuve, la vente n'est pas recevable.",
    icon: FileText,
  },
  {
    n: "03", title: "L'entreprise confirme", who: "Entreprise", delay: "Sous 7 jours",
    text: "Elle confirme ou refuse avec un motif écrit. Sans réponse sous 7 jours, le dossier passe en revue de litige : rien n'est confirmé automatiquement, et rien n'est payé automatiquement.",
    icon: ShieldCheck,
  },
  {
    n: "04", title: "La commission est calculée", who: "Sellink", delay: "Immédiat",
    text: "10 % du montant confirmé, hors livraison et taxes : 7 % pour le commercial, 3 % pour Sellink. Le prix payé par le client final ne change pas.",
    icon: Calculator,
  },
  {
    n: "05", title: "Le virement est effectué", who: "Entreprise", delay: "Sous 15 jours",
    text: "L'entreprise paie par virement bancaire : 7 % au commercial, 3 % à Sellink. Le statut passe à « payée » seulement quand le commercial confirme la réception.",
    icon: Landmark,
  },
];

/* ---------- Statuts ---------- */
const STATUSES = [
  { key: "déclarée", label: "Déclarée", tone: "bg-blue-50 border-blue-100 text-blue-900", dot: "bg-[#2563EB]", who: "Commercial", text: "La vente est déclarée avec sa preuve. L'entreprise doit répondre sous 7 jours." },
  { key: "confirmée", label: "Confirmée", tone: "bg-emerald-50 border-emerald-100 text-emerald-900", dot: "bg-emerald-500", who: "Entreprise", text: "La vente est validée : la commission de 10 % devient due sous 15 jours." },
  { key: "paiement déclaré", label: "Paiement déclaré", tone: "bg-sky-50 border-sky-100 text-sky-900", dot: "bg-sky-500", who: "Entreprise", text: "L'entreprise a envoyé le virement. Le commercial confirme la réception sur la plateforme." },
  { key: "payée", label: "Payée", tone: "bg-emerald-50 border-emerald-100 text-emerald-900", dot: "bg-emerald-600", who: "Commercial", text: "Réception confirmée : le dossier est clôturé, l'historique reste disponible en CSV." },
  { key: "litige", label: "Litige", tone: "bg-amber-50 border-amber-100 text-amber-900", dot: "bg-amber-500", who: "Sellink", text: "Désaccord sur la vente ou le paiement : médiation sous 10 jours ouvrés, avec les preuves des deux parties." },
  { key: "refusée", label: "Refusée", tone: "bg-red-50 border-red-100 text-red-900", dot: "bg-red-500", who: "Entreprise", text: "Vente contestée avec un motif obligatoire. Aucune commission n'est due, le commercial peut ouvrir un litige." },
];

/* ---------- FAQ ---------- */
const FAQ: [string, string][] = [
  ["Quand exactement la commission est-elle due ?", "Uniquement après confirmation de la vente par l'entreprise. Une candidature, une mission publiée ou un rendez-vous commercial ne déclenchent aucun frais. Le montant est de 10 % du montant confirmé, hors livraison et taxes."],
  ["Qui paie la commission ?", "Par défaut l'entreprise, directement : 7 % au commercial et 3 % à Sellink. Si la mission prévoit un partage, il est écrit noir sur blanc dans la mission avant que le commercial postule."],
  ["Le client peut-il payer à la livraison (COD) ?", "Oui. Le client peut payer l'entreprise en espèces à la livraison du produit ou du service. Les espèces vont directement du client à l'entreprise ou à son livreur : Sellink ne collecte pas l'argent du COD et ne détient aucun fonds. Le COD ne change pas la commission : après paiement du client et confirmation de la vente, l'entreprise verse 10 % (7 % commercial, 3 % Sellink) par virement sous 15 jours. Si le client refuse ou retourne sous 14 jours, aucune commission n'est due."],
  ["Sellink détient-il l'argent ?", "Non. Sellink ne collecte pas de paiement par carte et ne détient aucun fonds : il n'y a pas de séquestre. L'entreprise paie directement par virement, Sellink suit les déclarations, confirmations et litiges."],
  ["Que se passe-t-il si le client annule ?", "Si la vente est annulée ou le produit retourné dans les 14 jours suivant la confirmation, la commission est annulée. Si elle a déjà été versée, elle est déduite du paiement suivant. Le détail figure dans la politique d'annulation."],
  ["Quelles preuves sont acceptées ?", "Facture, bon de commande signé, bon de livraison, reçu ou preuve de paiement du client, capture d'un message de commande. Un document lisible avec une date et un montant suffit à instruire le dossier."],
  ["Comment fonctionne la facturation ?", "Sellink émet une facture de commission à l'entreprise dès la confirmation : référence de vente, base de calcul, part commercial, part Sellink et TVA marocaine de 20 % lorsqu'elle s'applique. Le traitement fiscal définitif reste à valider avec un professionnel."],
  ["Et pour les agents hors Casablanca ?", "Le virement est national et les montants sont en dirhams (MAD), avec Casablanca (GMT+1) comme fuseau de référence. Aucun frais de transfert n'est ajouté par Sellink."],
  ["Puis-je contester une commission ?", "Oui. Ouvrez un litige depuis le tableau de bord, section Paiements : Sellink instruit le dossier sous 10 jours ouvrés avec les preuves des deux parties, et documente la décision."],
];

const PRESETS = [2000, 10000, 50000, 100000];

const INVOICE_FIELDS = [
  "Numéro de facture Sellink (SLK-AAAA-XXXX) et date d'émission",
  "Identité de l'entreprise : raison sociale, ICE, adresse de facturation",
  "Référence de la vente confirmée et de la mission d'origine",
  "Base de calcul : montant confirmé, hors livraison et hors taxes",
  "Commission 10 % détaillée : 7 % commercial, 3 % Sellink",
  "TVA marocaine 20 % lorsqu'elle s'applique, avec le total TTC",
];

const PROOFS = [
  { icon: FileText, label: "Facture ou bon de commande signé", hint: "PDF ou photo lisible" },
  { icon: Receipt, label: "Preuve de paiement du client", hint: "Reçu, virement, ticket" },
  { icon: Banknote, label: "Bon de livraison signé", hint: "Date + montant visibles" },
  { icon: Send, label: "Échange écrit de commande", hint: "SMS, WhatsApp, e-mail" },
];

export default function Page() {
  const [amount, setAmount] = useState(10000);
  const [copied, setCopied] = useState(false);
  const [files, setFiles] = useState<string[]>([]);
  const a = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
  const rep = Math.round(a * 0.07);
  const platform = Math.round(a * 0.03);
  const total = Math.round(a * 0.1);
  const netCompany = Math.max(0, a - total);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        `Sellink — simulation de commission\nVente confirmée : ${MAD(a)}\nCommercial (7 %) : ${MAD(rep)}\nSellink (3 %) : ${MAD(platform)}\nCommission totale (10 %) : ${MAD(total)}\nReste entreprise : ${MAD(netCompany)}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch { setCopied(false); }
  };

  return (
    <div className="pb-4">
      {/* ============ HERO ============ */}
      <section className="hero-bg text-white relative overflow-hidden">
        <div className="absolute inset-0 hero-grid" aria-hidden="true" />
        <div className="container-x relative py-10 sm:py-14 lg:py-16">
          <p className="eyebrow-light">Paiement & commissions</p>
          <h1 className="text-[2rem] sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-2 max-w-3xl">
            Vous payez après la vente. <span className="bg-gradient-to-r from-[#60A5FA] to-[#38BDF8] bg-clip-text text-transparent">Pas avant.</span>
          </h1>
          <p className="text-slate-300 mt-4 max-w-2xl leading-relaxed">
            Inscription gratuite, publication de mission gratuite, aucun abonnement, aucune carte demandée. Le seul coût est une commission de <b className="text-white">10 % après une vente confirmée</b> : <b className="text-white">7 %</b> pour le commercial, <b className="text-white">3 %</b> pour Sellink.
          </p>
          <dl className="grid grid-cols-3 gap-2 sm:gap-3 mt-7 max-w-3xl">
            {[
              { k: "0 MAD", v: "inscription & publication" },
              { k: "10 %", v: "après vente confirmée" },
              { k: "15 j", v: "délai de virement, MAD" },
            ].map(x => (
              <div key={x.k} className="rounded-2xl bg-white/10 border border-white/15 px-3 sm:px-4 py-3 sm:py-3.5 min-w-0">
                <dt className="text-lg sm:text-xl font-extrabold">{x.k}</dt>
                <dd className="text-[11px] sm:text-xs text-slate-300 mt-1 leading-snug">{x.v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-7">
            <a href="#simulateur" className="btn btn-p !py-3.5"><Calculator size={17} /> Simuler une commission</a>
            <Link href="/inscription?role=company" className="btn btn-white !py-3.5">Créer un compte entreprise <ArrowRight size={16} /></Link>
          </div>
          <p className="text-xs text-slate-500 mt-4 flex items-start gap-2">
            <Info size={14} className="mt-0.5 shrink-0" />
            Sellink ne détient pas les fonds et ne propose pas de séquestre : l'entreprise paie directement par virement. Montants en dirhams (MAD), fuseau de référence Casablanca (GMT+1).
          </p>
        </div>
      </section>

      {/* ============ SOMMAIRE ============ */}
      <nav aria-label="Sommaire du paiement" className="sticky top-16 sm:top-[68px] z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="container-x">
          <div className="scroll-row py-2.5 text-sm font-bold">
            {[
              ["#simulateur", "Simulateur"],
              ["#parcours", "Parcours"],
              ["#statuts", "Statuts"],
              ["#facture", "Facture"],
              ["#preuves", "Preuves"],
              ["#moyens", "Moyens & délais"],
              ["#faq-paiement", "FAQ"],
            ].map(([h, l]) => (
              <a key={h} href={h} className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#2563EB] hover:border-[#2563EB] transition whitespace-nowrap">{l}</a>
            ))}
          </div>
        </div>
      </nav>

      {/* ============ COD ============ */}
      <section id="cod" className="container-x pt-10 sm:pt-14 scroll-mt-32">
        <div className="card p-5 sm:p-8 border-l-4 !border-l-emerald-500">
          <p className="eyebrow">COD</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-1.5">Paiement à la livraison (COD)</h2>
          <p className="text-slate-600 mt-2 max-w-3xl">Le client peut payer l'entreprise <b>en espèces à la livraison</b> du produit ou du service vendu par le commercial. C'est le mode de paiement habituel au Maroc : le client paie quand il reçoit, pas avant.</p>
          <ul className="mt-4 space-y-2.5 text-sm sm:text-base text-slate-700 leading-relaxed">
            <li><b>Le COD ne change pas la commission.</b> Une fois le client payé et la vente confirmée par l'entreprise, celle-ci doit <b>10 %</b> : <b>7 %</b> au commercial et <b>3 %</b> à Sellink, par virement sous <b>15 jours</b>.</li>
            <li><b>Sellink ne collecte pas l'argent du COD.</b> Les espèces vont directement du client à l'entreprise (ou à son livreur). Pas de séquestre, pas de fonds détenus par Sellink.</li>
            <li><b>Preuve simple :</b> le commercial joint le reçu ou la confirmation du paiement à la livraison à sa déclaration de vente.</li>
            <li><b>Frais éventuels :</b> si l'entreprise applique un surcoût COD ou des frais de livraison, c'est elle qui les fixe et les annonce au client avant la vente. Sellink n'ajoute aucun montant.</li>
            <li><b>Refus ou retour à la livraison :</b> si le client refuse ou retourne sous 14 jours, la vente n'est pas confirmée et aucune commission n'est due.</li>
          </ul>
        </div>
      </section>

      {/* ============ SIMULATEUR ============ */}
      <section id="simulateur" className="container-x py-10 sm:py-14 scroll-mt-32">
        <div className="flex flex-wrap items-end gap-3 justify-between">
          <div>
            <p className="eyebrow">Étape 1 · Simulateur</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1.5">Combien coûte une vente confirmée ?</h2>
            <p className="text-slate-600 mt-2 max-w-2xl">Choisissez un montant : la répartition 7 % / 3 % se calcule instantanément. Exemple illustratif, pas un revenu garanti.</p>
          </div>
          <button onClick={copy} className="btn btn-o !py-2.5 text-sm" aria-live="polite">
            {copied ? <><Check size={16} className="text-emerald-600" /> Récapitulatif copié</> : <><Copy size={16} /> Copier le récapitulatif</>}
          </button>
        </div>

        <div className="card p-5 sm:p-8 mt-6 grid grid-cols-1 lg:grid-cols-[1.05fr_.95fr] gap-7">
          <div className="min-w-0">
            <label htmlFor="amount" className="flex items-center gap-2"><Calculator size={16} className="text-[#2563EB]" /> Montant d'une vente confirmée (MAD)</label>
            <div className="relative mt-2.5">
              <input id="amount" type="number" inputMode="numeric" min="0" max="10000000" step="100" value={amount}
                onChange={e => setAmount(Number(e.target.value))}
                className="input !py-3.5 text-xl font-extrabold pe-14" />
              <span className="absolute end-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">MAD</span>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {PRESETS.map(p => (
                <button key={p} onClick={() => setAmount(p)} aria-pressed={a === p} className={`chip-toggle ${a === p ? "!bg-[#2563EB] !text-white !border-[#2563EB]" : ""}`}>{MAD(p)}</button>
              ))}
            </div>
            <input type="range" min="0" max="200000" step="500" value={Math.min(a, 200000)} aria-label="Montant de la vente (curseur)"
              onChange={e => setAmount(Number(e.target.value))} className="w-full mt-5" />
            <div className="flex justify-between text-xs font-bold text-slate-500"><span>0</span><span>200 000 MAD</span></div>

            {/* Répartition visuelle */}
            <div className="mt-6">
              <div className="flex h-4 rounded-full overflow-hidden bg-slate-100" aria-hidden="true">
                <div className="bg-emerald-500 transition-all duration-300" style={{ width: "70%" }} />
                <div className="bg-[#2563EB] transition-all duration-300" style={{ width: "30%" }} />
              </div>
              <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between text-xs font-bold mt-2">
                <span className="text-emerald-700">● Commercial 7 % — {MAD(rep)}</span>
                <span className="text-[#1D4ED8]">● Sellink 3 % — {MAD(platform)}</span>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-4 leading-relaxed">
              Base de calcul : montant confirmé, hors livraison et hors taxes. Le prix payé par le client final ne change pas, sauf mention contraire écrite dans la mission.
              <Link href="/faq" className="text-[#2563EB] font-bold"> Voir la FAQ</Link>
            </p>
          </div>

          <div className="min-w-0">
            <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4 sm:p-5" aria-live="polite">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Récapitulatif</p>
              <dl className="mt-3 divide-y divide-slate-200">
                {[
                  { l: "Vente confirmée", v: MAD(a), cls: "font-extrabold text-slate-900" },
                  { l: "Commercial — 7 %", v: MAD(rep), cls: "font-extrabold text-emerald-600" },
                  { l: "Sellink — 3 %", v: MAD(platform), cls: "font-extrabold text-[#2563EB]" },
                  { l: "Commission totale — 10 %", v: MAD(total), cls: "font-extrabold text-slate-900" },
                ].map(r => (
                  <div key={r.l} className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="text-sm text-slate-600 font-semibold">{r.l}</dt>
                    <dd className={`text-base sm:text-lg ${r.cls}`}>{r.v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-3 rounded-xl bg-white border border-slate-200 p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-bold flex items-center gap-1.5"><Wallet size={15} className="text-emerald-600" /> Reste pour l'entreprise</span>
                  <span className="font-extrabold">{MAD(netCompany)}</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">Sur les {MAD(a)} encaissés, après la commission de {pct(10)}.</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-2xl bg-blue-50 border border-blue-100 p-4 mt-4 text-sm text-[#1E3A8A]">
              <ShieldCheck size={18} className="shrink-0 mt-0.5 text-[#2563EB]" />
              <p><b>Aucun frais avant la vente.</b> Pas d'abonnement, pas de carte, pas de frais de dossier. La commission n'apparaît qu'après confirmation de la vente par l'entreprise.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ============ PARCOURS ============ */}
      <section id="parcours" className="bg-white border-y border-slate-200 scroll-mt-32">
        <div className="container-x py-10 sm:py-14">
          <p className="eyebrow">Étape 2 · Parcours</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-1.5">De la vente au virement, en 5 étapes</h2>
          <p className="text-slate-600 mt-2 max-w-2xl">Chaque étape a un responsable et un délai écrit. Rien n'est automatique : une vente doit être déclarée avec preuve, puis confirmée.</p>
          <ol className="mt-7 space-y-3">
            {FLOW.map((s, i) => {
              const Icon = s.icon;
              return (
                <li key={s.n} className="card p-4 sm:p-5 flex gap-4 items-start">
                  <span className="relative shrink-0">
                    <span className="w-11 h-11 rounded-2xl bg-blue-50 text-[#2563EB] grid place-items-center"><Icon size={20} /></span>
                    {i < FLOW.length - 1 && <span className="hidden sm:block absolute left-1/2 top-11 w-px h-[calc(100%+0.75rem)] bg-slate-200" aria-hidden="true" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-slate-500">{s.n}</span>
                      <h3 className="font-extrabold leading-snug">{s.title}</h3>
                      <span className="badge badge-blue">{s.who}</span>
                      <span className="badge badge-gray inline-flex items-center gap-1"><Clock size={11} />{s.delay}</span>
                    </div>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{s.text}</p>
                  </div>
                </li>
              );
            })}
            <li className="card p-4 sm:p-5 flex gap-4 items-start !bg-[#0A1128] !border-[#0A1128] text-white">
              <span className="w-11 h-11 rounded-2xl bg-emerald-400/15 text-emerald-300 grid place-items-center shrink-0 font-extrabold">0</span>
              <div className="min-w-0">
                <h3 className="font-extrabold">Aucun frais avant la vente</h3>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">Inscription, publication et candidatures sont gratuites, sans engagement. La première commission n'arrive qu'après votre première vente confirmée.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      {/* ============ STATUTS ============ */}
      <section id="statuts" className="container-x py-10 sm:py-14 scroll-mt-32">
        <p className="eyebrow">Étape 3 · Suivi</p>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-1.5">Les statuts, sans ambiguïté</h2>
        <p className="text-slate-600 mt-2 max-w-2xl">Deux statuts coexistent pour chaque dossier : l'état de la <b>vente</b> et l'état du <b>paiement</b>. Les deux sont visibles dans votre tableau de bord.</p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-6">
          {STATUSES.map(s => (
            <li key={s.key} className={`rounded-2xl border p-4 ${s.tone}`}>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`w-2.5 h-2.5 rounded-full ${s.dot}`} aria-hidden="true" />
                <h3 className="font-extrabold text-sm">{s.label}</h3>
                <span className="text-[11px] font-bold uppercase tracking-wide ms-auto opacity-70">{s.who}</span>
              </div>
              <p className="text-sm mt-2 leading-relaxed opacity-90">{s.text}</p>
            </li>
          ))}
        </ul>
        <div className="card p-4 sm:p-5 mt-4 flex gap-3 items-start">
          <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <p className="text-sm text-slate-600 leading-relaxed">
            <b className="text-slate-800">Aucun débit automatique.</b> Sellink n'encaisse jamais pour vous : pas de prélèvement, pas de carte enregistrée. Si un dossier bloque, ouvrez un litige depuis le tableau de bord — la médiation est instruite sous 10 jours ouvrés.
          </p>
        </div>
      </section>

      {/* ============ FACTURE ============ */}
      <section id="facture" className="bg-white border-y border-slate-200 scroll-mt-32">
        <div className="container-x py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="min-w-0">
            <p className="eyebrow">Étape 4 · Facturation</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1.5">Une facture claire, à chaque commission</h2>
            <p className="text-slate-600 mt-2 leading-relaxed">Dès la confirmation de la vente, Sellink émet une facture de commission à l'entreprise. Elle contient tout ce qu'un comptable attend :</p>
            <ul className="mt-4 space-y-2.5">
              {INVOICE_FIELDS.map(f => (
                <li key={f} className="flex gap-2.5 text-sm text-slate-700 leading-relaxed">
                  <Check size={17} className="text-emerald-600 shrink-0 mt-0.5" />{f}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2 mt-5">
              <Link href="/dashboard#paiements" className="btn btn-p !py-2.5 text-sm"><FileText size={15} /> Voir mes ventes</Link>
              <Link href="/remboursement" className="btn btn-o !py-2.5 text-sm">Politique d'annulation</Link>
            </div>
            <p className="text-xs text-slate-500 mt-4 leading-relaxed">Le document PDF est disponible depuis le tableau de bord, section Paiements. Le traitement fiscal définitif de la TVA reste à valider avec un professionnel avant le lancement public.</p>
          </div>

          {/* Aperçu de facture */}
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">Aperçu — exemple</p>
            <article className="card p-5 sm:p-6 !rounded-3xl" aria-label="Exemple de facture de commission">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 font-extrabold text-lg"><span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] grid place-items-center text-white text-sm">S</span> Sellink</p>
                  <p className="text-xs text-slate-500 mt-1">Facture de commission · SLK-2026-0042</p>
                </div>
                <span className="badge badge-green">confirmée</span>
              </div>
              <dl className="mt-4 text-sm space-y-1.5">
                <div className="flex justify-between gap-3"><dt className="text-slate-500">Émise le</dt><dd className="font-semibold">25/12/2026</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-slate-500">Client</dt><dd className="font-semibold truncate">Entreprise démo — Casablanca</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-slate-500">Référence vente</dt><dd className="font-semibold">V-2026-117</dd></div>
              </dl>
              <div className="mt-4 border-t border-slate-200 pt-3">
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-3"><dt className="text-slate-600">Montant confirmé (hors livraison et taxes)</dt><dd className="font-bold whitespace-nowrap">{MAD(a)}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-slate-600">Commission 10 % — part commercial 7 %</dt><dd className="font-bold whitespace-nowrap text-emerald-600">{MAD(rep)}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-slate-600">Commission 10 % — part Sellink 3 %</dt><dd className="font-bold whitespace-nowrap text-[#2563EB]">{MAD(platform)}</dd></div>
                  <div className="flex justify-between gap-3 border-t border-slate-200 pt-2"><dt className="font-bold">Total commission</dt><dd className="font-extrabold whitespace-nowrap">{MAD(total)}</dd></div>
                </dl>
              </div>
              <p className="text-[11px] text-slate-500 mt-3 leading-relaxed">TVA marocaine 20 % mentionnée sur la facture lorsqu'elle s'applique. Exemple illustratif avec un montant de {MAD(a)}.</p>
            </article>
          </div>
        </div>
      </section>

      {/* ============ PREUVES ============ */}
      <section id="preuves" className="container-x py-10 sm:py-14 scroll-mt-32">
        <p className="eyebrow">Étape 5 · Preuves</p>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-1.5">Quelle preuve joindre à une déclaration ?</h2>
        <p className="text-slate-600 mt-2 max-w-2xl">Une vente se déclare avec un document lisible : une date, un montant, un client. Sans preuve, l'entreprise ne peut pas confirmer et le dossier n'est pas payable.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
          {PROOFS.map(p => {
            const Icon = p.icon;
            return (
              <div key={p.label} className="card p-4 flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] grid place-items-center shrink-0"><Icon size={19} /></span>
                <div className="min-w-0"><p className="font-bold text-sm leading-snug">{p.label}</p><p className="text-xs text-slate-500">{p.hint}</p></div>
                <Check size={17} className="text-emerald-600 ms-auto shrink-0" />
              </div>
            );
          })}
        </div>

        {/* Zone de dépôt (aperçu local) */}
        <div className="card p-5 sm:p-6 mt-4">
          <div className="flex flex-wrap items-center gap-3 justify-between">
            <div>
              <h3 className="font-extrabold flex items-center gap-2"><Upload size={18} className="text-[#2563EB]" />Préparer une preuve</h3>
              <p className="text-sm text-slate-600 mt-1">Sélectionnez un fichier pour vérifier son nom et sa taille. À la déclaration de vente, la pièce jointe est réellement stockée côté serveur (PDF, JPG ou PNG, 5 Mo maximum) et reste consultable par vous, l'entreprise et l'administration.</p>
            </div>
            <Link href="/dashboard#paiements" className="btn btn-o !py-2.5 text-sm">Déclarer une vente</Link>
          </div>
          <label htmlFor="proof" className="mt-4 flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-7 text-center cursor-pointer hover:border-[#2563EB] hover:bg-blue-50/50 transition">
            <Upload size={22} className="text-[#2563EB]" />
            <span className="text-sm font-bold text-slate-700">Ajouter un justificatif (PDF, JPG, PNG — 10 Mo max)</span>
            <span className="text-xs text-slate-500">Aucun fichier n'est envoyé à cette étape.</span>
            <input id="proof" type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="sr-only"
              onChange={e => setFiles([...Array.from(e.target.files ?? [])].map(f => `${f.name} · ${(f.size / 1024 / 1024).toFixed(2)} Mo`))} />
          </label>
          {files.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {files.map((f, i) => (
                <li key={f + i} className="flex items-center gap-2 text-sm bg-white border border-slate-200 rounded-xl px-3 py-2">
                  <FileText size={15} className="text-slate-500 shrink-0" />
                  <span className="truncate min-w-0">{f}</span>
                  <button onClick={() => setFiles(files.filter((_, j) => j !== i))} className="ms-auto text-slate-500 hover:text-red-600 shrink-0" aria-label={`Retirer ${f}`}><X size={15} /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* ============ MOYENS & DÉLAIS ============ */}
      <section id="moyens" className="bg-white border-y border-slate-200 scroll-mt-32">
        <div className="container-x py-10 sm:py-14">
          <p className="eyebrow">Étape 6 · Moyens</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-1.5">Moyens de paiement et délais</h2>
          <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_.85fr] gap-6 mt-6 items-start">
            <div className="table-wrap">
              <table className="table-sellink min-w-[520px]">
                <caption className="sr-only">Qui paie quoi, comment et sous quel délai</caption>
                <thead><tr><th>Qui</th><th>Quoi</th><th>Moyen</th><th>Délai</th></tr></thead>
                <tbody>
                  <tr><td className="font-bold">Entreprise</td><td>10 % de commission</td><td>Virement bancaire</td><td className="whitespace-nowrap">15 jours</td></tr>
                  <tr><td className="font-bold">Commercial</td><td>7 % de la vente</td><td>Reçu de l'entreprise</td><td className="whitespace-nowrap">15 jours</td></tr>
                  <tr><td className="font-bold">Sellink</td><td>3 % de la vente</td><td>Reçu de l'entreprise</td><td className="whitespace-nowrap">15 jours</td></tr>
                  <tr><td className="font-bold">Annulation</td><td>Commission annulée</td><td>—</td><td className="whitespace-nowrap">14 jours</td></tr>
                  <tr><td className="font-bold">Litige</td><td>Médiation Sellink</td><td>Preuves des deux parties</td><td className="whitespace-nowrap">10 jours ouvrés</td></tr>
                </tbody>
              </table>
            </div>
            <div className="space-y-3 min-w-0">
              <div className="card p-4 flex gap-3 items-start">
                <Landmark size={18} className="text-[#2563EB] shrink-0 mt-0.5" />
                <div><p className="font-bold text-sm">Virement uniquement</p><p className="text-xs text-slate-600 mt-1 leading-relaxed">Pas de carte bancaire, pas de prélèvement, pas de portefeuille intermédiaire. Les coordonnées de virement sont communiquées à la confirmation de la vente.</p></div>
              </div>
              <div className="card p-4 flex gap-3 items-start">
                <ShieldCheck size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                <div><p className="font-bold text-sm">Pas de séquestre</p><p className="text-xs text-slate-600 mt-1 leading-relaxed">Sellink ne détient jamais les fonds. L'entreprise et le commercial restent responsables du paiement, Sellink documente et arbitre.</p></div>
              </div>
              <div className="card p-4 flex gap-3 items-start">
                <RefreshCw size={18} className="text-slate-500 shrink-0 mt-0.5" />
                <div><p className="font-bold text-sm">Annulation sous 14 jours</p><p className="text-xs text-slate-600 mt-1 leading-relaxed">Vente annulée ou produit retourné : la commission tombe. Si elle est déjà versée, elle est déduite du paiement suivant.</p></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section id="faq-paiement" className="container-x py-10 sm:py-14 scroll-mt-32">
        <p className="eyebrow">Questions fréquentes</p>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-1.5">Paiement : les réponses claires</h2>
        <div className="mt-6 space-y-3">
          {FAQ.map(([q, a], i) => (
            <details key={q} className="card p-4 sm:p-5" open={i === 0}>
              <summary className="cursor-pointer list-none flex items-start gap-3 font-bold text-slate-900">
                <Receipt size={17} className="text-[#2563EB] shrink-0 mt-0.5" />
                <span className="flex-1 leading-snug">{q}</span>
                <span aria-hidden="true" className="text-slate-500">＋</span>
              </summary>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed ps-8">{a}</p>
            </details>
          ))}
        </div>
        <div className="card p-5 mt-4 flex flex-wrap items-center gap-3">
          <p className="text-sm text-slate-600 flex-1 min-w-56">Une question sur une vente, une facture ou un virement en cours ?</p>
          <Link href="/contact" className="btn btn-o !py-2.5 text-sm">Contacter Sellink</Link>
          <Link href="/aide" className="btn btn-p !py-2.5 text-sm">Centre d'aide</Link>
        </div>
      </section>

      {/* ============ CTA FINAL ============ */}
      <section className="container-x pb-12">
        <div className="rounded-3xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white p-6 sm:p-9">
          <h2 className="text-xl sm:text-3xl font-extrabold">Commencez sans payer.</h2>
          <p className="text-blue-50 mt-2 max-w-2xl">La première commission n'arrive qu'après votre première vente confirmée. Publication gratuite, sans engagement, sans carte bancaire.</p>
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-5">
            <Link href="/inscription?role=company" className="btn bg-white text-[#0A1128] !py-3">Créer un compte entreprise</Link>
            <Link href="/inscription?role=rep" className="btn border border-white text-white !py-3">Créer un compte commercial</Link>
            <Link href="/tarifs" className="btn btn-ghost !text-white !py-3">Voir les tarifs</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
