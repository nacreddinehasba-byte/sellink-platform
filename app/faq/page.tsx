"use client"; import { useMemo,useState } from "react"; import Link from "next/link";
import { FAQ_CATS, searchFaq } from "@/lib/faq"; import { useLocale } from "@/components/ui";
const T={fr:{h:"Comment pouvons-nous vous aider ?",s:"Retrouvez toutes les informations nécessaires pour comprendre Sellink et profiter pleinement de ses opportunités commerciales.",p:"Rechercher une question, un sujet...",pop:"Questions populaires",all:"Toutes",empty:"Aucune question ne correspond à votre recherche.",clear:"Effacer la recherche",help:"Cette réponse vous a-t-elle aidé ?",yes:"Oui",no:"Non",thanks:"Merci pour votre retour.",contact:"Contacter le support",note:""},
en:{h:"How can we help you?",s:"Find everything you need to understand Sellink and its commercial opportunities.",p:"Search a question or topic...",pop:"Popular questions",all:"All",empty:"No question matches your search.",clear:"Clear search",help:"Was this answer helpful?",yes:"Yes",no:"No",thanks:"Thanks for your feedback.",contact:"Contact support",note:"Detailed answers are currently in French."},
ar:{h:"كيف يمكننا مساعدتك؟",s:"كل المعلومات اللازمة لفهم Sellink وفرصه التجارية.",p:"ابحث عن سؤال أو موضوع...",pop:"أسئلة شائعة",all:"الكل",empty:"لا يوجد سؤال مطابق لبحثك.",clear:"مسح البحث",help:"هل ساعدك هذا الجواب؟",yes:"نعم",no:"لا",thanks:"شكرا على ملاحظتك.",contact:"اتصل بالدعم",note:"الأجوبة المفصلة بالفرنسية حاليا."}};
export default function Page(){ const {loc}=useLocale(); const t=T[loc];
 const [q,setQ]=useState(""); const [cat,setCat]=useState("Toutes"); const [fb,setFb]=useState<Record<string,string>>({});
 const items=useMemo(()=>searchFaq(q,cat),[q,cat]);
 const popular=["L'inscription est-elle gratuite ?","Comment fonctionne la commission de 10% ?","Comment publier une mission ?","Comment postuler ?"];
 return <div className="container-x py-12">
  <section className="hero-bg text-white rounded-[1.75rem] p-8 sm:p-12 text-center relative overflow-hidden">
   <p className="text-xs font-extrabold uppercase tracking-[.18em] text-emerald-300">Centre d'aide</p>
   <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">{t.h}</h1><p className="mt-3 text-blue-100 max-w-2xl mx-auto">{t.s}</p>
   <div className="relative max-w-xl mx-auto mt-7">
    <input value={q} onChange={e=>setQ(e.target.value)} placeholder={t.p} aria-label={t.p} className="w-full rounded-2xl px-5 py-4 text-slate-900 bg-white pe-12 shadow-lg text-[15px]"/>
    {q&&<button aria-label={t.clear} onClick={()=>setQ("")} className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold">✕</button>}
   </div>
   <div className="mt-5 flex flex-wrap gap-2 justify-center"><span className="text-sm font-semibold text-blue-200">{t.pop} :</span>
    {popular.map(p=><button key={p} onClick={()=>{setQ(p.replace(" ?",""));setCat("Toutes");}} className="text-sm border border-white/25 rounded-full px-3 py-1 hover:bg-white/10 transition">{p}</button>)}</div>
   {t.note&&<p className="mt-4 text-sm text-amber-300">{t.note}</p>}
  </section>
  <nav aria-label="Catégories FAQ" className="flex gap-2 flex-wrap mt-8">
   {["Toutes",...FAQ_CATS].map(c=><button key={c} onClick={()=>setCat(c)} aria-pressed={cat===c} className={`rounded-full px-4 py-2 text-sm font-semibold border ${cat===c?"bg-[#2563EB] text-white border-[#2563EB]":"bg-white border-slate-300 hover:border-[#2563EB]"}`}>{c==="Toutes"?t.all:c}</button>)}
  </nav>
  <p className="text-sm text-slate-500 mt-4" role="status">{items.length} question{items.length>1?"s":""}</p>
  {items.length===0?<div className="card p-10 text-center mt-4"><p className="font-semibold">{t.empty}</p>
    <button className="btn btn-o mt-4" onClick={()=>{setQ("");setCat("Toutes");}}>{t.clear}</button></div>
  :<div className="space-y-3 mt-4">{items.map(f=><details key={f.q} className="card p-5">
    <summary className="font-bold cursor-pointer list-none flex justify-between gap-3 items-center"><span>{f.q}</span><span aria-hidden className="w-7 h-7 rounded-full bg-blue-50 text-[#2563EB] grid place-items-center font-extrabold shrink-0">+</span></summary>
    <p className="text-xs font-semibold text-[#2563EB] mt-2">{f.cat}</p>
    <p className="text-slate-600 mt-1 leading-relaxed">{f.a}</p>
    <div className="mt-3 text-sm text-slate-500 flex gap-2 items-center">{fb[f.q]?<span>{t.thanks}</span>:<><span>{t.help}</span>
     <button className="border rounded-lg px-2.5 py-1 hover:border-[#2563EB]" onClick={()=>setFb({...fb,[f.q]:"oui"})}>{t.yes}</button>
     <button className="border rounded-lg px-2.5 py-1 hover:border-[#2563EB]" onClick={()=>setFb({...fb,[f.q]:"non"})}>{t.no}</button></>}</div>
   </details>)}</div>}
  <div className="card p-7 mt-10 flex flex-wrap gap-4 items-center justify-between">
   <div><h2 className="font-extrabold text-lg">Vous ne trouvez pas votre réponse ?</h2>
   <p className="text-slate-600 text-sm mt-1">Envoyez une demande de support, elle est enregistrée avec une référence.</p></div>
   <Link href="/contact" className="btn btn-p">{t.contact}</Link></div>
 </div>; }
