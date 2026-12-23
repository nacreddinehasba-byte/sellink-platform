"use client"; import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useDB, MissionCard, Empty, Pager } from "@/components/ui";
import { SECTORS } from "@/lib/store";
const PER=9; const MODES=["Terrain","À distance","Hybride"];
export default function Page(){ const {db,error,retry}=useDB(); const router=useRouter(); const ready=useRef(false);
 const [q,setQ]=useState(""); const [city,setCity]=useState(""); const [sector,setSector]=useState(""); const [mode,setMode]=useState("");
 useEffect(()=>{ const sp=new URLSearchParams(location.search);
  setQ(sp.get("q")??""); setCity(sp.get("city")??""); setSector(sp.get("sector")??""); setMode(sp.get("type")??""); ready.current=true; },[]);
 const [sort,setSort]=useState("recent"); const [page,setPage]=useState(1);
 useEffect(()=>{ if(!ready.current) return; const p=new URLSearchParams();
  if(q)p.set("q",q); if(city)p.set("city",city); if(sector)p.set("sector",sector); if(mode)p.set("type",mode);
  router.replace("/missions"+(p.size?"?"+p:""),{scroll:false}); },[q,city,sector,mode,router]);
 const all=(db?.missions??[]).filter(m=>(m.status??"publiée")==="publiée");
 const cities=[...new Set(all.map(m=>m.city))];
 const sectors=[...new Set([...SECTORS,...all.map(m=>m.sector)])];
 const filtered=all.filter(m=>(!q||(m.title+" "+m.description+" "+m.companyName+" "+m.sector+" "+m.city).toLowerCase().includes(q.toLowerCase()))&&(!city||m.city===city)&&(!sector||m.sector===sector)&&(!mode||m.mode===mode));
 const list=[...filtered].sort((a,b)=>sort==="az"?a.title.localeCompare(b.title):sort==="city"?a.city.localeCompare(b.city):sort==="sector"?a.sector.localeCompare(b.sector)||b.createdAt.localeCompare(a.createdAt):b.createdAt.localeCompare(a.createdAt));
 const pages=Math.max(1,Math.ceil(list.length/PER)); const cur=Math.min(page,pages);
 const clear=()=>{ setQ(""); setCity(""); setSector(""); setMode(""); setPage(1); };
 return <div className="max-w-7xl mx-auto px-4 py-10">
 <div className="listing-hero p-7 sm:p-10"><p className="section-eyebrow">Opportunités de vente</p><h1 className="text-3xl sm:text-4xl font-extrabold mt-2">Missions commerciales</h1>
 <p className="text-gray-600 mt-2">{list.length} mission(s). Inscription gratuite, commission uniquement après vente confirmée.</p></div>
 <div className="filter-panel grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-6 p-4">
 <input className="input" placeholder="Rechercher une mission, un secteur ou une ville…" aria-label="Rechercher" value={q} onChange={e=>{setQ(e.target.value);setPage(1);}}/>
 <select className="input" aria-label="Secteur" value={sector} onChange={e=>{setSector(e.target.value);setPage(1);}}><option value="">Tous les secteurs</option>{sectors.map(s=><option key={s}>{s}</option>)}</select>
 <select className="input" aria-label="Ville" value={city} onChange={e=>{setCity(e.target.value);setPage(1);}}><option value="">Toutes les villes</option>{cities.map(c=><option key={c}>{c}</option>)}</select>
 <select className="input" aria-label="Type de mission" value={mode} onChange={e=>{setMode(e.target.value);setPage(1);}}><option value="">Tous les types</option>{MODES.map(m=><option key={m}>{m}</option>)}</select>
 <select className="input" aria-label="Trier" value={sort} onChange={e=>setSort(e.target.value)}>
  <option value="recent">Plus récentes</option><option value="az">Titre A → Z</option><option value="city">Ville A → Z</option><option value="sector">Secteur A → Z</option></select></div>
 {(q||city||sector||mode)&&<button onClick={clear} className="btn btn-o !py-1.5 text-sm mt-3">Effacer les filtres</button>}
 {error&&<div className="card p-8 text-center mt-6" role="alert"><p className="font-semibold">Impossible de charger les missions.</p><button onClick={retry} className="btn btn-p mt-3">Réessayer</button></div>}
 {!db&&!error&&<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6" aria-busy="true" aria-label="Chargement">{[1,2,3].map(i=><div key={i} className="card p-5 space-y-3"><div className="h-4 w-1/3 bg-gray-200 rounded animate-pulse"/><div className="h-5 w-4/5 bg-gray-200 rounded animate-pulse"/></div>)}</div>}
 {!error&&db&&<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">{list.slice((cur-1)*PER,cur*PER).map(m=><MissionCard key={m.id} m={m}/>)}</div>}
 {!error&&db&&list.length===0&&<div className="mt-6"><Empty text="Aucune mission ne correspond à ces filtres. Effacez les filtres ou publiez la première mission." cta="Publier une mission" href="/inscription?role=company"/></div>}
 <Pager page={cur} pages={pages} setPage={setPage}/></div>; }
