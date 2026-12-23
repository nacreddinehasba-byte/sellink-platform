"use client"; import { useState } from "react"; import Link from "next/link";
import { useDB, Empty, Skeleton, StatusBadge, Demo } from "@/components/ui";
export default function Page(){ const {db,act}=useDB(); const [q,setQ]=useState(""); const [msg,setMsg]=useState("");
 if(!db) return <Skeleton/>;
 const me=db.users.find(u=>u.id===db.session);
 if(!me) return <div className="max-w-md mx-auto px-4 py-14"><Empty text="Connectez-vous pour accéder à l'administration." cta="Connexion" href="/connexion"/></div>;
 if(!db.admin) return <div className="max-w-2xl mx-auto px-4 py-14"><div className="card p-8">
  <h1 className="text-2xl font-extrabold">Administration Sellink</h1>
  <p className="text-gray-600 mt-3">Cet espace est réservé au compte administrateur. Pour l'activer, définissez la variable d'environnement <code className="bg-gray-100 rounded px-1">SELLINK_ADMIN_EMAIL</code> avec l'email du compte propriétaire, puis reconnectez-vous avec ce compte. Aucun accès n'est accordé sans cette configuration.</p>
  <Link href="/dashboard" className="btn btn-p mt-5">Retour au tableau de bord</Link></div></div>;
 const a=db.admin;
 const match=(s:string)=>s.toLowerCase().includes(q.toLowerCase());
 const cards:[string,number][]=[["Utilisateurs",a.users.length],["Entreprises",a.users.filter(u=>u.role==="company").length],
  ["Agents",a.users.filter(u=>u.role==="rep").length],["Missions",a.missions.length],
  ["Candidatures",a.applications.length],["Ventes",a.sales.length],
  ["Litiges",a.sales.filter(s=>s.status==="litige").length],["Demandes support",a.contact.length]];
 const overview:[string,number][]=[["Utilisateurs",a.users.length],["Missions",a.missions.length],["Candidatures",a.applications.length],["Ventes",a.sales.length]];
 const maxOverview=Math.max(1,...overview.map(([,value])=>value));
 const run=async(type:string,payload:Record<string,unknown>)=>{ const x=await act(type,payload); setMsg(x||"Action enregistrée."); };
 return <div className="max-w-7xl mx-auto px-4 py-10">
  <h1 className="text-3xl font-extrabold">Administration</h1>
  <p className="text-gray-500 mt-1">Vue d'ensemble réelle de la plateforme. Les comptes « démo » sont étiquetés.</p>
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
   {cards.map(([k,v])=><div key={k} className="dashboard-metric card p-5"><p className="text-sm text-gray-500">{k}</p><p className="text-3xl font-extrabold mt-1">{v}</p></div>)}
  </div>
  <nav className="filter-panel flex flex-wrap gap-2 p-3 mt-6 text-sm font-semibold" aria-label="Sections d'administration">
   {[["#utilisateurs","Utilisateurs"],["#missions","Missions"],["#ventes","Ventes et litiges"],["#support","Support"]].map(([href,label])=><a key={href} href={href} className="rounded-lg px-3 py-2 hover:bg-emerald-50 hover:text-emerald-800">{label}</a>)}
  </nav>
  <section className="card p-5 sm:p-6 mt-6" aria-labelledby="admin-chart-title">
   <p className="section-eyebrow">Données de démonstration et comptes réels</p><h2 id="admin-chart-title" className="font-extrabold text-lg mt-1">Volumes enregistrés</h2>
   <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5">
    {overview.map(([label,value])=><div key={label} className="rounded-xl bg-gray-50 p-4">
     <div className="flex items-center justify-between gap-2"><span className="text-sm text-gray-600">{label}</span><b>{value}</b></div>
     <div className="h-2 bg-gray-200 rounded-full mt-3" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={maxOverview}>
      <div className="h-2 bg-emerald-700 rounded-full" style={{width:`${value?Math.max(4,value/maxOverview*100):0}%`}}/></div>
    </div>)}
   </div>
   <p className="text-xs text-gray-500 mt-4">Comptages calculés à partir des enregistrements actuels. Les éléments marqués « démo » sont des exemples.</p>
  </section>
  <input className="input mt-6 max-w-md" placeholder="Rechercher dans les tableaux…" aria-label="Rechercher" value={q} onChange={e=>setQ(e.target.value)}/>
  {msg&&<p className="font-semibold mt-3">{msg}</p>}
  <h2 id="utilisateurs" className="font-extrabold text-xl mt-8">Utilisateurs</h2>
  <div className="table-wrap mt-3"><table className="w-full text-sm">
   <thead><tr className="text-start text-gray-500 border-b"><th className="p-3">Nom</th><th className="p-3">Rôle</th><th className="p-3">Ville</th><th className="p-3">Secteur</th><th className="p-3">Vérification</th></tr></thead>
   <tbody>{a.users.filter(u=>match(u.name+u.city+u.sector+u.role)).map(u=><tr key={u.id} className="border-b last:border-0">
    <td className="p-3 font-semibold">{u.name} {u.demo&&<Demo/>}</td><td className="p-3">{u.role==="company"?"Entreprise":"Agent"}</td>
    <td className="p-3">{u.city}</td><td className="p-3">{u.sector}</td><td className="p-3">{u.verificationStatus??"unverified"}</td></tr>)}</tbody></table></div>
  <h2 id="missions" className="font-extrabold text-xl mt-8">Missions</h2>
  <div className="space-y-3 mt-3">{a.missions.filter(m=>match(m.title+m.companyName+m.city)).map(m=>
   <div key={m.id} className="card p-4 flex flex-wrap items-center gap-3">
    <div className="grow min-w-56"><p className="font-bold">{m.title} {m.demo&&<Demo/>}</p>
    <p className="text-xs text-gray-500">{m.companyName} · {m.city} · {m.sector}</p></div>
    <StatusBadge status={m.status??"publiée"}/>
    {(m.status??"publiée")==="publiée"
     ?<button className="btn btn-o !py-1.5 text-sm" onClick={()=>run("adminMissionStatus",{id:m.id,status:"en pause"})}>Mettre en pause</button>
     :<button className="btn btn-p !py-1.5 text-sm" onClick={()=>run("adminMissionStatus",{id:m.id,status:"publiée"})}>Republier</button>}
   </div>)}</div>
  <h2 id="ventes" className="font-extrabold text-xl mt-8">Ventes et litiges</h2>
  <div className="space-y-3 mt-3">{a.sales.filter(s=>match(s.missionTitle+s.repName+s.status)).map(s=>
   <div key={s.id} className="card p-4 flex flex-wrap items-center gap-3">
    <div className="grow min-w-56"><p className="font-bold">{s.missionTitle}</p>
    <p className="text-xs text-gray-500">{s.repName} · {s.amount} DH · commission {s.commissionTotal} DH (7 % {s.repShare} / 3 % {s.platformShare})</p></div>
    <StatusBadge status={s.status}/><StatusBadge status={s.paymentStatus}/>
    {s.status==="litige"&&<><button className="btn btn-p !py-1.5 text-sm" onClick={()=>run("adminResolveSale",{id:s.id,status:"confirmée"})}>Trancher : confirmée</button>
    <button className="btn btn-o !py-1.5 text-sm" onClick={()=>run("adminResolveSale",{id:s.id,status:"refusée"})}>Trancher : refusée</button></>}
   </div>)}
   {a.sales.length===0&&<Empty text="Aucune vente enregistrée pour le moment."/>}</div>
  <h2 id="support" className="font-extrabold text-xl mt-8">Demandes support</h2>
  <div className="space-y-2 mt-3">{a.contact.map((c,i)=>
   <div key={c.id??i} className="card p-4 text-sm flex flex-wrap gap-3"><span className="font-bold">{c.id}</span>
   <span>{c.subject}</span><StatusBadge status={c.status??"nouvelle"}/><span className="text-gray-400">{c.at?.slice(0,10)}</span></div>)}
   {a.contact.length===0&&<Empty text="Aucune demande support."/>}</div>
 </div>; }
