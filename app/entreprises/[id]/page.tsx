"use client"; import { use } from "react"; import Link from "next/link"; import { useDB, Demo, Empty, MissionCard } from "@/components/ui";
export default function Page({params}:{params:Promise<{id:string}>}){ const {id}=use(params); const {db}=useDB();
 if(!db) return <p className="p-10">Chargement…</p>; const u=db.users.find(x=>x.id===id&&x.role==="company"); if(!u) return <div className="max-w-3xl mx-auto px-4 py-10"><Empty text="Entreprise introuvable."/></div>;
 const missions=db.missions.filter(m=>m.companyId===id);
 return <div className="max-w-5xl mx-auto px-4 py-10"><div className="card p-7">
 <div className="flex items-center gap-4"><div className="w-16 h-16 rounded-2xl bg-[#101828] text-white grid place-items-center text-2xl font-bold">{u.name.charAt(0)}</div>
 <div><h1 className="text-2xl font-extrabold">{u.name}</h1><p className="text-gray-500">{u.sector} · {u.city}</p></div>{u.demo&&<Demo/>}</div>
 <p className="mt-5">{u.bio}</p><Link href={`/messages?to=${u.id}`} className="btn btn-p mt-6">Envoyer un message</Link></div>
 <h2 className="text-xl font-extrabold mt-8">Ses missions</h2>
 <div className="grid sm:grid-cols-2 gap-4 mt-4">{missions.map(m=><MissionCard key={m.id} m={m}/>)}</div>
 {missions.length===0&&<div className="mt-4"><Empty text="Aucune mission publiée pour le moment."/></div>}</div>; }
