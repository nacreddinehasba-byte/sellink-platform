"use client";
// Écran d'administration (accès déjà filtré côté serveur par app/admin/layout.tsx).
import { useState } from "react"; import Link from "next/link";
import { useDB, Empty, Skeleton, StatusBadge, Demo, fmtDate } from "@/components/ui";
import { ShieldCheck, Search, Users, Briefcase, Wallet, LifeBuoy, TrendingUp } from "lucide-react";
export default function Page(){ const {db,act}=useDB(); const [q,setQ]=useState(""); const [msg,setMsg]=useState("");
 if(!db) return <Skeleton/>;
 const me=db.users.find(u=>u.id===db.session);
 if(!me) return <div className="max-w-md mx-auto px-4 py-14"><Empty text="Connectez-vous pour accéder à l'administration." cta="Connexion" href="/connexion"/></div>;
 if(!db.admin) return <div className="max-w-2xl mx-auto px-4 py-14"><div className="card p-8">
  <h1 className="text-2xl font-extrabold">Administration Sellink</h1>
  <p className="text-slate-600 mt-3">Cet espace est réservé au compte administrateur. Pour l'activer, définissez la variable d'environnement <code className="bg-slate-100 rounded px-1">SELLINK_ADMIN_EMAIL</code> avec l'email du compte propriétaire, puis reconnectez-vous avec ce compte. Aucun accès n'est accordé sans cette configuration.</p>
  <Link href="/dashboard" className="btn btn-p mt-5">Retour au tableau de bord</Link></div></div>;
 const a=db.admin;
 const match=(s:string)=>s.toLowerCase().includes(q.toLowerCase());
 const cards:[string,number][]=[["Utilisateurs",a.users.length],["Entreprises",a.users.filter(u=>u.role==="company").length],
  ["Agents",a.users.filter(u=>u.role==="rep").length],["Missions",a.missions.length],
  ["Candidatures",a.applications.length],["Ventes",a.sales.length],
  ["Litiges",a.sales.filter(s=>s.status==="litige").length],["Demandes support",a.contact.length]];
 const run=async(type:string,payload:Record<string,unknown>)=>{ const x=await act(type,payload); setMsg(x||"Action enregistrée."); };
 return <div className="container-x py-10">
  <p className="eyebrow inline-flex items-center gap-2"><ShieldCheck size={14} />Administration</p>
  <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-2">Pilotage de la plateforme</h1>
  <p className="text-slate-500 mt-1.5">Vue d'ensemble réelle. Les comptes « démo » sont étiquetés et ne représentent pas de vrais utilisateurs.</p>
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
   {cards.map(([k,v])=><div key={k} className="card card-hover p-5"><p className="text-sm font-semibold text-slate-500">{k}</p><p className="text-3xl font-extrabold mt-1 tabular-nums">{v}</p></div>)}
  </div>
  <div className="relative mt-6 max-w-md"><Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
   <input className="input !ps-9" placeholder="Rechercher dans les tableaux…" aria-label="Rechercher" value={q} onChange={e=>setQ(e.target.value)} /></div>
  {msg&&<p className="font-semibold mt-3 text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2 inline-block" role="status">{msg}</p>}
  {a.traffic && (
    <section className="card p-5 mt-6" aria-labelledby="trafic-h">
      <div className="flex flex-wrap items-baseline gap-3">
        <h2 id="trafic-h" className="font-extrabold text-xl inline-flex items-center gap-2"><TrendingUp size={19} className="text-[#2563EB]" />Trafic</h2>
        <p className="text-xs text-slate-500">Compteur interne : aucune adresse IP, aucun cookie, aucun identifiant conservé.</p>
      </div>
      {a.traffic.available ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
            <div><p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Vues 7 jours</p><p className="text-2xl font-extrabold tabular-nums">{a.traffic.total7d}</p></div>
            <div><p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Vues 30 jours</p><p className="text-2xl font-extrabold tabular-nums">{a.traffic.total30d}</p></div>
            <div><p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pages suivies</p><p className="text-2xl font-extrabold tabular-nums">{a.traffic.top.length}</p></div>
            <div><p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Jours mesurés</p><p className="text-2xl font-extrabold tabular-nums">{a.traffic.days.length}</p></div>
          </div>
          <div className="mt-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">Pages les plus vues (7 jours)</p>
            {a.traffic.top.length === 0
              ? <p className="text-sm text-slate-500">Aucune vue enregistrée pour l'instant.</p>
              : <ul className="space-y-1">{a.traffic.top.map((r) => (
                  <li key={r.path} className="flex items-center justify-between gap-3 text-sm">
                    <code className="text-slate-700 truncate">{r.path}</code>
                    <span className="font-extrabold tabular-nums text-slate-900">{r.count}</span>
                  </li>
                ))}</ul>}
          </div>
        </>
      ) : <p className="text-sm text-slate-500 mt-2">Compteur indisponible : le stockage SQLite n'est pas actif sur cette instance.</p>}
    </section>
  )}
  <h2 className="font-extrabold text-xl mt-8 inline-flex items-center gap-2"><Users size={19} className="text-[#2563EB]" />Utilisateurs</h2>
  <div className="card mt-3 overflow-x-auto"><table className="table-sellink">
   <thead><tr><th>Nom</th><th>Rôle</th><th>Ville</th><th>Secteur</th><th>Vérification</th></tr></thead>
   <tbody>{a.users.filter(u=>match(u.name+u.city+u.sector+u.role)).map(u=><tr key={u.id}>
    <td className="font-semibold">{u.name} {u.demo&&<Demo/>}</td><td>{u.role==="company"?"Entreprise":"Agent"}</td>
    <td>{u.city}</td><td>{u.sector}</td><td><span className={`badge ${u.verificationStatus==="verified"?"badge-green":"badge-gray"}`}>{u.verificationStatus??"non vérifié"}</span></td></tr>)}
   {a.users.length===0&&<tr><td colSpan={5} className="text-slate-500">Aucun utilisateur.</td></tr>}</tbody></table></div>
  <h2 className="font-extrabold text-xl mt-8 inline-flex items-center gap-2"><Briefcase size={19} className="text-[#2563EB]" />Missions</h2>
  <div className="space-y-3 mt-3">{a.missions.filter(m=>match(m.title+m.companyName+m.city)).map(m=>
   <div key={m.id} className="card p-4 flex flex-wrap items-center gap-3">
    <div className="grow min-w-56"><p className="font-bold">{m.title} {m.demo&&<Demo/>}</p>
    <p className="text-xs text-slate-500">{m.companyName} · {m.city} · {m.sector}</p></div>
    <StatusBadge status={m.status??"publiée"}/>
    {(m.status??"publiée")==="publiée"
     ?<button className="btn btn-o !py-1.5 text-sm" onClick={()=>run("adminMissionStatus",{id:m.id,status:"en pause"})}>Mettre en pause</button>
     :<button className="btn btn-p !py-1.5 text-sm" onClick={()=>run("adminMissionStatus",{id:m.id,status:"publiée"})}>Republier</button>}
   </div>)}</div>
  <h2 className="font-extrabold text-xl mt-8 inline-flex items-center gap-2"><Wallet size={19} className="text-[#2563EB]" />Ventes et litiges</h2>
  <div className="space-y-3 mt-3">{a.sales.filter(s=>match(s.missionTitle+s.repName+s.status)).map(s=>
   <div key={s.id} className="card p-4 flex flex-wrap items-center gap-3">
    <div className="grow min-w-56"><p className="font-bold">{s.missionTitle}</p>
    <p className="text-xs text-slate-500">{s.repName} · vente {s.amount} MAD · commission {s.commissionTotal} MAD (7 % {s.repShare} / 3 % {s.platformShare})</p></div>
    <StatusBadge status={s.status}/><StatusBadge status={s.paymentStatus}/>
    {s.status==="litige"&&<><button className="btn btn-p !py-1.5 text-sm" onClick={()=>run("adminResolveSale",{id:s.id,status:"confirmée"})}>Trancher : confirmée</button>
    <button className="btn btn-o !py-1.5 text-sm" onClick={()=>run("adminResolveSale",{id:s.id,status:"refusée"})}>Trancher : refusée</button></>}
   </div>)}
   {a.sales.length===0&&<Empty text="Aucune vente enregistrée pour le moment."/>}</div>
  <h2 className="font-extrabold text-xl mt-8 inline-flex items-center gap-2"><LifeBuoy size={19} className="text-[#2563EB]" />Demandes support</h2>
  <div className="space-y-2 mt-3">{a.contact.map((c,i)=>
   <div key={c.id??i} className="card p-4 text-sm flex flex-wrap gap-3"><span className="font-bold">{c.id}</span>
   <span>{c.subject}</span><StatusBadge status={c.status??"nouvelle"}/><span className="text-slate-500">{c.at?fmtDate(c.at):""}</span></div>)}
   {a.contact.length===0&&<Empty text="Aucune demande support."/>}</div>
 </div>; }
