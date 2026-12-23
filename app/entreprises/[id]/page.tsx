"use client"; import { use } from "react"; import Link from "next/link"; import { useDB, Demo, Empty, MissionCard } from "@/components/ui";
import { ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, Building2, MapPin, Package, Users } from "lucide-react";
export default function Page({params}:{params:Promise<{id:string}>}){ const {id}=use(params); const {db}=useDB();
 if(!db) return <p className="p-10">Chargement…</p>; const u=db.users.find(x=>x.id===id&&x.role==="company"); if(!u) return <div className="max-w-3xl mx-auto px-4 py-10"><Empty text="Entreprise introuvable."/></div>;
 const missions=db.missions.filter(m=>m.companyId===id&&(m.status??"publiée")==="publiée");
 const website=(()=>{try{const url=new URL(u.website??"");return url.protocol==="https:"||url.protocol==="http:"?url.toString():"";}catch{return "";}})();
 return <div className="max-w-6xl mx-auto px-4 py-8 sm:py-10">
 <Link href="/entreprises" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800"><ArrowLeft size={16}/>Toutes les entreprises</Link>
 <section className="listing-hero p-6 sm:p-10 mt-4">
  <div className="flex flex-col sm:flex-row sm:items-start gap-5">
   <div className="avatar-mark company-mark w-16 h-16 sm:w-20 sm:h-20 rounded-2xl text-3xl">{u.name.charAt(0)}</div>
   <div className="min-w-0 flex-1"><div className="flex items-center flex-wrap gap-2">
    <h1 className="text-2xl sm:text-4xl font-extrabold">{u.name}</h1>{u.demo&&<Demo/>}
    {u.verificationStatus==="verified"&&<span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 rounded-full px-2 py-1"><BadgeCheck size={14}/>Vérifiée</span>}
   </div>
   <p className="text-gray-600 mt-2">{u.sector} · {u.city}</p>
   <p className="text-gray-700 leading-relaxed mt-4 max-w-3xl">{u.bio||"Cette entreprise n’a pas encore ajouté de présentation."}</p>
   <div className="flex flex-wrap gap-3 mt-5">
    <Link href={`/messages?to=${u.id}`} className="btn btn-p">Proposer une collaboration <ArrowRight size={16}/></Link>
    {website&&<a href={website} target="_blank" rel="noreferrer" className="btn btn-o">Site de l’entreprise <ArrowUpRight size={16}/></a>}
   </div>
   </div>
  </div>
 </section>

 <div className="grid lg:grid-cols-[1fr_300px] gap-6 mt-6 items-start">
  <div className="space-y-6">
   <section className="card p-6 sm:p-8">
    <p className="section-eyebrow">À propos</p><h2 className="text-xl font-extrabold mt-2">Activité de l’entreprise</h2>
    <p className="text-gray-600 leading-relaxed mt-3">{u.bio||"Aucune information d’activité n’a été renseignée pour le moment."}</p>
    {u.products&&<div className="flex gap-3 rounded-2xl bg-gray-50 p-4 mt-5"><Package className="shrink-0 text-emerald-800" size={20}/><div><h3 className="font-bold">Produits et services</h3><p className="text-sm text-gray-600 mt-1">{u.products}</p></div></div>}
    {u.targetCustomers&&<div className="flex gap-3 rounded-2xl bg-gray-50 p-4 mt-3"><Users className="shrink-0 text-emerald-800" size={20}/><div><h3 className="font-bold">Clients ciblés</h3><p className="text-sm text-gray-600 mt-1">{u.targetCustomers}</p></div></div>}
   </section>

   <section id="opportunites" className="scroll-mt-24">
    <div className="flex items-end justify-between gap-3"><div><p className="section-eyebrow">Rejoindre leur réseau</p><h2 className="text-xl sm:text-2xl font-extrabold mt-1">Opportunités commerciales</h2></div>
     <span className="text-sm text-gray-500">{missions.length} mission{missions.length===1?"":"s"} active{missions.length===1?"":"s"}</span></div>
    {missions.length>0?<div className="grid md:grid-cols-2 gap-4 mt-4">{missions.map(m=><MissionCard key={m.id} m={m}/>)}</div>
     :<div className="card p-7 text-center mt-4"><Building2 className="mx-auto text-gray-400" size={28}/><h3 className="font-bold mt-3">Pas de mission active pour le moment</h3><p className="text-sm text-gray-500 mt-1">Consultez les autres opportunités sur Sellink.</p><Link href="/missions" className="btn btn-o mt-4">Découvrir les missions</Link></div>}
   </section>
  </div>

  <aside className="card p-5 sm:p-6 lg:sticky lg:top-24">
   <p className="section-eyebrow">Informations</p><h2 className="font-extrabold text-lg mt-1">Entreprise</h2>
   <dl className="mt-4 space-y-4 text-sm">
    <div className="flex gap-3"><MapPin size={17} className="shrink-0 text-emerald-800"/><div><dt className="text-xs text-gray-500">Localisation</dt><dd className="font-semibold mt-0.5">{u.city}, Maroc</dd></div></div>
    <div className="flex gap-3"><Building2 size={17} className="shrink-0 text-emerald-800"/><div><dt className="text-xs text-gray-500">Secteur</dt><dd className="font-semibold mt-0.5">{u.sector}</dd></div></div>
    <div className="flex gap-3"><Package size={17} className="shrink-0 text-emerald-800"/><div><dt className="text-xs text-gray-500">Missions actives</dt><dd className="font-semibold mt-0.5">{missions.length}</dd></div></div>
   </dl>
   <div className="border-t border-gray-100 mt-5 pt-4"><p className="text-xs text-gray-500 leading-relaxed">Les coordonnées personnelles ne sont pas affichées publiquement. Contactez l’entreprise via la messagerie Sellink.</p>
    {website&&<a href={website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-800 mt-3">Visiter le site <ArrowUpRight size={14}/></a>}</div>
  </aside>
 </div>
 </div>;  }
