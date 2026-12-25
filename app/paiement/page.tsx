"use client";
import Link from "next/link";
import { useState } from "react";
import "@/components/dashboard.css";
import {
  ArrowRight, Banknote, Calculator, Check, Copy, FileText, Info,
  Receipt, Send, ShieldCheck, Upload, X,
} from "lucide-react";

const MAD = (n: number) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Math.round(n)) + " MAD";

/* Parcours unique : Déclarée → Confirmée → Paiement déclaré → Payée */
const TIMELINE = [
  {
    title: "Déclarée", who: "Commercial", delay: "Sous 7 jours",
    text: "Après la vente, le commercial la déclare sur Sellink : montant, référence client et preuve (facture, bon de commande signé, preuve du paiement client ou reçu du paiement à la livraison COD). Sans preuve, la vente n'est pas recevable.",
  },
  {
    title: "Confirmée", who: "Entreprise", delay: "Sous 7 jours",
    text: "L'entreprise confirme ou refuse avec un motif écrit. Sans réponse sous 7 jours, le dossier passe en revue de litige : rien n'est confirmé automatiquement, et rien n'est payé automatiquement. La commission de 10 % (7 % commercial, 3 % Sellink, hors livraison et taxes) devient alors due.",
  },
  {
    title: "Paiement déclaré", who: "Entreprise", delay: "Sous 15 jours",
    text: "L'entreprise paie par virement bancaire, directement : 7 % au commercial, 3 % à Sellink. Sellink ne détient pas les fonds et ne propose pas de séquestre.",
  },
  {
    title: "Payée", who: "Commercial", delay: "À la réception",
    text: "Le statut passe à « payée » seulement quand le commercial confirme la réception du virement. L'historique reste disponible dans le tableau de bord et en export CSV.",
  },
];

