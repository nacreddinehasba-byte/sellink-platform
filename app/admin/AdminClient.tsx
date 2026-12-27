"use client";
// Administration 2.0 — sidebar, KPI sparklines, funnel, villes, heatmap,
// charts, dark toggle. Données réelles uniquement (db.admin), démo étiquetée.
import { useEffect, useState } from "react"; import Link from "next/link";
import { useDB, Empty, Skeleton, StatusBadge, Demo, fmtDate } from "@/components/ui";
import { ShieldCheck, Search, Users, Briefcase, Wallet, LifeBuoy, TrendingUp, LayoutDashboard, Globe2, Moon, Sun, Filter, MapPin, Activity, BarChart3 } from "lucide-react";
import "./admin.css";
import "@/components/dashboard.css";
import { V22Hero, V22Calendar, V22Members, V22Notifications, V22FocusImpact } from "@/components/dashboard-v22";

const dayKey=(d:Date)=>d.toISOString().slice(0,10);
function buckets(dates:(string|undefined)[],days=14){const out=new Array(days).fill(0);const now=new Date();
 for(const s of dates){if(!s)continue;const diff=Math.floor((Date.parse(dayKey(now))-Date.parse(s.slice(0,10)))/864e5);
  if(diff>=0&&diff<days)out[days-1-diff]++;}
 return out;}
