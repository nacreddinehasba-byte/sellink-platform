import Link from "next/link";
export const metadata={title:"Annulation et remboursement — Sellink",description:"Annulation ou retour sous 14 jours : la commission Sellink est annulée ou déduite du paiement suivant."};
export default function Page(){ return <div className="max-w-3xl mx-auto px-4 py-12">
<h1 className="text-3xl font-extrabold">Annulation et remboursement</h1>
<div className="mt-6 space-y-4 text-gray-700 leading-relaxed">
<p>L'inscription et la publication de missions sont gratuites : il n'y a donc rien à rembourser avant une vente. La seule somme en jeu est la commission de 10 % après une vente confirmée (7 % commercial, 3 % Sellink).</p>
<h2 className="font-extrabold text-xl text-gray-900 pt-2">Annulation ou retour sous 14 jours</h2>
<p>Si le client annule ou retourne le produit sous <b>14 jours</b> après la confirmation de la vente, la commission est <b>annulée</b>. Si elle a déjà été versée, elle est déduite du paiement suivant. L'entreprise signale l'annulation avec une preuve (retour, remboursement client, annulation de commande).</p>
<h2 className="font-extrabold text-xl text-gray-900 pt-2">Après 14 jours</h2>
<p>Le cas est traité en désaccord : preuves des deux parties, médiation Sellink sous <b>10 jours ouvrés</b>, décision enregistrée sur la plateforme.</p>
<h2 className="font-extrabold text-xl text-gray-900 pt-2">Ce que Sellink ne fait pas</h2>
<p>Sellink ne détient pas les fonds et ne collecte pas de paiement par carte : il n'y a pas de séquestre à rembourser. Les paiements se font par virement, de l'entreprise vers le commercial et vers Sellink, sous 15 jours après confirmation.</p>
<p>Une question sur un cas précis ? <a href="mailto:nacreddinehasba@gmail.com" className="text-[#2563EB] font-semibold">nacreddinehasba@gmail.com</a> · WhatsApp <a href="https://wa.me/212600324491" target="_blank" rel="noopener noreferrer" className="text-[#10B981] font-semibold">0600 324491</a> · <Link href="/paiement" className="text-[#2563EB] font-semibold">Comment le paiement fonctionne</Link></p>
</div></div>; }
