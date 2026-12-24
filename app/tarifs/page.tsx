import Link from "next/link";
export const metadata={title:"Tarifs — Sellink",description:"Inscription gratuite, 0 MAD. Commission de 10% après vente confirmée : 7% commercial, 3% Sellink, payée par l'entreprise par virement sous 15 jours."};
export default function Page(){ return <div className="max-w-3xl mx-auto px-4 py-12">
<p className="eyebrow">Tarifs</p>
<h1 className="text-3xl font-extrabold mt-1">0 MAD pour commencer.</h1>
<p className="text-gray-600 mt-3">Montants en dirhams (MAD). Fuseau de référence : Casablanca (GMT+1).</p>
<div className="grid sm:grid-cols-2 gap-4 mt-6">
 <article className="card p-7"><p className="text-sm font-bold text-gray-500">ENTREPRISE</p>
  <p className="text-3xl font-extrabold mt-1">0 MAD</p>
  <p className="text-gray-600 mt-2 text-sm">Inscription gratuite, publication de missions gratuite. Vous payez la commission seulement après une vente confirmée.</p>
  <Link href="/inscription?role=company" className="btn btn-p mt-4">Créer un compte entreprise</Link></article>
 <article className="card p-7"><p className="text-sm font-bold text-gray-500">COMMERCIAL</p>
  <p className="text-3xl font-extrabold mt-1">0 MAD</p>
  <p className="text-gray-600 mt-2 text-sm">Inscription gratuite, profil gratuit, candidatures gratuites. Vous touchez 7 % sur chaque vente confirmée éligible.</p>
  <Link href="/inscription?role=rep" className="btn btn-p mt-4">Créer un compte commercial</Link></article>
</div>
<div className="card p-7 mt-4"><p className="text-xl font-bold">Commission après vente confirmée : 10 %</p>
<p className="text-gray-600 mt-2">Quand une vente déclarée avec preuve est confirmée par l'entreprise, la commission totale est de <b>10 % du montant confirmé</b>, hors livraison et taxes : <b>7 %</b> pour le commercial, <b>3 %</b> pour Sellink. Exemple : vente de 10 000 MAD → 700 MAD commercial + 300 MAD Sellink.</p>
<p className="text-gray-600 mt-2">C'est l'entreprise qui paie, par virement sous <b>15 jours</b> après confirmation. Le prix payé par le client ne change pas. Annulation ou retour sous <b>14 jours</b> : commission annulée. Sellink ne détient pas les fonds : pas de séquestre, pas de paiement par carte collecté.</p>
<p className="text-gray-600 mt-2">Quand la TVA marocaine de 20 % s'applique à la facturation du service Sellink, elle est indiquée sur la facture.</p>
<Link href="/paiement" className="text-[#2563EB] font-semibold mt-3 inline-block">Calculer une commission et voir le déroulé du paiement →</Link></div>
</div>; }
