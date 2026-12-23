"use client"; import { useState } from "react"; import { useDB, MissionCard, Empty } from "@/components/ui";
export default function Page(){ const {db}=useDB(); const [q,setQ]=useState(""); const [city,setCity]=useState(""); const [sector,setSector]=useState("");
 const all=db?.missions??[]; const cities=[...new Set(all.map(m=>m.city))]; const sectors=[...new Set(all.map(m=>m.sector))];
 const list=all.filter(m=>(!q||(m.title+m.description).toLowerCase().includes(q.toLowerCase()))&&(!city||m.city===city)&&(!sector||m.sector===sector));
 return <div className="max-w-7xl mx-auto px-4 py-10"><h1 className="text-3xl font-extrabold">Missions commerciales</h1>
 <div className="grid sm:grid-cols-3 gap-3 mt-6"><input className="input" placeholder="Rechercher…" value={q} onChange={e=>setQ(e.target.value)}/>
 <select className="input" value={city} onChange={e=>setCity(e.target.value)}><option value="">Toutes les villes</option>{cities.map(c=><option key={c}>{c}</option>)}</select>
 <select className="input" value={sector} onChange={e=>setSector(e.target.value)}><option value="">Tous les secteurs</option>{sectors.map(s=><option key={s}>{s}</option>)}</select></div>
 <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">{list.map(m=><MissionCard key={m.id} m={m}/>)}</div>
 {list.length===0&&<div className="mt-6"><Empty text="Aucune mission ne correspond. Essayez un autre filtre."/></div>}</div>; }
