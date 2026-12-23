"use client"; import { useState } from "react"; import Link from "next/link"; import { useRouter } from "next/navigation"; import { useDB } from "@/components/ui";
export default function Page(){ const {auth}=useDB(); const r=useRouter(); const [email,setEmail]=useState(""); const [pw,setPw]=useState(""); const [err,setErr]=useState(""); const [msg,setMsg]=useState("");
 return <div className="max-w-md mx-auto px-4 py-14"><div className="card p-7"><h1 className="text-2xl font-extrabold">Connexion</h1>
 <form className="mt-5 space-y-4" onSubmit={async e=>{e.preventDefault(); const x=await auth("/api/auth/login",{email,password:pw});
  if(x){setErr(x);return;} r.push("/dashboard"); r.refresh();}}>
 <div><label>Email<input required type="email" className="input mt-1" value={email} onChange={e=>setEmail(e.target.value)}/></label></div>
 <div><label>Mot de passe<input required type="password" className="input mt-1" value={pw} onChange={e=>setPw(e.target.value)}/></label></div>
 {err&&<p className="text-red-600 text-sm" role="alert">{err}</p>}{msg&&<p className="text-emerald-600 text-sm">{msg}</p>}
 <button className="btn btn-p w-full justify-center">Se connecter</button></form>
 <button className="text-sm text-[#2563EB] font-semibold mt-4" onClick={async()=>{
   if(!email){setErr("Écrivez votre email, puis cliquez sur mot de passe oublié.");return;}
   const res=await fetch("/api/auth/reset",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email})});
   const d=await res.json().catch(()=>({})); setErr(""); setMsg(d.message??"Demande envoyée.");}}>Mot de passe oublié ?</button>
 <p className="text-sm mt-4">Pas de compte ? <Link className="text-[#2563EB] font-semibold" href="/inscription">Inscription gratuite</Link></p>
 </div></div>; }
