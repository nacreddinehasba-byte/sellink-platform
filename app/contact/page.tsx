"use client"; import { useState } from "react"; import { useDB } from "@/components/ui";
export default function Page(){ const {act}=useDB(); const [done,setDone]=useState(false); const [err,setErr]=useState("");
 return <div className="max-w-xl mx-auto px-4 py-12"><div className="card p-7"><h1 className="text-2xl font-extrabold">Contact</h1>
 {done?<p className="mt-4 text-emerald-600 font-semibold">Message envoyé. Pour une réponse plus rapide, créez un compte et utilisez la messagerie.</p>
 :<form className="mt-5 space-y-4" onSubmit={async e=>{e.preventDefault(); const f=new FormData(e.currentTarget);
   const x=await act("contact",{name:String(f.get("name")),email:String(f.get("email")),message:String(f.get("message"))});
   if(x){setErr(x);return;} setDone(true);}}>
 <div><label>Nom<input required name="name" className="input mt-1"/></label></div>
 <div><label>Email<input required type="email" name="email" className="input mt-1"/></label></div>
 <div><label>Message<textarea required name="message" rows={4} className="input mt-1"/></label></div>
 {err&&<p className="text-red-600 text-sm" role="alert">{err}</p>}
 <button className="btn btn-p">Envoyer</button></form>}</div></div>; }
