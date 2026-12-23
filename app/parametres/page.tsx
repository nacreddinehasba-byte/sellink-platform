"use client"; import { useEffect, useState } from "react"; import Link from "next/link"; import { useDB, Empty } from "@/components/ui";
export default function Page(){ const {db,act}=useDB(); const [f,setF]=useState({name:"",city:"",sector:"",bio:"",skills:"",languages:"",experience:"",phone:"",ice:"",rc:""}); const [err,setErr]=useState(""); const [done,setDone]=useState(false);
 const me=db?.users.find(u=>u.id===db.session);
 useEffect(()=>{ if(me) setF({name:me.name,city:me.city,sector:me.sector,bio:me.bio,skills:me.skills,languages:me.languages,experience:me.experience,phone:me.phone??"",ice:me.ice??"",rc:me.rc??""}); },[me?.id]);
 if(!db) return <p className="p-10">Chargement…</p>;
 if(!me) return <div className="max-w-md mx-auto px-4 py-14"><Empty text="Connectez-vous pour modifier votre profil."/><Link href="/connexion" className="btn btn-p mt-4">Connexion</Link></div>;
 return <div className="max-w-xl mx-auto px-4 py-10"><div className="card p-7"><h1 className="text-2xl font-extrabold">Paramètres du profil</h1>
 <form className="mt-5 space-y-4" onSubmit={async e=>{e.preventDefault(); const x=await act("updateProfile",f); if(x){setErr(x);return;} setErr(""); setDone(true);}}>
 {(["name","city","sector","skills","languages","experience","phone","ice","rc"] as const).map(k=><div key={k}><label>{{name:"Nom",city:"Ville",sector:"Secteur",skills:"Compétences",languages:"Langues",experience:"Expérience",phone:"Téléphone (+212)",ice:"ICE (entreprise)",rc:"RC (entreprise)"}[k]}<input className="input mt-1" value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/></label></div>)}
 <div><label>Présentation<textarea rows={3} className="input mt-1" value={f.bio} onChange={e=>setF({...f,bio:e.target.value})}/></label></div>
 {err&&<p className="text-red-600 font-semibold text-sm" role="alert">{err}</p>}{done&&<p className="text-emerald-600 font-semibold text-sm">Profil enregistré.</p>}
 <button className="btn btn-p">Enregistrer</button></form>
 <div className="border-t mt-7 pt-6 space-y-4"><h2 className="font-extrabold">Mes données</h2>
 <button className="btn btn-o" onClick={async()=>{const r=await fetch("/api/actions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"exportData"})});
  const d=await r.json(); const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:"application/json"}));
  a.download="sellink-mes-donnees.json"; a.click();}}>Exporter mes données (JSON)</button>
 <form className="space-y-2" onSubmit={async e=>{e.preventDefault();
  if(!confirm("Supprimer définitivement votre compte et vos données ?"))return;
  const fd=new FormData(e.currentTarget); const x=await act("deleteAccount",{password:String(fd.get("password")??"")});
  if(x){setErr(x);return;} location.href="/";}}>
 <label>Supprimer mon compte — confirmez avec votre mot de passe
 <input required type="password" name="password" className="input mt-1"/></label>
 <button className="btn !bg-red-600 text-white">Supprimer mon compte</button></form></div>
 </div></div>; }