/* Statuts vente + paiement, y compris litige / refusée */
const STATUSES = [
  { label: "Déclarée", who: "Commercial", text: "Vente déclarée avec sa preuve. L'entreprise doit répondre sous 7 jours." },
  { label: "Confirmée", who: "Entreprise", text: "Vente validée : la commission de 10 % devient due sous 15 jours." },
  { label: "Paiement déclaré", who: "Entreprise", text: "Virement envoyé. Le commercial confirme la réception sur la plateforme." },
  { label: "Payée", who: "Commercial", text: "Réception confirmée : dossier clôturé, historique conservé." },
  { label: "Litige", who: "Sellink", text: "Désaccord sur la vente ou le paiement : médiation sous 10 jours ouvrés, avec les preuves des deux parties." },
  { label: "Refusée", who: "Entreprise", text: "Vente contestée avec un motif obligatoire. Aucune commission n'est due, le commercial peut ouvrir un litige." },
];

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
    <div className="db-shell">
      <div className="container-x py-10 sm:py-14">
        {/* En-tête */}
        <p className="db-eyebrow">Paiement &amp; commissions</p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-2 max-w-3xl">
          Vous payez après la vente. Pas avant.
        </h1>
        <p className="db-muted mt-4 max-w-2xl leading-relaxed">
          Inscription gratuite, publication de mission gratuite, aucun abonnement, aucune carte demandée.
          Le seul coût est une commission de <b className="text-white">10 % après une vente confirmée</b> :{" "}
          <b className="text-white">7 %</b> pour le commercial, <b className="text-white">3 %</b> pour Sellink,
          payée par virement sous 15 jours.
        </p>
        <dl className="grid grid-cols-3 gap-2 sm:gap-3 mt-7 max-w-2xl">
          {[
            { k: "0 MAD", v: "inscription & publication" },
            { k: "10 %", v: "après vente confirmée" },
            { k: "15 j", v: "délai de virement, MAD" },
          ].map(x => (
            <div key={x.k} className="db-panel px-3 sm:px-4 py-3 min-w-0">
              <dt className="text-lg sm:text-xl font-extrabold">{x.k}</dt>
              <dd className="text-[11px] sm:text-xs db-muted mt-1 leading-snug">{x.v}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs db-muted mt-4 flex items-start gap-2 max-w-2xl">
          <Info size={14} className="mt-0.5 shrink-0" />
          Sellink ne détient pas les fonds et ne propose pas de séquestre : l&apos;entreprise paie directement
          par virement. Montants en dirhams (MAD), fuseau de référence Casablanca (GMT+1).
        </p>

        {/* Parcours */}
        <section id="parcours" className="card p-5 sm:p-8 mt-10 scroll-mt-28" aria-labelledby="parcours-h">
          <h2 id="parcours-h" className="text-xl sm:text-2xl font-extrabold">De la vente au paiement</h2>
          <p className="db-muted text-sm mt-1.5">Quatre statuts, un responsable et un délai à chaque étape. Rien n&apos;est automatique.</p>
          <ol className="db-timeline mt-7">
            {TIMELINE.map((s, i) => (
              <li key={s.title} className="db-step">
                <span className="db-step-dot" aria-hidden="true">{i + 1}</span>
                <p className="db-step-title">{s.title}</p>
                <p className="db-step-meta">{s.who} · {s.delay}</p>
                <p className="db-step-text">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Simulateur + répartition 7/3/10 */}
        <section id="simulateur" className="card p-5 sm:p-8 mt-5 scroll-mt-28" aria-labelledby="sim-h">
          <div className="flex flex-wrap items-start gap-3 justify-between">
            <div>
              <h2 id="sim-h" className="text-xl sm:text-2xl font-extrabold">Combien coûte une vente confirmée ?</h2>
              <p className="db-muted text-sm mt-1.5">Exemple illustratif, pas un revenu garanti. Base : montant confirmé, hors livraison et hors taxes.</p>
            </div>
            <button onClick={copy} className="btn btn-o !py-2.5 text-sm" aria-live="polite">
              {copied ? <><Check size={16} className="text-emerald-500" /> Récapitulatif copié</> : <><Copy size={16} /> Copier le récapitulatif</>}
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 mt-6">
            <div className="min-w-0">
              <label htmlFor="amount" className="flex items-center gap-2"><Calculator size={16} /> Montant d&apos;une vente confirmée (MAD)</label>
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
              <input type="range" min="0" max="200000" step="500" value={Math.min(a, 200000)} aria-label="Montant de la vente (curseur)"
                onChange={e => setAmount(Number(e.target.value))} className="w-full mt-5" />
              <div className="flex justify-between text-xs font-bold db-muted"><span>0</span><span>200 000 MAD</span></div>
              <div className="db-split mt-6" aria-hidden="true">
                <div className="db-split-rep" style={{ width: "70%" }} />
                <div className="db-split-platform" style={{ width: "30%" }} />
              </div>
              <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between text-xs font-bold mt-2">
                <span className="text-emerald-500">● Commercial 7 % — {MAD(rep)}</span>
                <span>● Sellink 3 % — {MAD(platform)}</span>
              </div>
            </div>
            <div className="min-w-0" aria-live="polite">
              <dl className="divide-y divide-white/10">
                {[
                  { l: "Vente confirmée", v: MAD(a) },
                  { l: "Commercial — 7 %", v: MAD(rep) },
                  { l: "Sellink — 3 %", v: MAD(platform) },
                  { l: "Commission totale — 10 %", v: MAD(total) },
                  { l: "Reste pour l'entreprise", v: MAD(netCompany) },
                ].map(r => (
                  <div key={r.l} className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="text-sm db-muted font-semibold">{r.l}</dt>
                    <dd className="text-base sm:text-lg font-extrabold">{r.v}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-sm db-muted mt-3 flex items-start gap-2">
                <ShieldCheck size={17} className="shrink-0 mt-0.5 text-emerald-500" />
                Aucun frais avant la vente : pas d&apos;abonnement, pas de carte, pas de frais de dossier.
                Le prix payé par le client final ne change pas, sauf mention contraire écrite dans la mission.
              </p>
            </div>
          </div>
        </section>

        {/* COD */}
        <section id="cod" className="card p-5 sm:p-8 mt-5 scroll-mt-28" aria-labelledby="cod-h">
          <p className="db-eyebrow">COD</p>
          <h2 id="cod-h" className="text-xl sm:text-2xl font-extrabold mt-1.5">Paiement à la livraison (COD)</h2>
          <p className="db-muted mt-2 max-w-3xl">Le client peut payer l&apos;entreprise <b className="text-white">en espèces à la livraison</b> du produit ou du service vendu par le commercial. C&apos;est le mode de paiement habituel au Maroc : le client paie quand il reçoit, pas avant.</p>
          <ul className="mt-4 space-y-2.5 text-sm sm:text-base leading-relaxed db-muted">
            <li><b className="text-white">Le COD ne change pas la commission.</b> Une fois le client payé et la vente confirmée par l&apos;entreprise, celle-ci doit <b className="text-white">10 %</b> : <b className="text-white">7 %</b> au commercial et <b className="text-white">3 %</b> à Sellink, par virement sous <b className="text-white">15 jours</b>.</li>
            <li><b className="text-white">Sellink ne collecte pas l&apos;argent du COD.</b> Les espèces vont directement du client à l&apos;entreprise (ou à son livreur). Pas de séquestre, pas de fonds détenus par Sellink.</li>
            <li><b className="text-white">Preuve simple :</b> le commercial joint le reçu ou la confirmation du paiement à la livraison à sa déclaration de vente.</li>
            <li><b className="text-white">Frais éventuels :</b> si l&apos;entreprise applique un surcoût COD ou des frais de livraison, c&apos;est elle qui les fixe et les annonce au client avant la vente. Sellink n&apos;ajoute aucun montant.</li>
            <li><b className="text-white">Refus ou retour à la livraison :</b> si le client refuse ou retourne sous 14 jours, la vente n&apos;est pas confirmée et aucune commission n&apos;est due.</li>
          </ul>
        </section>

        {/* Statuts */}
        <section id="statuts" className="mt-10 scroll-mt-28" aria-labelledby="statuts-h">
          <h2 id="statuts-h" className="text-xl sm:text-2xl font-extrabold">Les statuts, sans ambiguïté</h2>
          <p className="db-muted text-sm mt-1.5">L&apos;état de la vente et l&apos;état du paiement sont visibles dans votre tableau de bord.</p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-5">
            {STATUSES.map(s => (
              <li key={s.label} className="db-panel p-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-extrabold text-sm">{s.label}</h3>
                  <span className="text-[11px] font-bold uppercase tracking-wide ms-auto db-muted">{s.who}</span>
                </div>
                <p className="text-sm mt-2 leading-relaxed db-muted">{s.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Preuves */}
        <section id="preuves" className="card p-5 sm:p-8 mt-5 scroll-mt-28" aria-labelledby="preuves-h">
          <div className="flex flex-wrap items-start gap-3 justify-between">
            <div className="min-w-0">
              <h2 id="preuves-h" className="text-xl sm:text-2xl font-extrabold">Preuve à joindre à la déclaration</h2>
              <p className="db-muted text-sm mt-1.5 max-w-2xl">Un document lisible : une date, un montant, un client. Sans preuve, l&apos;entreprise ne peut pas confirmer et le dossier n&apos;est pas payable. La pièce jointe réelle se dépose à la déclaration de vente, dans le tableau de bord (PDF, JPG ou PNG, 5 Mo maximum), et reste consultable par vous, l&apos;entreprise et l&apos;administration.</p>
            </div>
            <Link href="/dashboard#vente" className="btn btn-o !py-2.5 text-sm shrink-0">Déclarer une vente</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
            {PROOFS.map(p => {
              const Icon = p.icon;
              return (
                <div key={p.label} className="db-panel p-4 flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl grid place-items-center shrink-0 bg-white/5"><Icon size={19} /></span>
                  <div className="min-w-0"><p className="font-bold text-sm leading-snug">{p.label}</p><p className="text-xs db-muted">{p.hint}</p></div>
                  <Check size={17} className="text-emerald-500 ms-auto shrink-0" />
                </div>
              );
            })}
          </div>
          <label htmlFor="proof" className="mt-4 flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-white/20 bg-white/[0.03] px-4 py-7 text-center cursor-pointer hover:border-orange-500/60 transition">
            <Upload size={22} />
            <span className="text-sm font-bold">Préparer un justificatif (PDF, JPG, PNG)</span>
            <span className="text-xs db-muted">Vérification locale du nom et de la taille — aucun fichier n&apos;est envoyé à cette étape.</span>
            <input id="proof" type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="sr-only"
              onChange={e => setFiles([...Array.from(e.target.files ?? [])].map(f => `${f.name} · ${(f.size / 1024 / 1024).toFixed(2)} Mo`))} />
          </label>
          {files.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {files.map((f, i) => (
                <li key={f + i} className="flex items-center gap-2 text-sm db-panel px-3 py-2">
                  <FileText size={15} className="db-muted shrink-0" />
                  <span className="truncate min-w-0">{f}</span>
                  <button onClick={() => setFiles(files.filter((_, j) => j !== i))} className="ms-auto db-muted hover:text-red-400 shrink-0" aria-label={`Retirer ${f}`}><X size={15} /></button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Détail légal / technique, replié */}
        <section className="card px-5 sm:px-8 py-2 mt-5" aria-label="Détails : facture, moyens et délais">
          <details className="db-details" id="facture">
            <summary>Facture de commission</summary>
            <div className="db-details-body">
              <p>Dès la confirmation de la vente, Sellink émet une facture de commission à l&apos;entreprise. Elle contient :</p>
              <ul className="mt-2 space-y-1.5">
                {INVOICE_FIELDS.map(f => (
                  <li key={f} className="flex gap-2"><Check size={16} className="text-emerald-500 shrink-0 mt-0.5" />{f}</li>
                ))}
              </ul>
              <article className="db-panel p-5 mt-4" aria-label="Exemple de facture de commission">
                <p className="text-xs font-extrabold uppercase tracking-wider db-muted">Exemple — montant du simulateur</p>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between gap-3"><dt>Montant confirmé (hors livraison et taxes)</dt><dd className="font-bold whitespace-nowrap text-white">{MAD(a)}</dd></div>
                  <div className="flex justify-between gap-3"><dt>Part commercial 7 %</dt><dd className="font-bold whitespace-nowrap text-emerald-400">{MAD(rep)}</dd></div>
                  <div className="flex justify-between gap-3"><dt>Part Sellink 3 %</dt><dd className="font-bold whitespace-nowrap text-white">{MAD(platform)}</dd></div>
                  <div className="flex justify-between gap-3 border-t border-white/10 pt-2"><dt className="font-bold text-white">Total commission 10 %</dt><dd className="font-extrabold whitespace-nowrap text-white">{MAD(total)}</dd></div>
                </dl>
                <p className="text-[11px] mt-3">TVA marocaine 20 % mentionnée sur la facture lorsqu&apos;elle s&apos;applique. Le reçu imprimable de chaque vente est disponible depuis le tableau de bord. Le traitement fiscal définitif reste à valider avec un professionnel avant le lancement public.</p>
              </article>
              <p className="mt-3"><Link href="/dashboard#paiements">Voir mes ventes et paiements</Link> · <Link href="/remboursement">Politique d&apos;annulation et de remboursement</Link></p>
            </div>
          </details>

          <details className="db-details" id="moyens">
            <summary>Moyens de paiement et délais</summary>
            <div className="db-details-body">
              <div className="table-wrap">
                <table className="table-sellink min-w-[520px]">
                  <caption className="sr-only">Qui paie quoi, comment et sous quel délai</caption>
                  <thead><tr><th>Qui</th><th>Quoi</th><th>Moyen</th><th>Délai</th></tr></thead>
                  <tbody>
                    <tr><td className="font-bold">Entreprise</td><td>10 % de commission</td><td>Virement bancaire</td><td className="whitespace-nowrap">15 jours</td></tr>
                    <tr><td className="font-bold">Commercial</td><td>7 % de la vente</td><td>Reçu de l&apos;entreprise</td><td className="whitespace-nowrap">15 jours</td></tr>
                    <tr><td className="font-bold">Sellink</td><td>3 % de la vente</td><td>Reçu de l&apos;entreprise</td><td className="whitespace-nowrap">15 jours</td></tr>
                    <tr><td className="font-bold">Annulation</td><td>Commission annulée</td><td>—</td><td className="whitespace-nowrap">14 jours</td></tr>
                    <tr><td className="font-bold">Litige</td><td>Médiation Sellink</td><td>Preuves des deux parties</td><td className="whitespace-nowrap">10 jours ouvrés</td></tr>
                  </tbody>
                </table>
              </div>
              <ul className="mt-3 space-y-1.5">
                <li><b className="text-white">Virement uniquement :</b> pas de carte bancaire, pas de prélèvement, pas de portefeuille intermédiaire, aucun débit automatique. Les coordonnées de virement sont communiquées à la confirmation de la vente.</li>
                <li><b className="text-white">Pas de séquestre :</b> Sellink ne détient jamais les fonds. L&apos;entreprise et le commercial restent responsables du paiement, Sellink documente et arbitre.</li>
                <li><b className="text-white">Annulation sous 14 jours :</b> vente annulée ou produit retourné, la commission tombe ; si elle est déjà versée, elle est déduite du paiement suivant.</li>
              </ul>
              <p className="mt-3"><Link href="/conditions">Conditions d&apos;utilisation</Link> · <Link href="/mentions-legales">Mentions légales</Link> · <Link href="/tarifs">Tarifs</Link></p>
            </div>
          </details>
        </section>

        {/* FAQ */}
        <section id="faq-paiement" className="mt-10 scroll-mt-28" aria-labelledby="faq-h">
          <h2 id="faq-h" className="text-xl sm:text-2xl font-extrabold">Paiement : les réponses claires</h2>
          <div className="card px-5 sm:px-8 py-2 mt-5">
            {FAQ.map(([q, ans], i) => (
              <details key={q} className="db-details" open={i === 0}>
                <summary>{q}</summary>
                <p className="db-details-body">{ans}</p>
              </details>
            ))}
          </div>
          <div className="card p-5 mt-4 flex flex-wrap items-center gap-3">
            <p className="text-sm db-muted flex-1 min-w-56">Une question sur une vente, une facture ou un virement en cours ?</p>
            <Link href="/contact" className="btn btn-o !py-2.5 text-sm">Contacter Sellink</Link>
            <Link href="/aide" className="btn btn-p !py-2.5 text-sm">Centre d&apos;aide</Link>
          </div>
        </section>

        {/* CTA */}
        <section className="db-panel p-6 sm:p-9 mt-10">
          <h2 className="text-xl sm:text-3xl font-extrabold">Commencez sans payer.</h2>
          <p className="db-muted mt-2 max-w-2xl">La première commission n&apos;arrive qu&apos;après votre première vente confirmée. Publication gratuite, sans engagement, sans carte bancaire.</p>
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-5">
            <Link href="/inscription?role=company" className="btn btn-p !py-3">Créer un compte entreprise <ArrowRight size={16} /></Link>
            <Link href="/inscription?role=rep" className="btn btn-o !py-3">Créer un compte commercial</Link>
            <Link href="/tarifs" className="btn btn-ghost !py-3">Voir les tarifs</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
