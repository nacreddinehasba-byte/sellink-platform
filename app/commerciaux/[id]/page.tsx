"use client"; import { use, useState } from "react"; import Link from "next/link"; import { useDB, Demo, Empty } from "@/components/ui";
export default function Page({params}:{params:Promise<{id:string}>}){ const {id}=use(params); const {db,act}=useDB();
 if(!db) return <p className="p-10">Chargement…</p>; const u=db.users.find(x=>x.id===id&&x.role==="rep"); if(!u) return <div className="max-w-3xl mx-auto px-4 py-10"><Empty text="Profil introuvable."/></div>;
 const saved=db.saved.includes(id); const me=db.users.find(x=>x.id===db.session);
 const myMissions=db.missions.filter(m=>m.companyId===me?.id); const [inv,setInv]=useState(""); const [missionId,setMissionId]=useState("");
 return <div className="max-w-3xl mx-auto px-4 py-10"><div className="card p-7">
 <div className="flex items-center gap-4"><div className="w-16 h-16 rounded-full bg-[#101828] text-white grid place-items-center text-2xl font-bold">{u.name.charAt(0)}</div>
 <div><h1 className="text-2xl font-extrabold">{u.name}</h1><p className="text-gray-500">{u.sector} · {u.city} · {u.experience}</p></div>{u.demo&&<Demo/>}</div>
 <p className="mt-5">{u.bio}</p><dl className="mt-5 grid sm:grid-cols-2 gap-3 text-sm"><div><dt className="font-bold">Compétences</dt><dd>{u.skills||"—"}</dd></div><div><dt className="font-bold">Langues</dt><dd>{u.languages}</dd></div></dl>
 <div className="flex gap-3 mt-7"><Link href={`/messages?to=${u.id}`} className="btn btn-p">Envoyer un message</Link>
 <button className="btn btn-o" onClick={()=>act("toggleSaved",{userId:id})}>{saved?"Retirer des favoris":"Sauvegarder"}</button></div>
 {me?.role==="company"&&myMissions.length>0&&<div className="flex gap-2 mt-5 flex-wrap items-end">
  <div><label>Inviter à postuler<select className="input mt-1" value={missionId} onChange={e=>setMissionId(e.target.value)}>
   {myMissions.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select></label></div>
  <button className="btn btn-p" onClick={async()=>{ const x=await act("inviteRep",{repId:id,missionId:missionId||myMissions[0].id});
   setInv(x||"Invitation envoyée."); }}>Inviter</button>
  {inv&&<p className="text-sm font-semibold">{inv}</p>}</div>}
 </div></div>; }
