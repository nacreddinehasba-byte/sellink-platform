import Link from "next/link";
export const metadata={title:"Tarifs — Sellink",description:"Inscription gratuite. Commission de 10% après vente confirmée : 7% commercial, 3% Sellink."};
export default function Page(){ return <div className="max-w-3xl mx-auto px-4 py-12">
<h1 className="text-3xl font-extrabold">Tarifs</h1>
<div className="card p-7 mt-6"><p className="text-xl font-bold">Inscription gratuite</p>
<p className="text-gray-600 mt-2">Entreprises et commerciaux indépendants créent leur compte sans frais. Aucun abonnement n'est vendu aujourd'hui.</p></div>
<div className="card p-7 mt-4"><p className="text-xl font-bold">Commission après vente confirmée</p>
<p className="text-gray-600 mt-2">Quand une vente déclarée est confirmée par l'entreprise, la commission totale est de <b>10% du montant</b> : <b>7%</b> pour le commercial, <b>3%</b> pour Sellink. Exemple : vente de 10 000 DH → 700 DH commercial + 300 DH Sellink.</p>
<p className="text-gray-600 mt-2">Qui paie la commission est choisi à la publication de chaque mission (entreprise ou partagée selon contrat). Aucun paiement n'est marqué « payé » avant confirmation de réception par le commercial.</p></div>
<Link href="/inscription" className="btn btn-p mt-6">Inscription gratuite</Link></div>; }
