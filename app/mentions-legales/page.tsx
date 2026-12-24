import Link from "next/link";
export const metadata={title:"Mentions légales — Sellink",description:"Mentions légales de Sellink : service, contact, hébergement et responsabilités."};
export default function Page(){ return <div className="max-w-3xl mx-auto px-4 py-12">
<h1 className="text-3xl font-extrabold">Mentions légales</h1>
<div className="mt-6 space-y-4 text-gray-700 leading-relaxed">
<p><b>Service :</b> Sellink, marketplace commerciale qui met en relation des entreprises et des commerciaux indépendants au Maroc. Sellink n'est pas l'employeur des commerciaux et ne garantit ni ventes ni revenus.</p>
<p><b>Contact :</b> <a href="mailto:nacreddinehasba@gmail.com" className="text-[#2563EB] font-semibold">nacreddinehasba@gmail.com</a> · WhatsApp <a href="https://wa.me/212600324491" target="_blank" rel="noopener noreferrer" className="text-[#10B981] font-semibold">0600 324491</a> · <Link href="/contact" className="text-[#2563EB] font-semibold">page Contact</Link></p>
<p><b>Zone et réglages :</b> service pensé pour le Maroc. Montants en dirhams (MAD), fuseau de référence Casablanca (GMT+1), français en langue principale, arabe disponible.</p>
<p><b>Hébergement :</b> site hébergé sur Vercel. Les données de démonstration marquées « démo » sont des exemples, pas de vraies entreprises ni de vraies offres.</p>
<p><b>Responsabilités :</b> chaque utilisateur répond des informations de son profil, des missions qu'il publie et des ventes qu'il déclare. Les conditions de chaque mission sont écrites sur la plateforme avant toute candidature.</p>
<div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm"><p className="font-bold">En cours de formalisation</p>
<p>La forme juridique définitive, l'identifiant fiscal et les numéros d'enregistrement seront publiés ici dès qu'ils existeront. Aucun numéro n'est affiché tant qu'il n'est pas réel. Un professionnel du droit marocain doit valider ces mentions avant lancement public.</p></div>
<p className="text-sm">Voir aussi : <Link href="/conditions" className="text-[#2563EB] font-semibold">Conditions d'utilisation</Link> · <Link href="/confidentialite" className="text-[#2563EB] font-semibold">Confidentialité</Link> · <Link href="/remboursement" className="text-[#2563EB] font-semibold">Annulation et remboursement</Link> · <Link href="/paiement" className="text-[#2563EB] font-semibold">Paiement</Link></p>
</div></div>; }
