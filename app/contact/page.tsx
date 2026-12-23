"use client"; import { useState } from "react"; import Link from "next/link"; import { useLocale } from "@/components/ui";
const H={fr:{h:"Parlons de votre projet.",s:"Une question sur Sellink ? Envoyez une demande de support : elle est enregistrée avec une référence.",send:"Envoyer ma demande",note:""},
en:{h:"Let's talk about your project.",s:"A question about Sellink? Send a support request: it is stored with a reference.",send:"Send my request",note:"Form labels are currently in French."},
ar:{h:"لنتحدث عن مشروعك.",s:"سؤال حول Sellink؟ أرسل طلب دعم: يتم تسجيله مع مرجع.",send:"إرسال طلبي",note:"عناوين النموذج بالفرنسية حاليا."}};
const subjects=["Information générale","Compte entreprise","Compte commercial","Missions","Commissions","Problème technique","Partenariat","Autre"];
export default function Page(){ const {loc}=useLocale(); const t=H[loc];
 const [ref,setRef]=useState(""); const [err,setErr]=useState(""); const [busy,setBusy]=useState(false);
 return <div className="max-w-5xl mx-auto px-4 py-12">
 <section className="text-center max-w-2xl mx-auto"><h1 className="text-3xl sm:text-4xl font-extrabold">{t.h}</h1>
 <p className="text-gray-600 mt-3">{t.s}</p>{t.note&&<p className="text-amber-600 text-sm mt-2">{t.note}</p>}</section>
 <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
  {[["Questions générales","Modèle, inscription, fonctionnement","/faq"],["Support technique","Compte, accès, problème sur la plateforme","/aide"],["Entreprises","Missions, candidatures, commissions","/comment-ca-marche"],["Partenariats","Collaboration avec Sellink","/a-propos"]].map(([a,b,h])=>
  <Link key={a} href={h} className="card p-5 hover:border-[#2563EB] transition"><h2 className="font-bold">{a}</h2><p className="text-sm text-gray-600 mt-1">{b}</p></Link>)}
 </div>
 <div className="grid sm:grid-cols-2 gap-4 mt-6 max-w-2xl mx-auto">
  <a href="mailto:nacreddinehasba@gmail.com" className="card p-5 hover:border-[#2563EB] transition"><h2 className="font-bold">Email</h2><p className="text-sm text-[#2563EB] mt-1 break-all">nacreddinehasba@gmail.com</p></a>
  <a href="https://wa.me/212600324491" target="_blank" rel="noopener noreferrer" className="card p-5 hover:border-[#10B981] transition"><h2 className="font-bold">WhatsApp</h2><p className="text-sm text-[#10B981] font-semibold mt-1">0600 324491 — discuter sur WhatsApp</p></a>
 </div>
 <div className="card p-7 max-w-2xl mx-auto mt-10">
 {ref?<div role="status" className="text-center py-6"><p className="text-4xl" aria-hidden>✓</p>
   <h2 className="font-extrabold text-xl mt-3">Demande enregistrée</h2>
   <p className="text-gray-600 mt-2">Votre référence de support : <strong>{ref}</strong>. Conservez-la pour tout suivi.</p>
   <Link href="/faq" className="btn btn-o mt-5">Voir la FAQ</Link></div>
 :<form className="space-y-4" onSubmit={async e=>{e.preventDefault(); setBusy(true); setErr("");
   const f=new FormData(e.currentTarget);
   try{ const r=await fetch("/api/actions",{method:"POST",headers:{"Content-Type":"application/json"},
     body:JSON.stringify({type:"contact",name:String(f.get("name")),email:String(f.get("email")),phone:String(f.get("phone")||""),
      accountType:String(f.get("accountType")),subject:String(f.get("subject")),message:String(f.get("message")),
      consent:f.get("consent")==="on",website:String(f.get("website")||"")})});
    const d=await r.json().catch(()=>({}));
    if(!r.ok||!d.reference){ setErr(d.error??"L'envoi a échoué. Réessayez."); return; }
    setRef(d.reference);
   }catch{ setErr("L'envoi a échoué. Vérifiez votre connexion et réessayez."); }
   finally{ setBusy(false); }}}>
  <div className="grid sm:grid-cols-2 gap-4">
   <div><label>Nom complet<input required name="name" maxLength={120} className="input mt-1"/></label></div>
   <div><label>Email<input required type="email" name="email" className="input mt-1"/></label></div>
   <div><label>Téléphone (optionnel)<input name="phone" placeholder="+212 6XX XXX XXX" className="input mt-1"/></label></div>
   <div><label>Vous êtes<select name="accountType" className="input mt-1">
     <option value="entreprise">Entreprise</option><option value="commercial">Commercial indépendant</option>
     <option value="partenaire">Partenaire</option><option value="autre">Autre</option></select></label></div>
  </div>
  <div><label>Sujet<select name="subject" className="input mt-1">{subjects.map(s=><option key={s}>{s}</option>)}</select></label></div>
  <div><label>Message<textarea required name="message" rows={5} maxLength={3000} className="input mt-1"/></label></div>
  <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden"/>
  <label className="flex gap-2 items-start font-normal"><input required type="checkbox" name="consent" className="mt-1"/>
   <span>J'accepte que mes informations soient utilisées pour traiter ma demande, selon la <Link href="/confidentialite" className="text-[#2563EB] underline">politique de confidentialité</Link>.</span></label>
  {err&&<p className="text-red-600 text-sm" role="alert">{err}</p>}
  <button disabled={busy} className="btn btn-p disabled:opacity-60">{busy?"Envoi en cours...":t.send}</button>
 </form>}</div></div>; }
