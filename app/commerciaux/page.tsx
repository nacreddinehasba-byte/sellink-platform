"use client"; import { useState } from "react"; import { useDB, UserCard, Empty, Pager } from "@/components/ui";
const PER=9;
export default function Page(){ const {db}=useDB(); const [q,setQ]=useState(""); const [city,setCity]=useState(""); const [sort,setSort]=useState("az"); const [page,setPage]=useState(1);
 const all=(db?.users??[]).filter(u=>u.role==="rep"); const cities=[...new Set(all.map(u=>u.city))];
 const filtered=all.filter(u=>(!city||u.city===city)&&(u.name+u.city+u.sector+u.skills+u.languages).toLowerCase().includes(q.toLowerCase()));
 const list=[...filtered].sort((a,b)=>sort==="city"?a.city.localeCompare(b.city):a.name.localeCompare(b.name));
 const pages=Math.max(1,Math.ceil(list.length/PER)); const cur=Math.min(page,pages);
 return <div className="max-w-7xl mx-auto px-4 py-10"><h1 className="text-3xl font-extrabold">Commerciaux indépendants</h1>
 <p className="text-gray-500 mt-1">{list.length} profil(s). Les profils « démo » sont des exemples.</p>
 <div className="grid sm:grid-cols-3 gap-3 mt-6 max-w-3xl">
 <input className="input" placeholder="Secteur, compétence, langue…" aria-label="Rechercher" value={q} onChange={e=>{setQ(e.target.value);setPage(1);}}/>
 <select className="input" aria-label="Ville" value={city} onChange={e=>{setCity(e.target.value);setPage(1);}}><option value="">Toutes les villes</option>{cities.map(c=><option key={c}>{c}</option>)}</select>
 <select className="input" aria-label="Trier" value={sort} onChange={e=>setSort(e.target.value)}><option value="az">Nom A → Z</option><option value="city">Ville A → Z</option></select></div>
 <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">{list.slice((cur-1)*PER,cur*PER).map(u=><UserCard key={u.id} u={u}/>)}</div>
 {list.length===0&&<div className="mt-6"><Empty text="Aucun commercial pour cette recherche." cta="Créer un profil commercial" href="/inscription"/></div>}
 <Pager page={cur} pages={pages} setPage={setPage}/></div>; }
