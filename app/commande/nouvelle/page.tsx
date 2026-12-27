"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
function Form(){
 const sp=useSearchParams(); const missionId=sp.get("mission")??""; const repId=sp.get("rep")??"";
 const [f,setF]=useState({customerName:"",phone:"",city:"Casablanca",address:"",qty:1,amount:"",note:"",website:""});
 const [err,setErr]=useState(""); const [ref,setRef]=useState(""); const [busy,setBusy]=useState(false);
 const set=(k:string,v:string|number)=>setF({...f,[k]:v});
 async function submit(e:React.FormEvent){ e.preventDefault(); setBusy(true); setErr("");
  const r=await fetch("/api/actions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"createOrder",missionId,repId,...f,amount:Number(f.amount)})});
  const j=await r.json().catch(()=>({})); setBusy(false);
  if(!r.ok){ setErr(j.error??"Commande refusée."); return; } setRef(j.reference); }
 if(ref) return <div className="card motion-card p-8 text-center"><p className="text-4xl" aria-hidden>✓</p><h1 className="text-2xl font-extrabold mt-3">Commande reçue</h1><p className="mt-2 text-slate-600">Référence <b>{ref}</b>. Vous paierez à la livraison (COD) au livreur ou à l'entreprise. Sellink ne détient aucun fonds.</p><Link className="btn btn-p mt-6 motion-pulse" href={`/commande/${ref}`}>Suivre ma commande</Link></div>;
 return <form onSubmit={submit} className="card p-6 sm:p-8 grid gap-4">
  <div><h1 className="text-2xl font-extrabold">Commander — paiement à la livraison</h1><p className="text-sm text-slate-600 mt-1">Aucun paiement en ligne. Vous payez le livreur ou l'entreprise à la réception.</p></div>
  {err&&<p role="alert" className="bg-red-50 text-red-700 rounded-xl p-3 text-sm font-semibold">{err}</p>}
  <label>Nom complet<input className="input mt-1.5" required value={f.customerName} onChange={e=>set("customerName",e.target.value)} /></label>
  <label>Téléphone (Maroc)<input className="input mt-1.5" required inputMode="tel" placeholder="06XXXXXXXX" value={f.phone} onChange={e=>set("phone",e.target.value)} /></label>
  <div className="grid sm:grid-cols-2 gap-4"><label>Ville<input className="input mt-1.5" required value={f.city} onChange={e=>set("city",e.target.value)} /></label>
  <label>Quantité<input className="input mt-1.5" type="number" min={1} max={1000} required value={f.qty} onChange={e=>set("qty",Number(e.target.value))} /></label></div>
  <label>Adresse de livraison<input className="input mt-1.5" required value={f.address} onChange={e=>set("address",e.target.value)} /></label>
  <label>Montant total convenu (MAD)<input className="input mt-1.5" type="number" min={1} required value={f.amount} onChange={e=>set("amount",e.target.value)} /></label>
  <label>Note (optionnel)<textarea className="input mt-1.5" value={f.note} onChange={e=>set("note",e.target.value)} /></label>
  <input className="hidden" tabIndex={-1} autoComplete="off" value={f.website} onChange={e=>set("website",e.target.value)} aria-hidden="true" />
  <button className="btn btn-p min-h-[44px]" disabled={busy||!missionId}>{busy?"Envoi…":"Confirmer la commande COD"}</button>
  {!missionId&&<p className="text-sm text-red-600">Mission manquante : ouvrez une mission puis « Commander (COD) ».</p>}
 </form>;
}
export default function Page(){ return <main className="container-x py-10 max-w-2xl"><Suspense><Form/></Suspense></main>; }
