"use client";
import Link from "next/link"; import { useEffect, useState } from "react";
import { load, save, type DB, type Mission, type User } from "@/lib/store";
import { t, dir, type Locale } from "@/lib/i18n";
export function useDB(){ const [db,setDb]=useState<DB|null>(null);
 useEffect(()=>{ const f=()=>setDb(load()); f(); window.addEventListener("sellink-db",f); return ()=>window.removeEventListener("sellink-db",f); },[]);
 const update=(fn:(d:DB)=>void)=>{ const d=load(); fn(d); save(d); setDb(d); };
 return {db,update}; }
export function useLocale(){ const [loc,setLoc]=useState<Locale>("fr");
 useEffect(()=>{ const l=localStorage.getItem("sellink-loc") as Locale|null; if(l) setLoc(l); },[]);
 const set=(l:Locale)=>{ setLoc(l); localStorage.setItem("sellink-loc",l); document.documentElement.lang=l; document.documentElement.dir=dir(l); };
 useEffect(()=>{ document.documentElement.lang=loc; document.documentElement.dir=dir(loc); },[loc]);
 return {loc,set}; }
export function Nav(){ const {db,update}=useDB(); const {loc,set}=useLocale(); const me=db?.users.find(u=>u.id===db.session);
 const links:[string,string][]=[["/missions","nav.missions"],["/commerciaux","nav.reps"],["/entreprises","nav.companies"],["/comment-ca-marche","nav.howItWorks"]];
 return <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-gray-200"><div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-3 overflow-hidden">
  <Link href="/" className="font-extrabold text-xl text-[#101828]">Sell<span className="text-[#2563EB]">ink</span></Link>
  <nav className="hidden md:flex gap-5 text-sm font-medium text-gray-700">{links.map(([h,k])=><Link key={h} href={h} className="hover:text-[#2563EB]">{t(loc,k as never)}</Link>)}</nav>
  <div className="ms-auto flex items-center gap-2">
   <select aria-label="Langue" value={loc} onChange={e=>set(e.target.value as Locale)} className="border rounded-lg px-2 py-1.5 text-sm bg-white"><option value="fr">FR</option><option value="en">EN</option><option value="ar">عربي</option></select>
   {me? <><Link href="/dashboard" className="btn btn-o !py-2 text-sm">{t(loc,"nav.dashboard" as never)}</Link><Link href="/messages" className="btn btn-o !py-2 text-sm hidden sm:inline-flex">{t(loc,"nav.messages" as never)}</Link>
   <button className="btn btn-p !py-2 text-sm" onClick={()=>update(d=>{d.session=null;})}>{me.name.split("—")[0].trim()} · ✕</button></>
   : <><Link href="/connexion" className="btn btn-o !py-2 !px-2.5 sm:!px-4 text-xs sm:text-sm whitespace-nowrap">{t(loc,"nav.login" as never)}</Link><Link href="/inscription" className="btn btn-p !py-2 !px-2.5 sm:!px-4 text-xs sm:text-sm whitespace-nowrap">{t(loc,"nav.signup" as never)}</Link></>}
  </div></div>
  <nav className="md:hidden flex gap-4 px-4 pb-3 text-sm font-medium overflow-x-auto">{links.map(([h,k])=><Link key={h} href={h}>{t(loc,k as never)}</Link>)}</nav></header>; }
export function Footer(){ return <footer className="bg-[#101828] text-gray-300 mt-20"><div className="max-w-7xl mx-auto px-4 py-12 grid sm:grid-cols-3 gap-8 text-sm">
 <div><p className="font-extrabold text-white text-lg">Sellink</p><p className="mt-2">Vendez plus. Recrutez zéro.</p><p className="mt-2">Inscription gratuite. Commission de 10% seulement après une vente confirmée : 7% pour le commercial, 3% pour Sellink.</p></div>
 <div className="flex flex-col gap-2"><Link href="/a-propos">À propos</Link><Link href="/comment-ca-marche">Comment ça marche</Link><Link href="/faq">FAQ</Link><Link href="/contact">Contact</Link></div>
 <div className="flex flex-col gap-2"><Link href="/conditions">Conditions d'utilisation</Link><Link href="/confidentialite">Confidentialité</Link><Link href="/parametres">Paramètres</Link></div>
 </div></footer>; }
export function Demo(){ return <span className="text-xs font-bold bg-amber-100 text-amber-800 rounded-full px-2 py-0.5">démo</span>; }
export function MissionCard({m}:{m:Mission}){ return <Link href={`/missions/${m.id}`} className="card p-5 block hover:border-[#2563EB] transition">
 <div className="flex gap-2 items-center text-xs text-gray-500"><span>{m.sector}</span>·<span>{m.city}</span>{m.demo&&<Demo/>}</div>
 <h3 className="font-bold mt-2">{m.title}</h3><p className="text-sm text-gray-600 mt-1 line-clamp-2">{m.description}</p>
 <p className="text-sm font-semibold text-[#2563EB] mt-3">{m.commission}</p><p className="text-xs text-gray-500">{m.companyName}</p></Link>; }
export function UserCard({u}:{u:User}){ const href=u.role==="company"?`/entreprises/${u.id}`:`/commerciaux/${u.id}`;
 return <Link href={href} className="card p-5 block hover:border-[#2563EB] transition">
 <div className="flex items-center gap-3"><div className="w-11 h-11 rounded-full bg-[#101828] text-white grid place-items-center font-bold">{u.name.charAt(0)}</div>
 <div><h3 className="font-bold leading-tight">{u.name}</h3><p className="text-xs text-gray-500">{u.sector} · {u.city}</p></div>{u.demo&&<Demo/>}</div>
 <p className="text-sm text-gray-600 mt-3 line-clamp-2">{u.bio}</p>
 {u.skills&&<p className="text-xs mt-2 text-gray-500">{u.skills}</p>}</Link>; }
export function Empty({text}:{text:string}){ return <div className="card p-10 text-center text-gray-500">{text}</div>; }
