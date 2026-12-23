"use client"; import { useState } from "react";
export default function Page(){ const [done,setDone]=useState(false);
 return <div className="max-w-xl mx-auto px-4 py-12"><div className="card p-7"><h1 className="text-2xl font-extrabold">Contact</h1>
 {done?<p className="mt-4 text-emerald-600 font-semibold">Message enregistré sur cet appareil. Pour une réponse, créez un compte et utilisez la messagerie.</p>
 :<form className="mt-5 space-y-4" onSubmit={e=>{e.preventDefault(); const f=new FormData(e.currentTarget); const old=JSON.parse(localStorage.getItem("sellink-contact")??"[]"); old.push(Object.fromEntries(f)); localStorage.setItem("sellink-contact",JSON.stringify(old)); setDone(true);}}>
 <div><label>Nom<input required name="name" className="input mt-1"/></label></div>
 <div><label>Email<input required type="email" name="email" className="input mt-1"/></label></div>
 <div><label>Message<textarea required name="message" rows={4} className="input mt-1"/></label></div>
 <button className="btn btn-p">Envoyer</button></form>}</div></div>; }
