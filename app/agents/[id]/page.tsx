"use client"; import { use, useState } from "react"; import Link from "next/link";
import { useDB, Demo, Empty } from "@/components/ui";
import { profileCompletion } from "@/lib/store";
import { matchScore, MATCH_CRITERIA } from "@/lib/match";
export default function Page({params}:{params:Promise<{id:string}>}){ const {id}=use(params);
 const {db,act}=useDB(); const [inv,setInv]=useState(""); const [missionId,setMissionId]=useState("");
 if(!db) return <div className="max-w-4xl mx-auto px-4 py-10"><h1 className="text-2xl font-extrabold">Profil agent</h1><p className="text-gray-500 mt-2">Chargement… Email et téléphone ne sont jamais publics.</p></div>;
 const u=db.users.find(x=>x.id===id&&x.role==="rep");
 if(!u) return <div className="max-w-3xl mx-auto px-4 py-10"><Empty text="Profil d'agent introuvable." cta="Voir les agents" href="/agents"/></div>;
 const me=db.users.find(x=>x.id===db.session);
 const saved=db.saved.includes(id);
 const myMissions=db.missions.filter(m=>m.companyId===me?.id);
 const mission=myMissions.find(m=>m.id===missionId);
 const match=mission?matchScore(u,mission):null;
 const rows:[string,string][]=[["Secteur principal",u.sector],["Ville / zone",u.city],
  ["Expérience",u.experience||"—"],["Compétences",u.skills||"—"],["Langues",u.languages||"—"],
  ["Disponibilité",u.availability||"À confirmer avec l'agent"],
  ["Vérification",u.verificationStatus==="verified"?"Vérifié":"Non vérifié pour le moment"]];
 return <div className="max-w-4xl mx-auto px-4 py-10">
  <Link href="/agents" className="text-sm font-semibold text-[#2563EB]">← Tous les agents</Link>
  <div className="card p-7 mt-4">
   <div className="flex flex-wrap items-center gap-4">
    <div className="w-20 h-20 rounded-full bg-[#101828] text-white grid place-items-center text-3xl font-bold" aria-hidden="true">{u.name.charAt(0)}</div>
    <div className="min-w-0"><h1 className="text-2xl sm:text-3xl font-extrabold">{u.name}</h1>
     <p className="text-gray-500">{u.title||"Agent commercial indépendant"} · {u.city}</p>
     <p className="text-xs text-gray-400 mt-1">Profil complété à {profileCompletion(u)} % · email et téléphone jamais publics</p></div>
    <span className="ms-auto">{u.demo&&<Demo/>}</span></div>
   <h2 className="font-extrabold mt-7">À propos</h2>
   <p className="mt-2 leading-relaxed">{u.bio||"Cet agent n'a pas encore rédigé de présentation."}</p>
   <dl className="mt-6 grid sm:grid-cols-2 gap-4">
    {rows.map(([k,v])=><div key={k} className="bg-gray-50 rounded-xl p-4"><dt className="text-xs font-bold uppercase tracking-wide text-gray-500">{k}</dt><dd className="mt-1 font-medium">{v}</dd></div>)}
   </dl>
   <div className="flex flex-wrap gap-3 mt-7">
    <Link href={`/messages?to=${u.id}`} className="btn btn-p">Proposer une collaboration</Link>
    {me&&me.id!==u.id&&<button className="btn btn-o" onClick={()=>act("toggleSaved",{userId:id})}>{saved?"Retirer des favoris":"Sauvegarder"}</button>}
   </div>
   {me?.role==="company"&&myMissions.length>0&&<div className="border-t mt-7 pt-6">
    <h2 className="font-extrabold">Inviter à postuler</h2>
    <div className="flex gap-2 mt-3 flex-wrap items-end">
     <div className="grow min-w-56"><label>Mission<select className="input mt-1" value={missionId} onChange={e=>setMissionId(e.target.value)}>
      <option value="">— Choisir —</option>{myMissions.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select></label></div>
     <button className="btn btn-p" disabled={!missionId} onClick={async()=>{
      const x=await act("inviteRep",{repId:id,missionId}); setInv(x||"Invitation envoyée.");}}>Inviter</button>
    </div>
    {match&&<div className="mt-4 bg-gray-50 rounded-xl p-4">
     <div className="flex justify-between text-sm font-bold"><span>Correspondance avec cette mission (démo)</span><span>{match.score}/100</span></div>
     <div className="h-2 bg-gray-200 rounded-full mt-2"><div className="h-2 bg-[#10B981] rounded-full" style={{width:match.score+"%"}}/></div>
     <ul className="text-sm text-gray-600 mt-2">{match.reasons.map(r=><li key={r}>• {r}</li>)}</ul>
     <p className="text-xs text-gray-400 mt-2">{MATCH_CRITERIA}</p></div>}
    {inv&&<p className="text-sm font-semibold mt-3">{inv}</p>}
   </div>}
  </div></div>; }
