"use client"; import { use, useState } from "react"; import Link from "next/link"; import { useDB, Demo, Empty } from "@/components/ui";
export default function Page({params}:{params:Promise<{id:string}>}){ const {id}=use(params); const {db,act}=useDB(); const [err,setErr]=useState(""); const [msg,setMsg]=useState(""); const [exp,setExp]=useState(""); const [skills,setSkills]=useState(""); const [done,setDone]=useState("");
 if(!db) return <p className="p-10">Chargement…</p>; const m=db.missions.find(x=>x.id===id); if(!m) return <div className="max-w-3xl mx-auto px-4 py-10"><Empty text="Mission introuvable."/></div>;
 const me=db.users.find(u=>u.id===db.session); const applied=db.applications.some(a=>a.missionId===id&&a.repId===me?.id);
 return <div className="max-w-3xl mx-auto px-4 py-10"><div className="card p-7">
 <div className="flex gap-2 text-sm text-gray-500"><span>{m.sector}</span>·<span>{m.city}</span>·<span>{m.contract}</span>{m.demo&&<Demo/>}</div>
 <h1 className="text-3xl font-extrabold mt-2">{m.title}</h1><p className="text-gray-600 mt-1">{m.companyName}</p>
 <p className="mt-5 leading-relaxed">{m.description}</p>
 {me&&<button className="btn btn-o !py-1.5 text-sm mt-4" onClick={async()=>{const x=await act("toggleSavedMission",{missionId:id}); if(x)setErr(x);}}>
  {db.savedMissions.includes(id)?"Retirer des favoris":"Sauvegarder la mission"}</button>}
 <div className="bg-blue-50 rounded-2xl p-4 mt-5 text-sm"><p className="font-bold text-[#2563EB]">{m.commission}</p><p className="mt-1">Exemple : vente confirmée de 10 000 MAD → agent 700 MAD (7 %), Sellink 300 MAD (3 %), total 1 000 MAD payé par l'entreprise. Confirmation sous 7 jours, virement sous 15 jours, annulation sous 14 jours = commission annulée.</p></div>
 <div className="mt-7 border-t pt-6">{!me?<Link href="/connexion" className="btn btn-p">Connectez-vous pour postuler</Link>
 : me.role!=="rep"?<p className="text-sm text-gray-600">Seuls les comptes commerciaux peuvent postuler.</p>
 : (m.status??"publiée")!=="publiée"?<p className="font-semibold text-gray-600">Cette mission n'accepte plus de candidatures.</p>
 : applied||done?<p className="font-semibold text-emerald-600">Candidature envoyée. L'entreprise la voit dans son tableau de bord.</p>
 : <form onSubmit={async e=>{e.preventDefault(); const x=await act("apply",{missionId:id,message:msg,experience:exp,skills}); if(x){setErr(x);return;} setDone("ok");}}>
   <label>Expérience pertinente<input className="input mt-1" value={exp} onChange={e=>setExp(e.target.value)} placeholder="Ex. 3 ans de vente terrain à Casablanca"/></label><label className="block mt-3">Compétences utiles<input className="input mt-1" value={skills} onChange={e=>setSkills(e.target.value)} placeholder="Prospection, négociation…"/></label><label className="block mt-3">Votre message à l'entreprise<textarea required className="input mt-1" rows={4} value={msg} onChange={e=>setMsg(e.target.value)} placeholder="Votre expérience, votre zone, quand vous pouvez commencer…"/></label>
   {err&&<p className="text-red-600 text-sm mt-3" role="alert">{err}</p>}<button className="btn btn-p mt-4">Postuler</button></form>}
 </div></div></div>; }
