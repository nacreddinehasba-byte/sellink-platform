"use client"; import Link from "next/link"; import { useState } from "react"; import { useDB, MissionCard, UserCard } from "@/components/ui";
import { Search, Building2, UserRound, BadgeCheck, Wallet } from "lucide-react";
export default function Home(){ const {db}=useDB(); const [q,setQ]=useState("");
 const missions=(db?.missions??[]).filter(m=>(m.title+m.sector+m.city).toLowerCase().includes(q.toLowerCase()));
 return <div>
 <section className="bg-[#101828] text-white"><div className="max-w-7xl mx-auto px-4 py-20 grid lg:grid-cols-2 gap-10 items-center [grid lg:grid-cols-2 gap-10 items-center>*]:min-w-0">
  <div><h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">Vendez plus.<br/>Recrutez zéro.</h1>
  <p className="mt-4 text-gray-300 text-lg">Les entreprises publient une mission. Un commercial indépendant vend. Vous payez 10% seulement après une vente confirmée : 7% pour le commercial, 3% pour Sellink. Inscription gratuite.</p>
  <div className="flex flex-wrap gap-3 mt-7"><Link href="/commerciaux" className="btn btn-p">Trouver un commercial</Link><Link href="/missions" className="btn bg-white text-[#101828]">Trouver une mission</Link></div>
  <div className="mt-8 flex w-full max-w-full bg-white rounded-xl p-1.5 max-w-lg"><Search className="text-gray-400 m-2" size={20}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Secteur, ville, mission…" className="w-0 flex-1 min-w-0 text-gray-900 outline-none px-1"/><Link href="/missions" className="btn btn-p !py-2">Chercher</Link></div></div>
  <div className="card !bg-white/5 !border-white/10 text-white p-6"><h2 className="font-bold text-lg">Exemple de vente : 10 000 DH</h2>
   <dl className="mt-4 space-y-3 text-sm"><div className="flex justify-between"><dt>Commission totale (10%)</dt><dd className="font-bold">1 000 DH</dd></div>
   <div className="flex justify-between"><dt>Pour le commercial (7%)</dt><dd className="font-bold text-emerald-400">700 DH</dd></div>
   <div className="flex justify-between"><dt>Pour Sellink (3%)</dt><dd className="font-bold">300 DH</dd></div>
   <div className="flex justify-between border-t border-white/10 pt-3"><dt>Inscription</dt><dd className="font-bold">Gratuite</dd></div></dl>
   <p className="text-xs text-gray-400 mt-4">Exemple de calcul, pas une promesse de revenu.</p></div>
 </div></section>
 <section className="max-w-7xl mx-auto px-4 py-14"><h2 className="text-2xl font-extrabold">Comment ça marche</h2>
  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
  {[["1. Publiez","L'entreprise décrit le produit, la zone et les conditions."],["2. Postulez","Les commerciaux indépendants répondent aux missions qui leur conviennent."],["3. Vendez","La vente est suivie et confirmée sur la plateforme, avec contrat."],["4. Payez après","10% après la vente confirmée. Rien avant."]].map(([a,b])=><div key={a} className="card p-5"><h3 className="font-bold">{a}</h3><p className="text-sm text-gray-600 mt-1">{b}</p></div>)}
  </div></section>
 <section className="max-w-7xl mx-auto px-4 pb-6"><div className="flex justify-between items-end"><h2 className="text-2xl font-extrabold">Missions récentes</h2><Link href="/missions" className="text-[#2563EB] font-semibold text-sm">Tout voir</Link></div>
  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">{missions.slice(0,3).map(m=><MissionCard key={m.id} m={m}/>)}</div>
  {missions.length===0&&<p className="text-gray-500 mt-4">Aucune mission pour cette recherche.</p>}</section>
 <section className="max-w-7xl mx-auto px-4 py-10 grid lg:grid-cols-2 gap-6">
  <div className="card p-7"><Building2 className="text-[#2563EB]"/><h2 className="font-extrabold text-xl mt-3">Pour les entreprises</h2><ul className="mt-3 space-y-2 text-sm text-gray-700"><li>Pas de recrutement, pas de salaire fixe.</li><li>Vous choisissez qui vend votre produit.</li><li>Vous payez après le résultat, pas avant.</li></ul><Link href="/inscription" className="btn btn-p mt-5">Publier une mission</Link></div>
  <div className="card p-7"><UserRound className="text-[#2563EB]"/><h2 className="font-extrabold text-xl mt-3">Pour les commerciaux</h2><ul className="mt-3 space-y-2 text-sm text-gray-700"><li>Des produits prêts à vendre, sans chercher d'employeur.</li><li>7% sur chaque vente confirmée.</li><li>Vous gardez votre indépendance et vos zones.</li></ul><Link href="/inscription" className="btn btn-o mt-5">Créer mon profil</Link></div>
 </section>
 <section className="max-w-7xl mx-auto px-4 pb-4"><h2 className="text-2xl font-extrabold">Commerciaux et entreprises</h2>
  <p className="text-sm text-gray-500 mt-1">Les profils marqués « démo » sont des exemples. Les vrais profils apparaissent après inscription.</p>
  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">{(db?.users??[]).slice(0,4).map(u=><UserCard key={u.id} u={u}/>)}</div></section>
 <section className="max-w-7xl mx-auto px-4 py-12"><div className="bg-[#2563EB] text-white rounded-3xl p-8 sm:p-12 flex flex-wrap gap-6 items-center justify-between">
  <div><h2 className="text-2xl sm:text-3xl font-extrabold flex gap-2 items-center"><BadgeCheck/> Commencez avec une inscription gratuite.</h2><p className="mt-2 text-blue-100 flex gap-2 items-center"><Wallet size={18}/> Inscription gratuite. 10% après une vente confirmée.</p></div>
  <Link href="/inscription" className="btn bg-white text-[#101828]">Créer un compte</Link></div></section>
 </div>; }
