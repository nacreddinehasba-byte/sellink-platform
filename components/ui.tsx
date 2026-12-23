"use client";
import Link from "next/link"; import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { DB, Mission, User } from "@/lib/store";
import { t, dir, type Locale } from "@/lib/i18n";
export function useDB(){ const [db,setDb]=useState<DB|null>(null); const [error,setError]=useState(false);
 const load=useCallback(()=>{ setError(false); fetch("/api/data").then(r=>{ if(!r.ok) throw new Error(); return r.json(); }).then(setDb).catch(()=>setError(true)); },[]);
 useEffect(()=>{ load(); },[load]);
 const act=async(type:string,payload:Record<string,unknown>={}):Promise<string>=>{
  const r=await fetch("/api/actions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type,...payload})});
  const d=await r.json().catch(()=>({}));
  if(!r.ok) return d.error??"Une erreur est survenue.";
  if(d.users) setDb(d); return ""; };
 const auth=async(path:string,payload:Record<string,unknown>):Promise<string>=>{
  const r=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
  const d=await r.json().catch(()=>({}));
  if(!r.ok) return d.error??"Une erreur est survenue.";
  if(d.users) setDb(d); return ""; };
 return {db,act,auth,setDb,error,retry:load}; }
export function useLocale(){ const [loc,setLoc]=useState<Locale>("fr");
 useEffect(()=>{ const l=localStorage.getItem("sellink-loc") as Locale|null; if(l) setLoc(l); },[]);
 const set=(l:Locale)=>{ setLoc(l); localStorage.setItem("sellink-loc",l); document.documentElement.lang=l; document.documentElement.dir=dir(l); };
 useEffect(()=>{ document.documentElement.lang=loc; document.documentElement.dir=dir(loc); },[loc]);
 return {loc,set}; }
export function Nav(){ const {db,auth}=useDB(); const {loc,set}=useLocale(); const me=db?.users.find(u=>u.id===db.session);
 const path=usePathname(); const [open,setOpen]=useState(false);
 const links:[string,string][]=[["/","nav.home"],["/missions","nav.missions"],["/agents","nav.agents"],["/entreprises","nav.companies"],["/comment-ca-marche","nav.howItWorks"],["/tarifs","nav.pricing"],["/a-propos","nav.about"]];
 const active=(h:string)=>h==="/"?path==="/":path.startsWith(h);
 return <header className="site-header sticky top-0 z-40 bg-white/90 backdrop-blur border-b"><div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
  <Link href="/" className="font-extrabold text-xl text-[#101828]" aria-label="Sellink — Accueil">Sell<span className="text-[#2563EB]">ink</span></Link>
  <nav aria-label="Navigation principale" className="hidden lg:flex gap-5 text-sm font-medium text-gray-700">{links.map(([h,k])=><Link key={h} href={h} aria-current={active(h)?"page":undefined} className={active(h)?"text-[#2563EB] font-bold":"hover:text-[#2563EB]"}>{k.includes(".")?t(loc,k as never):k}</Link>)}</nav>
  <div className="ms-auto flex items-center gap-2">
   <select aria-label="Langue" value={loc} onChange={e=>set(e.target.value as Locale)} className="hidden sm:block border rounded-lg px-2 py-1.5 text-sm bg-white"><option value="fr">FR</option><option value="en">EN</option><option value="ar">عربي</option></select>
   {me? <><Link href="/dashboard" className="btn btn-o !py-2 text-sm hidden sm:inline-flex">{t(loc,"nav.dashboard" as never)}</Link><Link href="/messages" className="btn btn-o !py-2 text-sm hidden sm:inline-flex">{t(loc,"nav.messages" as never)}{db&&db.messages.filter(m=>m.toId===me.id&&!m.read).length>0&&<span className="bg-red-600 text-white text-xs rounded-full px-1.5 py-0.5">{db.messages.filter(m=>m.toId===me.id&&!m.read).length}</span>}</Link>
   <button className="btn btn-p !py-2 text-sm hidden sm:inline-flex" onClick={async()=>{ await auth("/api/auth/logout",{}); location.href="/"; }}>{me.name.split("—")[0].trim()} · ✕</button></>
   : <><Link href="/connexion" className="btn btn-o !py-2 !px-2.5 sm:!px-4 text-xs sm:text-sm whitespace-nowrap hidden sm:inline-flex">{t(loc,"nav.login" as never)}</Link><Link href="/inscription" className="btn btn-p !py-2 !px-2.5 sm:!px-4 text-xs sm:text-sm whitespace-nowrap">{t(loc,"nav.signup" as never)}</Link></>}
   <button className="lg:hidden btn btn-o !py-2 !px-3" aria-expanded={open} aria-label="Menu" onClick={()=>setOpen(!open)}>{open?"✕":"☰"}</button>
  </div></div>
  {open&&<nav aria-label="Navigation mobile" className="lg:hidden border-t border-gray-100 px-4 py-3 flex flex-col gap-1 text-sm font-medium">{links.map(([h,k])=><Link key={h} href={h} onClick={()=>setOpen(false)} aria-current={active(h)?"page":undefined} className={"py-2 "+(active(h)?"text-[#2563EB] font-bold":"")}>{k.includes(".")?t(loc,k as never):k}</Link>)}{me&&<><Link href="/dashboard" onClick={()=>setOpen(false)} className="py-2">{t(loc,"nav.dashboard" as never)}</Link><Link href="/messages" onClick={()=>setOpen(false)} className="py-2">{t(loc,"nav.messages" as never)}</Link></>}<div className="flex items-center justify-between border-t border-gray-100 pt-3 mt-2"><Link href={me?"/dashboard":"/connexion"} onClick={()=>setOpen(false)}>{me?me.name:t(loc,"nav.login" as never)}</Link>{me?<button onClick={async()=>{await auth("/api/auth/logout",{});location.href="/";}} className="text-red-700">{loc==="ar"?"تسجيل الخروج":loc==="en"?"Log out":"Déconnexion"}</button>:null}<label className="flex items-center gap-2">Langue<select aria-label="Langue" value={loc} onChange={e=>set(e.target.value as Locale)} className="border rounded-lg px-2 py-1.5 bg-white"><option value="fr">FR</option><option value="en">EN</option><option value="ar">عربي</option></select></label></div></nav>}</header>; }
export function Footer(){ const col="flex flex-col gap-2"; const h="font-bold text-white mb-1";
 return <footer className="site-footer bg-[#101b2d] text-gray-300 mt-20"><div className="max-w-7xl mx-auto px-4 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
 <div><p className="font-extrabold text-white text-lg">Sell<span className="text-[#2563EB]">ink</span></p><p className="mt-2 font-semibold text-white">Vendez plus. Recrutez zéro.</p><p className="mt-2">La marketplace commerciale du Maroc : inscription gratuite, publication gratuite, commission de 10% seulement après une vente confirmée (7% commercial, 3% Sellink).</p></div>
 <nav className={col} aria-label="Plateforme"><p className={h}>Plateforme</p><Link href="/">Accueil</Link><Link href="/missions">Missions</Link><Link href="/agents">Agents commerciaux</Link><Link href="/entreprises">Entreprises</Link><Link href="/comment-ca-marche">Comment ça marche</Link><Link href="/tarifs">Tarifs</Link></nav>
 <nav className={col} aria-label="Sellink"><p className={h}>Sellink</p><Link href="/a-propos">À propos</Link><Link href="/faq">FAQ</Link><Link href="/aide">Centre d'aide</Link><Link href="/contact">Contact</Link></nav>
 <nav className={col} aria-label="Légal"><p className={h}>Légal</p><Link href="/conditions">Conditions d'utilisation</Link><Link href="/confidentialite">Confidentialité</Link><Link href="/parametres">Paramètres</Link></nav>
 </div></footer>; }
export function Demo(){ return <span className="text-xs font-bold bg-amber-100 text-amber-800 rounded-full px-2 py-0.5">démo</span>; }
export function MissionCard({m}:{m:Mission}){ return <article className="card p-5 flex flex-col">
 <div className="flex gap-2 items-center flex-wrap text-xs text-gray-500"><span className="bg-emerald-50 text-emerald-800 font-semibold rounded-full px-2 py-0.5">{m.sector}</span><span>{m.city}</span>{m.mode&&<span>· {m.mode}</span>}{m.demo&&<Demo/>}</div>
 <div className="flex items-center gap-2 mt-4"><span className="avatar-mark company-mark w-8 h-8 rounded-lg text-xs">{m.companyName.charAt(0)}</span><span className="text-xs font-semibold text-gray-600">{m.companyName}</span></div>
 <h3 className="font-bold text-lg leading-snug mt-2">{m.title}</h3><p className="text-sm text-gray-600 mt-2 line-clamp-2">{m.description}</p>
 <p className="text-sm font-bold text-emerald-800 mt-4">{m.commission}</p>
 <p className="text-xs text-gray-500 mt-1">{m.createdAt} · {m.status??"publiée"}</p>
 <div className="flex gap-2 mt-4 pt-1 mt-auto"><Link href={`/missions/${m.id}`} className="btn btn-o !py-1.5 text-sm">Voir la mission</Link><Link href={`/missions/${m.id}`} className="btn btn-p !py-1.5 text-sm">Postuler</Link></div></article>; }
export function UserCard({u}:{u:User}){ const href=u.role==="company"?`/entreprises/${u.id}`:`/commerciaux/${u.id}`;
 return <Link href={href} className="card p-5 block hover:border-[#2563EB] transition">
 <div className="flex items-center gap-3"><div className="w-11 h-11 rounded-full bg-[#101828] text-white grid place-items-center font-bold">{u.name.charAt(0)}</div>
 <div><h3 className="font-bold leading-tight">{u.name}</h3><p className="text-xs text-gray-500">{u.sector} · {u.city}</p></div>{u.demo&&<Demo/>}{u.verificationStatus==="verified"&&<span className="text-xs font-bold bg-emerald-100 text-emerald-800 rounded-full px-2 py-0.5">vérifié</span>}</div>
 <p className="text-sm text-gray-600 mt-3 line-clamp-2">{u.bio}</p>
 {u.skills&&<p className="text-xs mt-2 text-gray-500">{u.skills}</p>}</Link>; }
export function CompanyCard({u,missionCount=0}:{u:User;missionCount?:number}){ return <Link href={`/entreprises/${u.id}`} className="card p-5 block">
 <div className="flex items-start gap-3"><div className="avatar-mark company-mark w-12 h-12 rounded-xl text-lg">{u.name.charAt(0)}</div>
  <div className="min-w-0 flex-1"><div className="flex items-center gap-2 flex-wrap"><h3 className="font-bold leading-tight">{u.name}</h3>{u.demo&&<Demo/>}</div>
   <p className="text-sm text-gray-500 mt-1">{u.sector} · {u.city}</p>
   {u.verificationStatus==="verified"&&<span className="inline-flex mt-2 text-xs font-semibold text-emerald-800 bg-emerald-50 rounded-full px-2 py-0.5">Vérifiée</span>}</div></div>
 <p className="text-sm text-gray-600 mt-4 line-clamp-3">{u.bio||"Entreprise inscrite sur Sellink."}</p>
 {u.products&&<p className="text-xs text-gray-500 mt-3"><span className="font-semibold text-gray-700">Offre :</span> {u.products}</p>}
 <div className="flex items-center justify-between border-t border-gray-100 mt-4 pt-3 text-xs">
  <span className="text-gray-500">{missionCount} mission{missionCount===1?"":"s"} publiée{missionCount===1?"":"s"}</span>
  <span className="font-bold text-emerald-800">Voir l'entreprise →</span></div>
 </Link>; }
export function Empty({text,cta,href}:{text:string;cta?:string;href?:string}){ return <div className="card p-10 text-center text-gray-500"><p>{text}</p>{cta&&href&&<Link href={href} className="btn btn-p mt-4">{cta}</Link>}</div>; }
export function Pager({page,pages,setPage}:{page:number;pages:number;setPage:(n:number)=>void}){
 if(pages<=1) return null;
 return <div className="flex gap-2 items-center justify-center mt-6">
  <button className="btn btn-o !py-1.5 text-sm" disabled={page<=1} onClick={()=>setPage(page-1)}>← Précédent</button>
  <span className="text-sm text-gray-500">Page {page} / {pages}</span>
  <button className="btn btn-o !py-1.5 text-sm" disabled={page>=pages} onClick={()=>setPage(page+1)}>Suivant →</button></div>; }

export function Skeleton(){ return <div className="max-w-7xl mx-auto px-4 py-10" aria-busy="true" aria-label="Chargement">
 <div className="h-9 w-64 bg-gray-200 rounded-lg animate-pulse"/><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
 {[1,2,3,4,5,6].map(i=><div key={i} className="card p-5 space-y-3"><div className="h-4 w-1/3 bg-gray-200 rounded animate-pulse"/>
 <div className="h-5 w-4/5 bg-gray-200 rounded animate-pulse"/><div className="h-4 w-full bg-gray-100 rounded animate-pulse"/></div>)}</div></div>; }

export function StatusBadge({status}:{status:string}){ const c:Record<string,string>={"en attente":"bg-amber-100 text-amber-800","acceptée":"bg-emerald-100 text-emerald-800","confirmée":"bg-emerald-100 text-emerald-800","publiée":"bg-emerald-100 text-emerald-800","refusée":"bg-red-100 text-red-800","retirée":"bg-gray-200 text-gray-600","litige":"bg-red-100 text-red-800","déclarée":"bg-blue-100 text-blue-800","en pause":"bg-amber-100 text-amber-800","fermée":"bg-gray-200 text-gray-600","payée":"bg-emerald-100 text-emerald-800","à payer":"bg-amber-100 text-amber-800","paiement déclaré":"bg-blue-100 text-blue-800"};
 return <span className={`text-xs font-bold rounded-full px-2 py-0.5 ${c[status]??"bg-gray-100 text-gray-700"}`}>{status}</span>; }
export function AgentCard({u,score,reasons}:{u:User;score?:number;reasons?:string[]}){
 return <article className="card min-w-0 p-5 flex flex-col hover:border-[#2563EB] hover:shadow-md transition">
  <div className="flex items-center gap-3">
   <div className="avatar-mark w-12 h-12 rounded-full text-lg" aria-hidden="true">{u.name.charAt(0)}</div>
   <div className="min-w-0"><h3 className="font-bold leading-tight truncate">{u.name}</h3>
   <p className="text-xs text-gray-500">{u.title||"Agent commercial indépendant"}</p></div>
   <span className="ms-auto flex gap-1">{u.demo&&<Demo/>}{u.verificationStatus==="verified"&&<span className="text-xs font-bold bg-emerald-100 text-emerald-800 rounded-full px-2 py-0.5">vérifié</span>}</span></div>
  <p className="text-sm text-gray-600 mt-3 line-clamp-2">{u.bio}</p>
  <dl className="text-xs text-gray-600 mt-3 space-y-1">
   <div className="flex flex-wrap gap-1"><dt className="font-bold">Ville :</dt><dd>{u.city}</dd><dt className="font-bold ms-2">Secteur :</dt><dd>{u.sector}</dd></div>
   {u.experience&&<div className="flex gap-1"><dt className="font-bold">Expérience :</dt><dd>{u.experience}</dd></div>}
   {u.languages&&<div className="flex gap-1"><dt className="font-bold">Langues :</dt><dd>{u.languages}</dd></div>}
   {u.availability&&<div className="flex gap-1"><dt className="font-bold">Disponibilité :</dt><dd className="text-emerald-700 font-semibold">{u.availability}</dd></div>}
  </dl>
  {u.skills&&<div className="flex flex-wrap gap-1.5 mt-3">{u.skills.split(",").map(x=><span key={x} className="text-xs bg-blue-50 text-[#2563EB] rounded-full px-2 py-0.5">{x.trim()}</span>)}</div>}
  {typeof score==="number"&&<div className="mt-4 bg-gray-50 rounded-xl p-3">
   <div className="flex justify-between text-xs font-bold"><span>Correspondance (démo)</span><span>{score}/100</span></div>
   <div className="h-2 bg-gray-200 rounded-full mt-1.5" role="progressbar" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100}><div className="h-2 bg-[#10B981] rounded-full" style={{width:score+"%"}}/></div>
   {reasons&&reasons.length>0&&<ul className="text-xs text-gray-600 mt-2 space-y-0.5">{reasons.map(r=><li key={r}>• {r}</li>)}</ul>}
  </div>}
  <div className="flex gap-2 mt-4 pt-1 mt-auto"><Link href={`/agents/${u.id}`} className="btn btn-p !py-1.5 text-sm">Voir le profil</Link>
  <Link href={`/messages?to=${u.id}`} className="btn btn-o !py-1.5 text-sm">Message</Link></div></article>; }

