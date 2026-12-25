"use client";
import Link from "next/link"; import { useState } from "react";
const fmt=(n:number)=>new Intl.NumberFormat("fr-FR",{maximumFractionDigits:0}).format(Math.round(n))+" MAD";
const FLOW=[
 ["1","Vente réalisée","Le commercial vend le produit ou le service de l'entreprise, dans les conditions écrites dans la mission."],
 ["2","Déclaration avec preuve","Le commercial déclare la vente sur Sellink et joint une preuve : facture, bon de commande signé ou preuve du paiement du client."],
 ["3","Confirmation sous 7 jours","L'entreprise confirme ou refuse avec un motif. Sans réponse, le dossier passe en revue de litige : rien n'est confirmé automatiquement."],
 ["4","Commission calculée","10 % du montant confirmé, hors livraison et taxes : 7 % pour le commercial, 3 % pour Sellink. Le prix payé par le client ne change pas."],
 ["5","Virement sous 15 jours","L'entreprise paie par virement bancaire : 7 % au commercial, 3 % à Sellink. Aucun paiement n'est marqué « payé » avant confirmation de réception par le commercial."],
];
export default function Page(){ const [amount,setAmount]=useState(10000);
 const a=Math.max(0,Math.round(amount)||0);
 return <div className="container-x py-12">
 <p className="eyebrow">Paiement & commissions</p>
 <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-2">Vous payez après la vente. Pas avant.</h1>
 <p className="text-slate-600 mt-3 max-w-3xl">Inscription gratuite, publication de mission gratuite, aucun abonnement. Le seul coût est une commission de <b>10 % après une vente confirmée</b> : <b>7 %</b> pour le commercial, <b>3 %</b> pour Sellink. Montants en dirhams (MAD), fuseau de référence Casablanca (GMT+1).</p>

 <section className="card p-6 sm:p-8 mt-8" aria-labelledby="calc-h">
  <h2 id="calc-h" className="text-2xl font-extrabold">Calculez la commission</h2>
  <div className="grid lg:grid-cols-2 gap-8 mt-5">
   <div>
    <label htmlFor="amount">Montant d'une vente confirmée (MAD)</label>
    <input id="amount" type="number" min="0" max="10000000" step="100" value={amount}
     onChange={e=>setAmount(Number(e.target.value))} className="input mt-2 text-lg font-bold"/>
    <input type="range" min="0" max="100000" step="500" value={Math.min(a,100000)} aria-label="Montant (curseur)"
     onChange={e=>setAmount(Number(e.target.value))} className="w-full mt-4 accent-[#2563EB]"/>
    <p className="text-sm text-slate-500 mt-3">Exemple illustratif, pas un revenu garanti. La base de calcul exclut la livraison et les taxes.</p>
   </div>
   <dl className="space-y-3" aria-live="polite">
    <div className="flex justify-between border-b border-slate-200 pb-3"><dt className="text-slate-600 font-semibold">Vente confirmée</dt><dd className="font-extrabold">{fmt(a)}</dd></div>
    <div className="flex justify-between"><dt className="text-slate-600 font-semibold">Commercial (7 %)</dt><dd className="font-extrabold text-emerald-600">{fmt(a*0.07)}</dd></div>
    <div className="flex justify-between"><dt className="text-slate-600 font-semibold">Sellink (3 %)</dt><dd className="font-extrabold">{fmt(a*0.03)}</dd></div>
    <div className="flex justify-between border-t border-slate-200 pt-3"><dt className="font-extrabold">Commission totale (10 %)</dt><dd className="font-extrabold text-[#2563EB]">{fmt(a*0.10)}</dd></div>
   </dl>
  </div>
 </section>

 <section className="mt-10" aria-labelledby="flow-h">
  <h2 id="flow-h" className="text-2xl font-extrabold">Comment le paiement se déroule</h2>
  <ol className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
   {FLOW.map(([n,title,d])=><li key={n} className="card p-6"><p className="text-3xl font-extrabold text-[#2563EB]">{n}</p>
    <h3 className="font-bold mt-2">{title}</h3><p className="text-sm text-slate-600 mt-1">{d}</p></li>)}
   <li className="card p-6 bg-[#0A1128] !border-[#0A1128] text-white"><p className="text-3xl font-extrabold text-emerald-300">0</p>
    <h3 className="font-bold mt-2">Aucun frais avant la vente</h3>
    <p className="text-sm text-slate-300 mt-1">Pas de frais d'inscription, pas d'abonnement, pas de carte demandée pour commencer.</p></li>
  </ol>
 </section>

 <section className="grid sm:grid-cols-2 gap-4 mt-10">
  <article className="card p-6"><h2 className="font-extrabold text-lg">Annulation et retour : 14 jours</h2>
   <p className="text-sm text-slate-600 mt-2">Si la vente est annulée ou le produit retourné sous 14 jours après confirmation, la commission est annulée, ou déduite du paiement suivant si elle a déjà été versée. <Link href="/remboursement" className="text-[#2563EB] font-semibold">Politique d'annulation</Link></p></article>
  <article className="card p-6"><h2 className="font-extrabold text-lg">Pas de séquestre, en toute clarté</h2>
   <p className="text-sm text-slate-600 mt-2">Sellink ne détient pas les fonds et ne collecte pas de paiement par carte. L'entreprise paie directement par virement. Sellink suit les déclarations, les confirmations et les litiges, avec médiation sous 10 jours ouvrés.</p></article>
  <article className="card p-6"><h2 className="font-extrabold text-lg">TVA</h2>
   <p className="text-sm text-slate-600 mt-2">La commission se calcule sur le montant confirmé, hors livraison et taxes. Quand la TVA marocaine de 20 % s'applique à la facturation du service Sellink, elle est indiquée sur la facture. Le traitement fiscal définitif reste à valider avec un professionnel avant lancement public.</p></article>
  <article className="card p-6"><h2 className="font-extrabold text-lg">Une question sur un paiement ?</h2>
   <p className="text-sm text-slate-600 mt-2">Écrivez à <a href="mailto:nacreddinehasba@gmail.com" className="text-[#2563EB] font-semibold">nacreddinehasba@gmail.com</a> ou sur <a href="https://wa.me/212600324491" target="_blank" rel="noopener noreferrer" className="text-emerald-600 font-semibold">WhatsApp : 0600 324491</a>.</p></article>
 </section>

 <div className="bg-[#2563EB] text-white rounded-3xl p-8 mt-10">
  <h2 className="text-2xl font-extrabold">Commencez sans payer.</h2>
  <p className="text-blue-100 mt-2">La première commission n'arrive qu'après votre première vente confirmée.</p>
  <div className="flex flex-wrap gap-3 mt-5">
   <Link href="/inscription?role=company" className="btn bg-white text-[#0A1128]">Créer un compte entreprise</Link>
   <Link href="/inscription?role=rep" className="btn border border-white text-white">Créer un compte commercial</Link>
  </div>
 </div>
</div>; }
