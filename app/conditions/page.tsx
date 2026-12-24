import Link from "next/link";
export const metadata={title:"Conditions d'utilisation — Sellink",description:"Conditions Sellink : inscription gratuite, commission 10% après vente confirmée, virement sous 15 jours, annulation sous 14 jours."};
export default function Page(){ return <div className="max-w-3xl mx-auto px-4 py-12"><h1 className="text-3xl font-extrabold">Conditions d'utilisation</h1>
<div className="mt-6 space-y-4 text-gray-700 leading-relaxed">
<p>Sellink met en relation des entreprises et des commerciaux indépendants au Maroc. Sellink n'est pas l'employeur des commerciaux et ne garantit ni ventes ni revenus. Montants en dirhams (MAD), fuseau de référence Casablanca (GMT+1).</p>
<p>L'inscription est gratuite pour les deux rôles, Entreprise et Commercial, et la publication de missions est gratuite. Aucun abonnement n'est vendu aujourd'hui.</p>
<h2 className="font-extrabold text-xl text-gray-900 pt-2">Commission et paiement</h2>
<p>La commission est de 10 % du montant d'une vente confirmée, hors livraison et taxes : 7 % reviennent au commercial, 3 % à Sellink. C'est l'entreprise qui paie, par virement sous 15 jours après confirmation. Le prix payé par le client ne change pas. Sellink ne détient pas les fonds et ne collecte pas de paiement par carte : pas de séquestre. Une commission n'est marquée « payée » qu'après déclaration du paiement par l'entreprise et confirmation de réception par le commercial. Détail : <Link href="/paiement" className="text-[#2563EB] font-semibold">page Paiement</Link>.</p>
<h2 className="font-extrabold text-xl text-gray-900 pt-2">Confirmation, annulation, litiges</h2>
<p>Le commercial déclare chaque vente avec une preuve. L'entreprise confirme ou refuse avec un motif sous 7 jours ; sans réponse, le dossier passe en revue de litige, sans confirmation automatique. Annulation ou retour sous 14 jours après confirmation : la commission est annulée ou déduite du paiement suivant. Les désaccords sont médiés par Sellink sous 10 jours ouvrés, preuves des deux parties à l'appui. Déclarer deux fois la même vente est interdit et peut entraîner une suspension.</p>
<h2 className="font-extrabold text-xl text-gray-900 pt-2">Responsabilités</h2>
<p>Chaque utilisateur est responsable des informations de son profil, des missions qu'il publie et des ventes qu'il déclare. Les ventes déclarées sans preuve peuvent être refusées ou mises en litige.</p>
<p>Les profils et missions marqués « démo » sont des exemples de démonstration, pas de vraies entreprises ni de vraies offres. Aucun avis client n'est publié tant qu'il n'est pas réel et vérifiable.</p>
<p>Quand la TVA marocaine de 20 % s'applique à la facturation du service Sellink, elle est indiquée sur la facture.</p>
<div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm"><p className="font-bold">À faire relire avant lancement public</p>
<p>Ces conditions sont une version de travail. Un professionnel du droit marocain doit valider : le statut des commerciaux indépendants, les contrats de commission, la facturation et la TVA, et la protection des données personnelles (loi 09-08 et CNDP).</p></div>
<p className="text-sm">Voir aussi : <Link href="/mentions-legales" className="text-[#2563EB] font-semibold">Mentions légales</Link> · <Link href="/confidentialite" className="text-[#2563EB] font-semibold">Confidentialité</Link> · <Link href="/remboursement" className="text-[#2563EB] font-semibold">Annulation et remboursement</Link> · <Link href="/contact" className="text-[#2563EB] font-semibold">Contact</Link></p>
</div></div>; }