export function ApplicationTracker({status}:{status:string}){
 const steps=["Candidature envoyée","En attente de décision",status==="acceptée"?"Acceptée — collaboration active":status==="refusée"?"Refusée":status==="retirée"?"Retirée":"Décision"];
 const reached=status==="en attente"?2:3;
 const bad=status==="refusée"||status==="retirée";
 return <ol className="flex items-center gap-0 mt-4" aria-label={"Suivi de candidature : "+status}>
  {steps.map((label,i)=>{const done=i<reached; const last=i===steps.length-1;
   return <li key={label} className="flex items-center flex-1 last:flex-none min-w-0">
    <span className="flex flex-col items-center text-center">
     <span aria-hidden="true" className={`w-6 h-6 rounded-full grid place-items-center text-xs font-bold shrink-0 ${done?(bad&&last?"bg-red-500 text-white":"bg-[#10B981] text-white"):"bg-gray-200 text-gray-500"}`}>{done?"✓":i+1}</span>
     <span className={`text-[11px] mt-1 leading-tight ${done?"font-bold":"text-gray-400"}`}>{label}</span></span>
    {!last&&<span aria-hidden="true" className={`h-0.5 flex-1 mx-1 mb-5 rounded ${i<reached-1?"bg-[#10B981]":"bg-gray-200"}`}/>}</li>;})}
 </ol>; }
