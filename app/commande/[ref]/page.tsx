import { db, dbReady } from "@/lib/server";
import { notFound } from "next/navigation";
export const dynamic="force-dynamic";
export default async function Page({params}:{params:Promise<{ref:string}>}){ await dbReady(); const {ref}=await params;
 const o=(db().orders??[]).find(x=>x.ref===ref.toUpperCase()); if(!o) notFound();
 const steps=["nouvelle","confirmée","en livraison","livrée payée"]; const idx=steps.indexOf(o.status);
 return <main className="container-x py-10 max-w-2xl"><div className="card motion-card p-8">
 <h1 className="text-2xl font-extrabold">Commande {o.ref}</h1>
 <p className="mt-2 text-slate-600">{o.missionTitle} · {o.city} · {o.amount} MAD · paiement à la livraison</p>
 <p className="mt-4 font-bold">Statut : {o.status}</p>
 <ol className="grid grid-cols-4 gap-2 mt-6" aria-label="Progression">{steps.map((s,i)=><li key={s} className={`rounded-xl p-3 text-center text-xs font-bold ${i<=idx?"motion-gradient text-white":"bg-slate-100 text-slate-500"}`}>{s}</li>)}</ol>
 <p className="text-sm text-slate-500 mt-6">Sellink ne détient aucun fonds : le paiement COD se fait au livreur ou à l'entreprise.</p>
 </div></main>; }
