import Link from "next/link";
export default function Page(){ const steps=[["L'entreprise publie une mission","Produit, zone, conditions. Inscription gratuite, publication gratuite."],
["Les commerciaux postulent","Chacun répond aux missions de son secteur et de sa ville. L'entreprise choisit."],
["La vente est confirmée","Le commercial vend, la vente est enregistrée et confirmée sur la plateforme, avec un contrat entre les deux parties."],
["La commission est payée","10% du montant confirmé : 7% pour le commercial, 3% pour Sellink. Si rien ne se vend, rien n'est payé."]];
 return <div className="max-w-4xl mx-auto px-4 py-12"><h1 className="text-3xl font-extrabold">Comment ça marche</h1>
 <div className="space-y-4 mt-8">{steps.map(([a,b],i)=><div key={a} className="card p-6 flex gap-4"><span className="w-9 h-9 shrink-0 rounded-full bg-[#2563EB] text-white grid place-items-center font-bold">{i+1}</span><div><h2 className="font-bold">{a}</h2><p className="text-gray-600 mt-1">{b}</p></div></div>)}</div>
 <div className="card p-6 mt-8"><h2 className="font-bold">Pourquoi pas simplement recruter ?</h2><p className="text-gray-600 mt-1">Un recrutement coûte du temps et un salaire fixe avant la première vente. Ici, le coût arrive après le résultat. Le commercial, lui, trouve des produits à vendre sans chercher un employeur.</p></div>
 <Link href="/inscription" className="btn btn-p mt-8">Commencer</Link></div>; }
