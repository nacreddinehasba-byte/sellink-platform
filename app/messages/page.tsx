"use client"; import { Suspense, useState } from "react"; import Link from "next/link"; import { useSearchParams } from "next/navigation"; import { useDB, Empty } from "@/components/ui"; import { uid } from "@/lib/store";
function Inner(){ const {db,update}=useDB(); const sp=useSearchParams(); const [to,setTo]=useState(sp.get("to")??""); const [text,setText]=useState("");
 if(!db) return <p className="p-10">Chargement…</p>; const me=db.users.find(u=>u.id===db.session);
 if(!me) return <div className="max-w-md mx-auto px-4 py-14"><Empty text="Connectez-vous pour voir vos messages."/><Link href="/connexion" className="btn btn-p mt-4">Connexion</Link></div>;
 const others=db.users.filter(u=>u.id!==me.id); const target=to||others[0]?.id||"";
 const thread=db.messages.filter(m=>(m.fromId===me.id&&m.toId===target)||(m.fromId===target&&m.toId===me.id));
 return <div className="max-w-4xl mx-auto px-4 py-10"><h1 className="text-3xl font-extrabold">Messages</h1>
 <div className="grid sm:grid-cols-[240px_1fr] gap-4 mt-6">
 <div className="card p-3 space-y-1 h-fit">{others.map(u=><button key={u.id} onClick={()=>setTo(u.id)} className={`w-full text-start px-3 py-2 rounded-lg text-sm font-medium ${target===u.id?"bg-blue-50 text-[#2563EB]":"hover:bg-gray-50"}`}>{u.name}</button>)}</div>
 <div className="card p-5"><div className="space-y-3 min-h-48">{thread.map(m=><div key={m.id} className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${m.fromId===me.id?"bg-[#2563EB] text-white ms-auto":"bg-gray-100"}`}>{m.text}</div>)}
 {thread.length===0&&<p className="text-gray-500 text-sm">Aucun message avec ce contact. Écrivez le premier.</p>}</div>
 <form className="flex gap-2 mt-5" onSubmit={e=>{e.preventDefault(); if(!text.trim()||!target)return; update(d=>{d.messages.push({id:uid(),fromId:me.id,toId:target,text:text.trim(),at:new Date().toISOString()});}); setText("");}}>
 <input className="input flex-1" value={text} onChange={e=>setText(e.target.value)} placeholder="Votre message…"/><button className="btn btn-p">Envoyer</button></form></div></div></div>; }
export default function Page(){ return <Suspense><Inner/></Suspense>; }
