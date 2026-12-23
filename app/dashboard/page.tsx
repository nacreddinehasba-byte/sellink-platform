"use client"; import { useState } from "react"; import Link from "next/link"; import { useDB, Empty, MissionCard, UserCard } from "@/components/ui"; import { uid } from "@/lib/store";
export default function Page(){ const {db,update}=useDB(); const [f,setF]=useState({title:"",sector:"",city:"Casablanca",description:""});
 if(!db) return <p className="p-10">Chargement…</p>; const me=db.users.find(u=>u.id===db.session);
 if(!me) return <div className="max-w-md mx-auto px-4 py-14"><Empty text="Connectez-vous pour voir votre tableau de bord."/><Link href="/connexion" className="btn btn-p mt-4">Connexion</Link></div>;
 const myMissions=db.missions.filter(m=>m.companyId===me.id);
 const received=db.applications.filter(a=>myMissions.some(m=>m.id===a.missionId));
 const mine=db.applications.filter(a=>a.repId===me.id);
 const savedUsers=db.users.filter(u=>db.saved.includes(u.id));
 return <div className="max-w-7xl mx-auto px-4 py-10"><h1 className="text-3xl font-extrabold">Bonjour, {me.name}</h1>
 <p className="text-gray-500">{me.role==="company"?"Compte entreprise":"Compte commercial"} · {me.city} · {me.sector}</p>
 <div className="grid sm:grid-cols-3 gap-4 mt-6">
  <div className="card p-5"><p className="text-sm text-gray-500">{me.role==="company"?"Missions publiées":"Candidatures"}</p><p className="text-3xl font-extrabold">{me.role==="company"?myMissions.length:mine.length}</p></div>
  <div className="card p-5"><p className="text-sm text-gray-500">Candidatures {me.role==="company"?"reçues":"acceptées"}</p><p className="text-3xl font-extrabold">{me.role==="company"?received.length:mine.filter(a=>a.status==="acceptée").length}</p></div>
  <div className="card p-5"><p className="text-sm text-gray-500">Messages</p><p className="text-3xl font-extrabold">{db.messages.filter(m=>m.toId===me.id).length}</p></div></div>
 {me.role==="company"&&<><section className="card p-6 mt-8"><h2 className="font-extrabold text-xl">Publier une mission</h2>
  <form className="grid sm:grid-cols-2 gap-4 mt-4" onSubmit={e=>{e.preventDefault(); update(d=>{d.missions.unshift({id:uid(),companyId:me.id,companyName:me.name,...f,commission:"10% après vente confirmée",contract:"Indépendant",createdAt:new Date().toISOString().slice(0,10)});}); setF({title:"",sector:"",city:"Casablanca",description:""});}}>
  <div className="sm:col-span-2"><label>Titre<input required className="input mt-1" value={f.title} onChange={e=>setF({...f,title:e.target.value})}/></label></div>
  <div><label>Secteur<input required className="input mt-1" value={f.sector} onChange={e=>setF({...f,sector:e.target.value})}/></label></div>
  <div><label>Ville<input required className="input mt-1" value={f.city} onChange={e=>setF({...f,city:e.target.value})}/></label></div>
  <div className="sm:col-span-2"><label>Description<textarea required rows={3} className="input mt-1" value={f.description} onChange={e=>setF({...f,description:e.target.value})}/></label></div>
  <button className="btn btn-p">Publier la mission</button></form></section>
  <h2 className="font-extrabold text-xl mt-8">Mes missions</h2><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">{myMissions.map(m=><MissionCard key={m.id} m={m}/>)}</div>
  {myMissions.length===0&&<div className="mt-4"><Empty text="Aucune mission publiée. Publiez la première ci-dessus."/></div>}
  <h2 className="font-extrabold text-xl mt-8">Candidatures reçues</h2><div className="space-y-3 mt-4">
  {received.map(a=>{const m=db.missions.find(x=>x.id===a.missionId); return <div key={a.id} className="card p-5"><p className="font-bold">{a.repName}</p><p className="text-sm text-gray-500">{m?.title} · {a.status}</p><p className="mt-2 text-sm">{a.message}</p>
   {a.status==="en attente"&&<div className="flex gap-2 mt-3"><button className="btn btn-p !py-1.5 text-sm" onClick={()=>update(d=>{const x=d.applications.find(y=>y.id===a.id); if(x)x.status="acceptée";})}>Accepter</button>
   <button className="btn btn-o !py-1.5 text-sm" onClick={()=>update(d=>{const x=d.applications.find(y=>y.id===a.id); if(x)x.status="refusée";})}>Refuser</button></div>}</div>;})}
  {received.length===0&&<Empty text="Aucune candidature reçue pour le moment."/>}</div></>}
 {me.role==="rep"&&<><h2 className="font-extrabold text-xl mt-8">Mes candidatures</h2><div className="space-y-3 mt-4">
  {mine.map(a=>{const m=db.missions.find(x=>x.id===a.missionId); return <div key={a.id} className="card p-5"><p className="font-bold">{m?.title}</p><p className="text-sm text-gray-500">{m?.companyName} · Statut : {a.status}</p></div>;})}
  {mine.length===0&&<Empty text="Aucune candidature. Parcourez les missions et postulez."/>}</div>
  <Link href="/missions" className="btn btn-p mt-5">Voir les missions</Link></>}
 {savedUsers.length>0&&<><h2 className="font-extrabold text-xl mt-8">Favoris</h2><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">{savedUsers.map(u=><UserCard key={u.id} u={u}/>)}</div></>}
 </div>; }
