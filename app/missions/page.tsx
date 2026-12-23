"use client"; import { useState } from "react"; import { useDB, MissionCard, Empty, Pager } from "@/components/ui";
const PER=9;
export default function Page(){ const {db}=useDB(); const [q,setQ]=useState(""); const [city,setCity]=useState(""); const [sector,setSector]=useState("");
 const [sort,setSort]=useState("recent"); const [page,setPage]=useState(1);
 const all=db?.missions??[]; const cities=[...new Set(all.map(m=>m.city))]; const sectors=[...new Set(all.map(m=>m.sector))];
 const filtered=all.filter(m=>(!q||(m.title+m.description+m.companyName).toLowerCase().includes(q.toLowerCase()))&&(!city||m.city===city)&&(!sector||m.sector===sector));
 const list=[...filtered].sort((a,b)=>sort==="az"?a.title.localeCompare(b.title):sort==="city"?a.city.localeCompare(b.city):b.createdAt.localeCompare(a.createdAt));
 const pages=Math.max(1,Math.ceil(list.length/PER)); const cur=Math.min(page,pages);
 return <div className="max-w-7xl mx-auto px-4 py-10"><h1 className="text-3xl font-extrabold">Missions commerciales</h1>
 <p className="text-gray-500 mt-1">{list.length} mission(s). Inscription gratuite, commission de 10% après vente confirmée.</p>
 <div className="grid sm:grid-cols-4 gap-3 mt-6">
 <input className="input" placeholder="Rechercher…" aria-label="Rechercher" value={q} onChange={e=>{setQ(e.target.value);setPage(1);}}/>
 <select className="input" aria-label="Ville" value={city} onChange={e=>{setCity(e.target.value);setPage(1);}}><option value="">Toutes les villes</option>{cities.map(c=><option key={c}>{c}</option>)}</select>
 <select className="input" aria-label="Secteur" value={sector} onChange={e=>{setSector(e.target.value);setPage(1);}}><option value="">Tous les secteurs</option>{sectors.map(s=><option key={s}>{s}</option>)}</select>
 <select className="input" aria-label="Trier" value={sort} onChange={e=>setSort(e.target.value)}>
  <option value="recent">Plus récentes</option><option value="az">Titre A → Z</option><option value="city">Ville A → Z</option></select></div>
 <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">{list.slice((cur-1)*PER,cur*PER).map(m=><MissionCard key={m.id} m={m}/>)}</div>
 {list.length===0&&<div className="mt-6"><Empty text="Aucune mission ne correspond. Essayez un autre filtre, ou publiez la première mission." cta="Publier une mission" href="/inscription"/></div>}
 <Pager page={cur} pages={pages} setPage={setPage}/></div>; }
