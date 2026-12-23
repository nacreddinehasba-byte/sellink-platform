"use client"; import { Suspense, useEffect, useState } from "react"; import Link from "next/link"; import { useSearchParams } from "next/navigation"; import { useDB, Empty, Skeleton } from "@/components/ui";
function Inner(){ const {db,act}=useDB(); const sp=useSearchParams(); const [to,setTo]=useState(sp.get("to")??""); const [text,setText]=useState(""); const [err,setErr]=useState("");
 const me=db?.users.find(u=>u.id===db.session);
 const others=(db?.users??[]).filter(u=>u.id!==me?.id); const target=to||others[0]?.id||"";
 useEffect(()=>{ if(me&&target&&db?.messages.some(m=>m.fromId===target&&m.toId===me.id&&!m.read)) act("markRead",{toId:target});
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[target,me?.id]);
 if(!db) return <Skeleton/>;
 if(!me) return <div className="max-w-md mx-auto px-4 py-14"><Empty text="Connectez-vous pour voir vos messages." cta="Connexion" href="/connexion"/></div>;
 const thread=db.messages.filter(m=>(m.fromId===me.id&&m.toId===target)||(m.fromId===target&&m.toId===me.id));
 const unread=(id:string)=>db.messages.filter(m=>m.fromId===id&&m.toId===me.id&&!m.read).length;
 return <div className="max-w-4xl mx-auto px-4 py-10"><h1 className="text-3xl font-extrabold">Messages</h1>
 <div className="grid sm:grid-cols-[240px_1fr] gap-4 mt-6">
 <div className="card p-3 space-y-1 h-fit">{others.map(u=><button key={u.id} onClick={()=>setTo(u.id)} className={`w-full text-start px-3 py-2 rounded-lg text-sm font-medium flex justify-between gap-2 ${target===u.id?"bg-blue-50 text-[#2563EB]":"hover:bg-gray-50"}`}>
  <span className="truncate">{u.name}{u.demo?" (démo)":""}</span>{unread(u.id)>0&&<span className="bg-red-600 text-white text-xs rounded-full px-1.5 py-0.5">{unread(u.id)}</span>}</button>)}</div>
 <div className="card p-5"><div className="space-y-3 min-h-48">{thread.map(m=><div key={m.id} className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${m.fromId===me.id?"bg-[#2563EB] text-white ms-auto":"bg-gray-100"}`}>{m.text}<span className={`block text-[11px] mt-1 ${m.fromId===me.id?"text-blue-100":"text-gray-400"}`}>{new Date(m.at).toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}</span></div>)}
 {thread.length===0&&<p className="text-gray-500 text-sm">Aucun message avec ce contact. Écrivez le premier.</p>}</div>
 {err&&<p className="text-red-600 text-sm mt-3" role="alert">{err}</p>}
 <form className="flex gap-2 mt-5" onSubmit={async e=>{e.preventDefault(); if(!text.trim()||!target)return;
  const x=await act("sendMessage",{toId:target,text:text.trim()}); if(x){setErr(x);return;} setErr(""); setText("");}}>
 <input className="input flex-1" value={text} onChange={e=>setText(e.target.value)} placeholder="Votre message…" aria-label="Votre message"/><button className="btn btn-p">Envoyer</button></form></div></div></div>; }
export default function Page(){ return <Suspense><Inner/></Suspense>; }