function Spark({data,label}:{data:number[];label:string}){const max=Math.max(1,...data);
 const pts=data.map((v,i)=>`${(i/(data.length-1))*96},${30-(v/max)*26}`).join(" ");
 return <svg width="96" height="34" viewBox="0 0 96 34" role="img" aria-label={label}>
  <polyline points={pts} fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"/></svg>;}

export default function Page(){ const {db,act}=useDB(); const [q,setQ]=useState(""); const [msg,setMsg]=useState("");
 const [theme,setTheme]=useState<"light"|"dark">("dark");
 useEffect(()=>{const t=localStorage.getItem("sellink-admin-theme");if(t==="dark"||t==="light")setTheme(t);},[]);
 const toggle=()=>{const t=theme==="light"?"dark":"light";setTheme(t);localStorage.setItem("sellink-admin-theme",t);};
 if(!db) return <Skeleton/>;
 const me=db.users.find(u=>u.id===db.session);
 if(!me) return <div className="max-w-md mx-auto px-4 py-14"><Empty text="Connectez-vous pour accéder à l'administration." cta="Connexion" href="/connexion?next=%2Fadmin"/></div>;
 if(!db.admin) return <div className="max-w-2xl mx-auto px-4 py-14"><div className="card p-8">
  <h1 className="text-2xl font-extrabold">Administration Sellink</h1>
  <p className="text-slate-600 mt-3">Cet espace est réservé au compte administrateur. Pour l'activer, définissez la variable d'environnement <code className="bg-slate-100 rounded px-1">SELLINK_ADMIN_EMAIL</code> avec l'email du compte propriétaire, puis reconnectez-vous avec ce compte. Aucun accès n'est accordé sans cette configuration.</p>
  <Link href="/dashboard" className="btn btn-p mt-5">Retour au tableau de bord</Link></div></div>;
 const a=db.admin;
 const match=(s:string)=>s.toLowerCase().includes(q.toLowerCase());
 const trafficDays=[...(a.traffic?.days??[])].reverse();
 const cards:{k:string;v:number;spark:number[]}[]=[
  {k:"Utilisateurs",v:a.users.length,spark:buckets(a.users.map(u=>u.createdAt))},
  {k:"Entreprises",v:a.users.filter(u=>u.role==="company").length,spark:buckets(a.users.filter(u=>u.role==="company").map(u=>u.createdAt))},
  {k:"Agents",v:a.users.filter(u=>u.role==="rep").length,spark:buckets(a.users.filter(u=>u.role==="rep").map(u=>u.createdAt))},
  {k:"Missions",v:a.missions.length,spark:buckets(a.missions.map(m=>m.createdAt))},
  {k:"Candidatures",v:a.applications.length,spark:buckets(a.applications.map(x=>x.createdAt))},
  {k:"Ventes",v:a.sales.length,spark:buckets(a.sales.map(s=>s.createdAt))},
  {k:"Litiges",v:a.sales.filter(s=>s.status==="litige").length,spark:buckets(a.sales.filter(s=>s.status==="litige").map(s=>s.createdAt))},
  {k:"Demandes support",v:a.contact.length,spark:buckets(a.contact.map(c=>c.at))}];
 const funnel:[string,number][]=[["Missions",a.missions.length],["Candidatures",a.applications.length],
  ["Acceptées",a.applications.filter(x=>x.status==="acceptée").length],["Ventes",a.sales.length],
  ["Payées",a.sales.filter(s=>s.paymentStatus==="payée").length]];
 const funnelMax=Math.max(1,...funnel.map(f=>f[1]));
 const cities=new Map<string,number>();
 for(const u of a.users)if(u.city)cities.set(u.city,(cities.get(u.city)??0)+1);
 for(const m of a.missions)if(m.city)cities.set(m.city,(cities.get(m.city)??0)+1);
 const cityRows=[...cities.entries()].sort((x,y)=>y[1]-x[1]).slice(0,8);
 const cityMax=Math.max(1,...cityRows.map(c=>c[1]));
 const sales14=buckets(a.sales.map(s=>s.createdAt));const salesMax=Math.max(1,...sales14);
 const heat=trafficDays.slice(-30);const heatMax=Math.max(1,...heat.map(d=>d.count));
 const run=async(type:string,payload:Record<string,unknown>)=>{ const x=await act(type,payload); setMsg(x||"Action enregistrée."); };
 const nav:[string,string,React.ReactNode][]=[["#apercu","Aperçu",<LayoutDashboard key="i" size={20}/>],
  ["#trafic","Trafic",<TrendingUp key="i" size={20}/>],["#utilisateurs","Membres",<Users key="i" size={20}/>],
  ["#missions","Missions",<Briefcase key="i" size={20}/>],["#ventes","Ventes",<Wallet key="i" size={20}/>],
  ["#support","Support",<LifeBuoy key="i" size={20}/>]];
 const demoCount=a.users.filter(u=>u.demo).length;
 const v22Members=[...a.users].sort((x,y)=>Number(y.demo??false)-Number(x.demo??false)).slice(0,6)
  .map(u=>({id:u.id,name:u.name,demo:u.demo,sub:`${u.role==="company"?"Entreprise":"Commercial"} · ${u.city} · ${u.sector}`}));
 const v22Events=[
  ...a.sales.filter(x=>x.confirmDeadline&&x.status==="déclarée").map(x=>({date:x.confirmDeadline as string,label:`Confirmer : ${x.missionTitle}`})),
  ...a.sales.filter(x=>x.transferDeadline&&x.status==="confirmée"&&x.paymentStatus==="à payer").map(x=>({date:x.transferDeadline as string,label:`Paiement dû : ${x.missionTitle}`})),
  ...a.contact.filter(c=>c.at).map(c=>({date:c.at,label:`Support : ${c.subject??c.id??"demande"}`}))];
 const focusPct=a.missions.length?Math.round((a.applications.filter(x=>x.status==="acceptée").length/Math.max(1,a.applications.length))*100):0;
 return <div className="adm-shell v22" data-theme={theme}><div className="container-x py-6 lg:py-8"><div className="v22-layout">
  <aside className="v22-rail" aria-label="Administration">
   <span className="v22-rail-avatar" aria-hidden="true"><ShieldCheck size={26} className="text-[#38BDF8]"/></span>
   <nav className="contents" aria-label="Navigation administration">{nav.map(([h,l,icon])=>
    <a key={h} href={h} className="v22-rail-link" aria-label={l} title={l}>{icon}<span>{l}</span></a>)}
    <Link href="/dashboard" className="v22-rail-link" aria-label="Tableau de bord" title="Tableau de bord"><LayoutDashboard size={20}/><span>Dashboard</span></Link>
    <Link href="/" className="v22-rail-link" aria-label="Voir le site" title="Voir le site"><Globe2 size={20}/><span>Site</span></Link></nav>
  </aside>
  <div className="adm-main v22-main">
  <div className="flex flex-wrap items-start justify-between gap-3" id="apercu">
   <div><h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Pilotage de la plateforme</h1>
   <p className="text-slate-500 mt-1.5">Vue d'ensemble réelle. Les comptes « démo » sont étiquetés et ne représentent pas de vrais utilisateurs.</p></div>
   <button type="button" className="adm-toggle" onClick={toggle} aria-pressed={theme==="dark"} aria-label="Mode sombre">
    {theme==="light"?<Moon size={17}/>:<Sun size={17}/>}Mode sombre</button>
  </div>
  <V22Hero eyebrow="Administration · Dashboard V22" badge={demoCount?`${demoCount} compte(s) démo étiqueté(s)`:"Données réelles"}
   title="Pilotage de la plateforme, en un coup d'œil."
   subtitle={`${a.users.length} utilisateur(s) · ${a.missions.length} mission(s) · ${a.sales.length} vente(s) · ${a.contact.length} demande(s) support. Les comptes démo sont étiquetés et ne représentent pas de vrais utilisateurs.`}
   ctaLabel="Voir les utilisateurs" ctaHref="#utilisateurs" secondaryLabel="Demandes support" secondaryHref="#support"/>
  <div className="v22-grid">
   <V22Calendar title="Calendrier & échéances" events={v22Events}
    note="Aucune échéance à venir : confirmations, paiements dus et demandes support datées apparaîtront ici."/>
   <V22Notifications title="Notifications plateforme"
    items={a.contact.map((c,i)=>({id:c.id??String(i),text:`Support : ${c.subject??"demande"} (${c.status??"nouvelle"})`,link:"#support",read:c.status!=="nouvelle"&&!!c.status,at:c.at}))}
    empty="Aucune notification. Les demandes support et alertes plateforme apparaîtront ici."/>
   <V22Members title="Membres récents" members={v22Members}
    empty="Aucun membre enregistré pour le moment." ctaLabel="Tous les utilisateurs" ctaHref="#utilisateurs"/>
   <V22FocusImpact focusPct={focusPct} focusLabel="Candidatures acceptées"
    impact={[{label:"Missions",value:a.missions.length},{label:"Candidatures",value:a.applications.length},
     {label:"Ventes",value:a.sales.length},{label:"Payées",value:a.sales.filter(x=>x.paymentStatus==="payée").length}]}
    note="Chiffres réels de la plateforme ; les comptes et missions démo restent étiquetés « démo » dans les tableaux."/>
  </div>
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
   {cards.map(c=><div key={c.k} className="card adm-kpi v22-stat p-5"><p className="text-sm font-semibold text-slate-500">{c.k}</p>
    <p className="text-3xl font-extrabold mt-1 tabular-nums">{c.v}</p><Spark data={c.spark} label={c.k}/></div>)}
  </div>
  <div className="grid lg:grid-cols-2 gap-4 mt-4">
   <section className="card p-5" aria-labelledby="funnel-h">
    <h2 id="funnel-h" className="font-extrabold text-lg inline-flex items-center gap-2"><Filter size={18} className="text-[#38BDF8]"/>Entonnoir de conversion</h2>
    <div className="adm-funnel mt-4">{funnel.map(([l,v])=><div key={l} className="adm-funnel-row">
     <div className="adm-funnel-bar" style={{width:`${Math.max(24,(v/funnelMax)*100)}%`}}>{l}</div>
     <span className="font-extrabold tabular-nums">{v}</span></div>)}</div>
   </section>
   <section className="card p-5" aria-labelledby="villes-h">
    <h2 id="villes-h" className="font-extrabold text-lg inline-flex items-center gap-2"><MapPin size={18} className="text-[#38BDF8]"/>Villes actives</h2>
    {cityRows.length===0?<p className="text-sm text-slate-500 mt-3">Aucune ville enregistrée.</p>:
    <div className="grid gap-2.5 mt-4">{cityRows.map(([city,n])=><div key={city} className="adm-bar-row">
     <span className="font-semibold truncate">{city}</span>
     <span className="adm-bar"><i style={{width:`${(n/cityMax)*100}%`}}/></span>
     <span className="font-extrabold tabular-nums text-end">{n}</span></div>)}</div>}
    <p className="text-xs text-slate-500 mt-3">Utilisateurs et missions par ville, données réelles.</p>
   </section>
   <section className="card p-5" aria-labelledby="ventes14-h">
    <h2 id="ventes14-h" className="font-extrabold text-lg inline-flex items-center gap-2"><BarChart3 size={18} className="text-[#38BDF8]"/>Ventes — 14 jours</h2>
    <div className="adm-cols mt-4" role="img" aria-label="Ventes — 14 jours">
     {sales14.map((v,i)=><i key={i} style={{height:`${Math.max(3,(v/salesMax)*100)}%`}} title={String(v)}/>)}</div>
   </section>
   <section className="card p-5" aria-labelledby="activite-h">
    <h2 id="activite-h" className="font-extrabold text-lg inline-flex items-center gap-2"><Activity size={18} className="text-[#38BDF8]"/>Activité — 30 jours</h2>
    {heat.length===0?<p className="text-sm text-slate-500 mt-3">Aucune vue enregistrée pour l'instant.</p>:
    <div className="adm-heat mt-4" role="img" aria-label="Activité — 30 jours">
     {heat.map(d=><i key={d.day} title={`${d.day} : ${d.count}`}
       style={{background:`rgba(37,99,235,${0.12+0.88*(d.count/heatMax)})`}}/>)}</div>}
   </section>
  </div>
  <div className="relative mt-6 max-w-md"><Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
   <input className="input !ps-9" placeholder="Rechercher dans les tableaux…" aria-label="Rechercher" value={q} onChange={e=>setQ(e.target.value)} /></div>
  {msg&&<p className="font-semibold mt-3 text-sky-700 bg-sky-50 border border-sky-100 rounded-xl px-3 py-2 inline-block" role="status">{msg}</p>}
  {a.traffic && (
    <section className="card p-5 mt-6" id="trafic" aria-labelledby="trafic-h">
      <div className="flex flex-wrap items-baseline gap-3">
        <h2 id="trafic-h" className="font-extrabold text-xl inline-flex items-center gap-2"><TrendingUp size={19} className="text-[#38BDF8]" />Trafic</h2>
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
                    <code className="truncate">{r.path}</code>
                    <span className="font-extrabold tabular-nums">{r.count}</span>
                  </li>
                ))}</ul>}
          </div>
        </>
      ) : <p className="text-sm text-slate-500 mt-2">Compteur indisponible : le stockage SQLite n'est pas actif sur cette instance.</p>}
    </section>
  )}
  <h2 id="utilisateurs" className="font-extrabold text-xl mt-8 inline-flex items-center gap-2"><Users size={19} className="text-[#38BDF8]" />Utilisateurs</h2>
  <div className="card mt-3 overflow-x-auto"><table className="table-sellink">
   <thead><tr><th>Nom</th><th>Rôle</th><th>Ville</th><th>Secteur</th><th>Vérification</th></tr></thead>
   <tbody>{a.users.filter(u=>match(u.name+u.city+u.sector+u.role)).map(u=><tr key={u.id}>
    <td className="font-semibold">{u.name} {u.demo&&<Demo/>}</td><td>{u.role==="company"?"Entreprise":"Agent"}</td>
    <td>{u.city}</td><td>{u.sector}</td><td><span className={`badge ${u.verificationStatus==="verified"?"badge-green":"badge-gray"}`}>{u.verificationStatus??"non vérifié"}</span></td></tr>)}
   {a.users.length===0&&<tr><td colSpan={5} className="text-slate-500">Aucun utilisateur.</td></tr>}</tbody></table></div>
  <h2 id="missions" className="font-extrabold text-xl mt-8 inline-flex items-center gap-2"><Briefcase size={19} className="text-[#38BDF8]" />Missions</h2>
  <div className="space-y-3 mt-3">{a.missions.filter(m=>match(m.title+m.companyName+m.city)).map(m=>
   <div key={m.id} className="card p-4 flex flex-wrap items-center gap-3">
    <div className="grow min-w-56"><p className="font-bold">{m.title} {m.demo&&<Demo/>}</p>
    <p className="text-xs text-slate-500">{m.companyName} · {m.city} · {m.sector}</p></div>
    <StatusBadge status={m.status??"publiée"}/>
    {(m.status??"publiée")==="publiée"
     ?<button className="btn btn-o !py-1.5 text-sm" onClick={()=>run("adminMissionStatus",{id:m.id,status:"en pause"})}>Mettre en pause</button>
     :<button className="btn btn-p !py-1.5 text-sm" onClick={()=>run("adminMissionStatus",{id:m.id,status:"publiée"})}>Republier</button>}
   </div>)}</div>
  <h2 id="ventes" className="font-extrabold text-xl mt-8 inline-flex items-center gap-2"><Wallet size={19} className="text-[#38BDF8]" />Ventes et litiges</h2>
  <div className="space-y-3 mt-3">{a.sales.filter(s=>match(s.missionTitle+s.repName+s.status)).map(s=>
   <div key={s.id} className="card p-4 flex flex-wrap items-center gap-3">
    <div className="grow min-w-56"><p className="font-bold">{s.missionTitle}</p>
    <p className="text-xs text-slate-500">{s.repName} · vente {s.amount} MAD · commission {s.commissionTotal} MAD (part commercial {s.repShare} / part Sellink {s.platformShare})</p></div>
    <StatusBadge status={s.status}/><StatusBadge status={s.paymentStatus}/>
    {s.status==="litige"&&<><button className="btn btn-p !py-1.5 text-sm" onClick={()=>run("adminResolveSale",{id:s.id,status:"confirmée"})}>Trancher : confirmée</button>
    <button className="btn btn-o !py-1.5 text-sm" onClick={()=>run("adminResolveSale",{id:s.id,status:"refusée"})}>Trancher : refusée</button></>}
   </div>)}
   {a.sales.length===0&&<Empty text="Aucune vente enregistrée pour le moment."/>}</div>
  <h2 id="support" className="font-extrabold text-xl mt-8 inline-flex items-center gap-2"><LifeBuoy size={19} className="text-[#38BDF8]" />Demandes support</h2>
  <div className="space-y-2 mt-3">{a.contact.map((c,i)=>
   <div key={c.id??i} className="card p-4 text-sm flex flex-wrap gap-3"><span className="font-bold">{c.id}</span>
   <span>{c.subject}</span><StatusBadge status={c.status??"nouvelle"}/><span className="text-slate-500">{c.at?fmtDate(c.at):""}</span></div>)}
   {a.contact.length===0&&<Empty text="Aucune demande support."/>}</div>
  </div></div></div></div>; }
