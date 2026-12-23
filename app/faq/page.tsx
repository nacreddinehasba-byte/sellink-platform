export default function Page(){ const qa=[["Combien ça coûte pour commencer ?","Inscription gratuite. Publier une mission et créer un profil sont gratuits."],
["Quand est-ce que je paie ?","Après une vente confirmée : 10% du montant, dont 7% pour le commercial et 3% pour Sellink."],
["Et si le commercial ne vend rien ?","Vous ne payez rien. Il n'y a ni salaire fixe ni frais d'annonce."],
["Qui peut s'inscrire ?","Les entreprises qui ont un produit ou un service à vendre, et les commerciaux indépendants."],
["Comment la vente est-elle confirmée ?","La vente est enregistrée sur la plateforme et confirmée par les deux parties, avec un contrat. C'est ce suivi qui distingue Sellink d'une simple annonce."]];
 return <div className="max-w-3xl mx-auto px-4 py-12"><h1 className="text-3xl font-extrabold">Questions fréquentes</h1>
 <div className="space-y-3 mt-8">{qa.map(([q,a])=><details key={q} className="card p-5"><summary className="font-bold cursor-pointer">{q}</summary><p className="text-gray-600 mt-2">{a}</p></details>)}</div></div>; }
