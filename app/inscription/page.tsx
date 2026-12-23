"use client"; import { useState } from "react"; import { useRouter } from "next/navigation"; import { useDB } from "@/components/ui"; import { uid, type Role } from "@/lib/store";
export default function Page(){ const {db,update}=useDB(); const r=useRouter(); const [role,setRole]=useState<Role>("company"); const [err,setErr]=useState("");
 const [f,setF]=useState({name:"",email:"",password:"",city:"Casablanca",sector:"",bio:"",skills:"",languages:"Darija, Français",experience:""});
 const set=(k:string,v:string)=>setF({...f,[k]:v});
 return <div className="max-w-xl mx-auto px-4 py-12"><div className="card p-7"><h1 className="text-2xl font-extrabold">Créer un compte</h1>
 <div className="grid grid-cols-2 gap-3 mt-5">
  <button onClick={()=>setRole("company")} className={`btn justify-center ${role==="company"?"btn-p":"btn-o"}`}>Entreprise</button>
  <button onClick={()=>setRole("rep")} className={`btn justify-center ${role==="rep"?"btn-p":"btn-o"}`}>Commercial indépendant</button></div>
 <form className="mt-5 grid sm:grid-cols-2 gap-4" onSubmit={e=>{e.preventDefault();
  if(db?.users.some(u=>u.email===f.email.trim().toLowerCase())){setErr("Un compte existe déjà avec cet email.");return;}
  const id=uid(); update(d=>{d.users.push({id,role,...f,email:f.email.trim().toLowerCase()}); d.session=id;}); r.push("/dashboard");}}>
  <div className="sm:col-span-2"><label>{role==="company"?"Nom de l'entreprise":"Nom complet"}<input required className="input mt-1" value={f.name} onChange={e=>set("name",e.target.value)}/></label></div>
  <div><label>Email<input required type="email" className="input mt-1" value={f.email} onChange={e=>set("email",e.target.value)}/></label></div>
  <div><label>Mot de passe<input required type="password" minLength={6} className="input mt-1" value={f.password} onChange={e=>set("password",e.target.value)}/></label></div>
  <div><label>Ville<input required className="input mt-1" value={f.city} onChange={e=>set("city",e.target.value)}/></label></div>
  <div><label>Secteur<input required className="input mt-1" value={f.sector} onChange={e=>set("sector",e.target.value)} placeholder="Cosmétiques, agroalimentaire…"/></label></div>
  {role==="rep"&&<><div><label>Expérience<input className="input mt-1" value={f.experience} onChange={e=>set("experience",e.target.value)} placeholder="3 ans"/></label></div>
  <div><label>Compétences<input className="input mt-1" value={f.skills} onChange={e=>set("skills",e.target.value)}/></label></div></>}
  <div><label>Langues<input className="input mt-1" value={f.languages} onChange={e=>set("languages",e.target.value)}/></label></div>
  <div className="sm:col-span-2"><label>Présentation<textarea className="input mt-1" rows={3} value={f.bio} onChange={e=>set("bio",e.target.value)}/></label></div>
  {err&&<p className="text-red-600 text-sm sm:col-span-2">{err}</p>}
  <button className="btn btn-p sm:col-span-2 justify-center">Créer mon compte — inscription gratuite</button></form></div></div>; }
