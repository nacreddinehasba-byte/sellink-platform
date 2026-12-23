import Link from "next/link";
export const metadata={title:"Centre d'aide — Sellink",description:"Aide Sellink : compte, missions, candidatures, ventes et commissions."};
const items:[string,string][]=[
["Créer un compte","Inscription gratuite, en tant qu'entreprise ou commercial indépendant. Complétez votre profil (ville, secteur, langues, téléphone +212 ; ICE/RC pour les entreprises)."],
["Publier une mission (entreprise)","Tableau de bord → Publier une mission. Vous pouvez mettre en pause, fermer ou rouvrir chaque mission."],
["Postuler (commercial)","Missions → ouvrir une mission → envoyer votre message. Une seule candidature par mission."],
["Déclarer une vente","Après une candidature acceptée : tableau de bord → Déclarer une vente, avec référence client et preuve. L'entreprise confirme, refuse ou ouvre un litige."],
["Commission","10% après vente confirmée : 7% commercial, 3% Sellink. Le paiement est déclaré par l'entreprise puis confirmé par le commercial."],
["Problème ou litige","Utilisez le statut litige sur la vente concernée et contactez-nous via la page Contact."]];
export default function Page(){ return <div className="max-w-3xl mx-auto px-4 py-12">
<h1 className="text-3xl font-extrabold">Centre d'aide</h1>
<div className="space-y-4 mt-6">{items.map(([t,d])=><div key={t} className="card p-6"><h2 className="font-bold">{t}</h2><p className="text-gray-600 mt-1">{d}</p></div>)}</div>
<Link href="/contact" className="btn btn-p mt-6">Nous contacter</Link></div>; }
