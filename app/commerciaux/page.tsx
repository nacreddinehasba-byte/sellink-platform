"use client"; import { useState } from "react"; import { useDB, UserCard, Empty } from "@/components/ui";
export default function Page(){ const {db}=useDB(); const [q,setQ]=useState("");
 const list=(db?.users??[]).filter(u=>u.role==="rep"&&(u.name+u.city+u.sector+u.skills).toLowerCase().includes(q.toLowerCase()));
 return <div className="max-w-7xl mx-auto px-4 py-10"><h1 className="text-3xl font-extrabold">Commerciaux indépendants</h1>
 <input className="input mt-6 max-w-md" placeholder="Ville, secteur, compétence…" value={q} onChange={e=>setQ(e.target.value)}/>
 <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">{list.map(u=><UserCard key={u.id} u={u}/>)}</div>
 {list.length===0&&<div className="mt-6"><Empty text="Aucun commercial pour cette recherche."/></div>}</div>; }
