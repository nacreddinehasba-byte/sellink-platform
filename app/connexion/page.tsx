"use client"; import { useState } from "react"; import Link from "next/link"; import { useRouter } from "next/navigation"; import { useDB } from "@/components/ui";
export default function Page(){ const {db,update}=useDB(); const r=useRouter(); const [email,setEmail]=useState(""); const [pw,setPw]=useState(""); const [err,setErr]=useState("");
 return <div className="max-w-md mx-auto px-4 py-14"><div className="card p-7"><h1 className="text-2xl font-extrabold">Connexion</h1>
 <form className="mt-5 space-y-4" onSubmit={e=>{e.preventDefault(); const u=db?.users.find(x=>x.email===email.trim().toLowerCase()&&x.password===pw);
  if(!u){setErr("Email ou mot de passe incorrect.");return;} update(d=>{d.session=u.id;}); r.push("/dashboard");}}>
 <div><label>Email<input required type="email" className="input mt-1" value={email} onChange={e=>setEmail(e.target.value)}/></label></div>
 <div><label>Mot de passe<input required type="password" className="input mt-1" value={pw} onChange={e=>setPw(e.target.value)}/></label></div>
 {err&&<p className="text-red-600 text-sm">{err}</p>}<button className="btn btn-p w-full justify-center">Se connecter</button></form>
 <p className="text-sm mt-4">Pas de compte ? <Link className="text-[#2563EB] font-semibold" href="/inscription">Inscrivez-vous</Link></p>
 <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm mt-5"><p className="font-bold">Comptes démo (mot de passe : demo1234)</p>
 <p>demo-entreprise@sellink.local</p><p>demo-commercial@sellink.local</p></div></div></div>; }
