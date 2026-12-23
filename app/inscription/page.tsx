"use client"; import { useState } from "react"; import { useRouter } from "next/navigation"; import { useDB } from "@/components/ui"; import type { Role } from "@/lib/store";
export default function Page(){ const {auth}=useDB(); const r=useRouter(); const [role,setRole]=useState<Role>("company"); const [err,setErr]=useState("");
 const [f,setF]=useState({name:"",email:"",password:"",city:"Casablanca",sector:"",bio:"",skills:"",languages:"Darija, Français",experience:"",phone:"",ice:"",rc:""});
 const set=(k:string,v:string)=>setF({...f,[k]:v});
 return <div className="max-w-xl mx-auto px-4 py-12"><div className="card p-7"><h1 className="text-2xl font-extrabold">Créer un compte</h1>
 <div className="grid grid-cols-2 gap-3 mt-5">
  <button onClick={()=>setRole("company")} className={`btn justify-center ${role==="company"?"btn-p":"btn-o"}`}>Entreprise</button>
  <button onClick={()=>setRole("rep")} className={`btn justify-center ${role==="rep"?"btn-p":"btn-o"}`}>Commercial indépendant</button></div>
 <form className="mt-5 grid sm:grid-cols-2 gap-4" onSubmit={async e=>{e.preventDefault();
  const x=await auth("/api/auth/register",{role,...f}); if(x){setErr(x);return;} r.push("/dashboard"); r.refresh();}}>
  <div className="sm:col-span-2"><label>{role==="company"?"Nom de l'entreprise":"Nom complet"}<input required className="input mt-1" value={f.name} onChange={e=>set("name",e.target.value)}/></label></div>
  <div><label>Email<input required type="email" className="input mt-1" value={f.email} onChange={e=>set("email",e.target.value)}/></label></div>
  <div><label>Mot de passe<input required type="password" minLength={8} className="input mt-1" value={f.password} onChange={e=>set("password",e.target.value)}/></label></div>
  <div><label>Ville<input required list="villes" className="input mt-1" value={f.city} onChange={e=>set("city",e.target.value)}/></label>
  <datalist id="villes">{["Casablanca","Rabat","Marrakech","Agadir","Tanger","Fès","Meknès","Oujda","Kénitra","Tétouan","Mohammedia","El Jadida","Béni Mellal","Nador","Khouribga","Settat","Laâyoune","Dakhla"].map(c=><option key={c} value={c}/>)}</datalist></div>
  <div><label>Secteur<input required className="input mt-1" value={f.sector} onChange={e=>set("sector",e.target.value)} placeholder="Cosmétiques, agroalimentaire…"/></label></div>
  {role==="rep"&&<><div><label>Expérience<input className="input mt-1" value={f.experience} onChange={e=>set("experience",e.target.value)} placeholder="3 ans"/></label></div>
  <div><label>Compétences<input className="input mt-1" value={f.skills} onChange={e=>set("skills",e.target.value)}/></label></div></>}
  <div><label>Téléphone (+212)<input className="input mt-1" value={f.phone} onChange={e=>set("phone",e.target.value)} placeholder="+212 6 12 34 56 78"/></label></div>
  {role==="company"&&<><div><label>ICE (15 chiffres)<input className="input mt-1" value={f.ice} onChange={e=>set("ice",e.target.value)}/></label></div>
  <div><label>RC<input className="input mt-1" value={f.rc} onChange={e=>set("rc",e.target.value)}/></label></div></>}
  <div><label>Langues<input className="input mt-1" value={f.languages} onChange={e=>set("languages",e.target.value)}/></label></div>
  <div className="sm:col-span-2"><label>Présentation<textarea className="input mt-1" rows={3} value={f.bio} onChange={e=>set("bio",e.target.value)}/></label></div>
  {err&&<p className="text-red-600 text-sm sm:col-span-2">{err}</p>}
  <button className="btn btn-p sm:col-span-2 justify-center">Créer mon compte — inscription gratuite</button></form></div></div>; }
