"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight, BadgeCheck, Building2, Check, ChevronRight, CircleDollarSign,
  Compass, FileText, Handshake, Layers3, MapPin, Search, ShieldCheck,
  Sparkles, Target, UserRound, Users, Wallet,
} from "lucide-react";
import { AgentCard, CompanyCard, MissionCard, useDB, useLocale } from "@/components/ui";
import { MOROCCAN_CITIES, SECTORS } from "@/lib/store";
import { MATCH_CRITERIA, matchScore } from "@/lib/match";

const fmt=(n:number)=>new Intl.NumberFormat("fr-FR",{maximumFractionDigits:0}).format(n)+" MAD";

const T={
 fr:{
  badge:"Nouveau réseau commercial · Maroc",
  h1:"Vendez plus.",
  h1b:"Recrutez zéro.",
  sub:"Connectez une entreprise à des agents commerciaux indépendants. Une mission claire, une collaboration suivie, une commission seulement après résultat.",
  ctaCo:"Trouver un commercial",ctaRep:"Trouver une mission",
  calc:"Commission transparente",
 },
 en:{
  badge:"Commercial network · Morocco",
  h1:"Sell more.",h1b:"Hire zero.",
  sub:"Connect companies with independent sales agents. Clear missions, tracked collaboration and commission only after confirmed results.",
  ctaCo:"Find a sales rep",ctaRep:"Find a mission",
  calc:"Transparent commission",
 },
 ar:{
  badge:"شبكة تجارية جديدة · المغرب",
  h1:"بع أكثر.",h1b:"وظّف صفرًا.",
  sub:"اربط الشركات بالمندوبين التجاريين المستقلين. مهمّة واضحة، تعاون متابع، وعمولة فقط بعد النتيجة المؤكدة.",
  ctaCo:"ابحث عن مندوب",ctaRep:"ابحث عن مهمة",
  calc:"عمولة شفافة",
 },
} as const;

const STEPS=[
 {n:"01",icon:Building2,title:"Publiez",text:"Décrivez votre offre, votre territoire, vos objectifs et les conditions."},
 {n:"02",icon:UserRound,title:"Rencontrez",text:"Comparez les profils indépendants selon les secteurs, compétences et villes."},
 {n:"03",icon:Handshake,title:"Collaborez",text:"Acceptez les candidatures, échangez et suivez chaque candidature."},
 {n:"04",icon:CircleDollarSign,title:"Confirmez",text:"Vérifiez la vente, confirmez la preuve et calculez la commission."},
];

export default function Home(){
 const {db,error,retry}=useDB();
 const {loc}=useLocale();
 const t=T[loc];
 const [amount,setAmount]=useState(10000);
 const [matchMission,setMatchMission]=useState("");
 const a=Math.max(0,Math.round(amount)||0);

 const published=(db?.missions??[]).filter(m=>(m.status??"publiée")==="publiée");
 const featured=[...published].sort((x,y)=>Number(!!x.demo)-Number(!!y.demo)||y.createdAt.localeCompare(x.createdAt)).slice(0,6);
 const agents=[...(db?.users??[])].filter(u=>u.role==="rep").sort((x,y)=>Number(!!x.demo)-Number(!!y.demo));
 const companies=[...(db?.users??[])].filter(u=>u.role==="company").sort((x,y)=>Number(!!x.demo)-Number(!!y.demo));
 const matchTarget=published.find(m=>m.id===matchMission)??featured[0];
 const matched=matchTarget?agents.map(u=>({u,...matchScore(u,matchTarget)})).sort((x,y)=>y.score-x.score||Number(!!x.u.demo)-Number(!!y.u.demo)).slice(0,3):[];

 const activeMissionCount=published.length;
 const activeProfileCount=companies.length+agents.length;
 const cityCount=new Set([...published.map(m=>m.city),...agents.map(u=>u.city),...companies.map(u=>u.city)].filter(Boolean)).size;

 return <div>
  <section className="hero-surface">
   <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-14 sm:py-20 lg:py-24 grid lg:grid-cols-[1.05fr_.95fr] gap-12 items-center">
    <div className="relative z-10">
     <p className="hero-eyebrow"><Sparkles size={13}/>{t.badge}</p>
     <h1 className="mt-6 max-w-[760px] text-[44px] sm:text-[64px] lg:text-[76px] font-[850] leading-[.93] tracking-[-.055em]">
      {t.h1}<br/><span className="hero-accent">{t.h1b}</span>
     </h1>
     <p className="mt-6 max-w-[650px] text-base sm:text-lg leading-relaxed text-[#bfc9c3]">{t.sub}</p>
     <div className="flex flex-wrap gap-3 mt-7">
      <Link href="/agents" className="btn !bg-[#c8f169] !text-[#173126] hover:!-translate-y-0.5">{t.ctaCo}<ArrowRight size={16}/></Link>
      <Link href="/missions" className="btn border border-white/15 bg-white/7 text-white hover:bg-white/12">{t.ctaRep}</Link>
     </div>

     <form action="/missions" method="get" className="hero-search mt-8" role="search">
      <div className="hero-search-fields">
       <label className="hero-search-field"><Search size={17}/><input name="q" aria-label="Rechercher une mission" placeholder="Mission, produit ou compétence…"/></label>
       <select name="sector" aria-label="Secteur"><option value="">Secteur</option>{SECTORS.map(s=><option key={s}>{s}</option>)}</select>
       <select name="city" aria-label="Ville"><option value="">Ville</option>{MOROCCAN_CITIES.map(c=><option key={c}>{c}</option>)}</select>
       <select name="type" aria-label="Type de mission" className="hidden"><option value="">Type</option><option>Terrain</option><option>À distance</option><option>Hybride</option></select>
       <button type="submit">Rechercher</button>
      </div>
     </form>
    </div>

    <div className="relative z-10">
     <div className="market-console">
      <div className="console-header">
      <div className="console-live">Marketplace Sellink</div>
       <span className="text-[10px] font-bold uppercase tracking-wider text-[#c8f169]">Live</span>
      </div>
      <div className="console-grid">
       <div className="console-main">
        {featured.slice(0,3).map((m,index)=><Link key={m.id} href={`/missions/${m.id}`} className="console-deal">
         <span className="console-deal-mark">{String(index+1).padStart(2,"0")}</span>
         <span className="min-w-0"><b className="block truncate text-sm text-white">{m.title}</b><small>{m.sector} · {m.city}{m.demo?" · démo":""}</small></span>
         <ChevronRight size={15} className="text-[#7e9184]"/>
        </Link>)}
        {featured.length===0&&<div className="rounded-xl border border-dashed border-white/10 p-5 text-sm text-[#9eaaa2]">Les premières missions apparaîtront dès qu’une entreprise publiera une opportunité.</div>}
       </div>
       <aside className="console-side">
        <div><p className="text-[10px] text-[#8e9d93]">Agent</p><p className="mt-1 text-xl font-extrabold text-[#c8f169]">7%</p></div>
        <div><p className="text-[10px] text-[#8e9d93]">Plateforme</p><p className="mt-1 text-xl font-extrabold text-white">3%</p></div>
        <div><p className="text-[10px] text-[#8e9d93]">Exemple</p><p className="mt-1 text-sm font-bold text-white">10K MAD</p></div>
       </aside>
      </div>
     </div>
     <div className="orbit-ring"/>
    </div>
   </div>
  </section>

  <section className="signal-strip">
   <div className="max-w-[1280px] mx-auto px-4 lg:px-6 grid sm:grid-cols-2 lg:grid-cols-4">
    {[
      [Compass,"Missions disponibles",String(activeMissionCount),"publiées ou démo"],
      [Users,"Profils du réseau",String(activeProfileCount),"agents et entreprises"],
      [MapPin,"Villes représentées",String(cityCount),"actuellement indexées"],
      [ShieldCheck,"Modèle au résultat","0 MAD","avant vente confirmée"],
    ].map(([Icon,label,value,note])=>{
      const I=Icon as typeof Compass;
      return <article key={label as string} className="signal-item px-2 lg:px-5 py-4"><span className="signal-icon"><I size={18}/></span><div><p className="text-[11px] font-bold uppercase tracking-wide text-[#7a877d]">{label as string}</p><p className="mt-1 text-xl font-[850]">{value as string}</p><p className="text-[10px] text-[#96a097]">{note as string}</p></div></article>;
    })}
   </div>
  </section>

  <section className="max-w-[1280px] mx-auto px-4 lg:px-6 py-10" aria-label="Avantages Sellink">
   <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
    {[
      ["Agents indépendants","Accédez à des profils commerciaux selon votre ville et votre secteur."],
      ["Conditions publiques","Les missions présentent clairement leur territoire et leur commission."],
      ["Commission après vente confirmée","Aucune commission n’est due avant vérification de la vente."],
      ["Suivi par étapes","Candidature, collaboration, vente, paiement et litige restent traçables."],
    ].map(([title,description])=><article key={title} className="card p-5"><span className="signal-icon !w-9 !h-9"><Check size={16}/></span><h2 className="mt-4 text-sm font-extrabold">{title}</h2><p className="mt-1 text-xs leading-relaxed text-[#667268]">{description}</p></article>)}
   </div>
  </section>

  <section className="max-w-[1280px] mx-auto px-4 lg:px-6 py-16 sm:py-20">
   <div className="flex flex-wrap items-end justify-between gap-5">
    <div><p className="section-eyebrow">Opportunités commerciales</p><h2 className="mt-2 max-w-2xl text-3xl sm:text-4xl font-[850] tracking-[-.035em]">Une mission claire vaut mieux qu’un long recrutement.</h2></div>
    <Link href="/missions" className="text-sm font-extrabold text-[#16885d] inline-flex items-center gap-2">Toutes les missions <ArrowRight size={16}/></Link>
   </div>
   {error&&<div className="card p-8 text-center mt-7" role="alert"><p>Impossible de charger les missions.</p><button onClick={retry} className="btn btn-p mt-4">Réessayer</button></div>}
   {!db&&!error&&<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-7">{[1,2,3].map(i=><div key={i} className="card p-5"><div className="h-3 w-24 rounded bg-gray-200 animate-pulse"/><div className="h-5 w-4/5 rounded bg-gray-200 animate-pulse mt-5"/><div className="h-16 rounded bg-gray-100 animate-pulse mt-4"/></div>)}</div>}
   {db&&<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-7">{featured.slice(0,6).map(m=><MissionCard key={m.id} m={m}/>)}</div>}
   {db&&featured.length===0&&<div className="card p-10 text-center mt-7"><h3 className="text-xl font-extrabold">Les prochaines opportunités arrivent bientôt.</h3><p className="text-gray-500 mt-2">Créez votre profil commercial pour être prêt à postuler.</p><Link href="/inscription?role=rep" className="btn btn-p mt-5">Créer mon profil commercial</Link></div>}
  </section>

  <section className="soft-section">
   <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-16 sm:py-20">
    <div className="grid lg:grid-cols-[.8fr_1.2fr] gap-9 items-end">
     <div><p className="section-eyebrow">Comment Sellink fonctionne</p><h2 className="mt-2 text-3xl sm:text-4xl font-[850] tracking-[-.035em]">Quatre étapes. Aucun parcours caché.</h2></div>
     <p className="text-sm sm:text-base leading-relaxed text-[#667268]">Sellink rend les responsabilités explicites : l’entreprise choisit, le commercial réalise, les preuves sont vérifiées et la commission suit un état documenté.</p>
    </div>
    <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-8">
     {STEPS.map(step=>{const Icon=step.icon;return <li key={step.n} className="card p-5 sm:p-6"><div className="flex items-center justify-between"><span className="signal-icon !w-10 !h-10"><Icon size={18}/></span><span className="text-xs font-black text-[#9baa9f]">{step.n}</span></div><h3 className="mt-5 text-lg font-extrabold">{step.title}</h3><p className="mt-2 text-sm leading-relaxed text-[#667268]">{step.text}</p></li>;})}
    </ol>
   </div>
  </section>

  <section className="max-w-[1280px] mx-auto px-4 lg:px-6 py-14" aria-labelledby="sectors-h">
   <div className="flex flex-wrap justify-between items-end gap-4"><div><p className="section-eyebrow">Explorez les secteurs d'activité</p><h2 id="sectors-h" className="mt-2 text-2xl sm:text-3xl font-[850]">Où souhaitez-vous développer vos ventes ?</h2></div></div>
   <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6">
    {SECTORS.slice(0,12).map((sector,index)=><Link key={sector} href={`/missions?sector=${encodeURIComponent(sector)}`} className="card p-4"><span className="text-xs font-black text-[#16885d]">{String(index+1).padStart(2,"0")}</span><p className="mt-3 text-sm font-extrabold">{sector}</p></Link>)}
   </div>
  </section>

  <section className="max-w-[1280px] mx-auto px-4 lg:px-6 py-16 sm:py-20 grid lg:grid-cols-2 gap-5">
   <article className="green-panel rounded-[24px] p-7 sm:p-9">
    <Building2 size={26} className="text-[#c8f169]"/>
    <h2 className="mt-5 max-w-lg text-3xl font-[850] tracking-[-.035em]">Développez vos ventes sans recruter une équipe permanente.</h2>
    <ul className="mt-6 grid sm:grid-cols-2 gap-3 text-sm text-[#d0ddd4]">
     {["Choisir des agents par ville","Publier gratuitement","Accepter les candidatures","Suivre les ventes"].map(x=><li key={x} className="flex items-start gap-2"><Check size={15} className="mt-0.5 text-[#c8f169] shrink-0"/>{x}</li>)}
    </ul>
    <Link href="/inscription?role=company" className="btn !bg-[#c8f169] !text-[#173126] mt-7">Publier une mission<ArrowRight size={16}/></Link>
   </article>
   <article className="card p-7 sm:p-9">
    <Target size={26} className="text-[#16885d]"/>
    <h2 className="mt-5 max-w-lg text-3xl font-[850] tracking-[-.035em]">Votre talent mérite plus d’opportunités commerciales.</h2>
    <ul className="mt-6 grid sm:grid-cols-2 gap-3 text-sm text-[#667268]">
     {["Filtrer par mission","Construire son profil","Postuler librement","Suivre ses commissions"].map(x=><li key={x} className="flex items-start gap-2"><Check size={15} className="mt-0.5 text-[#16885d] shrink-0"/>{x}</li>)}
    </ul>
    <Link href="/inscription?role=rep" className="btn btn-p mt-7">Créer mon profil<ArrowRight size={16}/></Link>
   </article>
  </section>

  <section className="soft-section">
   <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-16 sm:py-20">
    <div className="flex flex-wrap justify-between items-end gap-4"><div><p className="section-eyebrow">Écosystème</p><h2 className="mt-2 text-3xl sm:text-4xl font-[850] tracking-[-.035em]">Entreprises à découvrir</h2></div><Link href="/entreprises" className="text-sm font-extrabold text-[#16885d]">Toutes les entreprises <ArrowRight size={16} className="inline"/></Link></div>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-7">
     {companies.slice(0,3).map(u=><CompanyCard key={u.id} u={u} missionCount={published.filter(m=>m.companyId===u.id).length}/>)}
    </div>
    {companies.length===0&&<div className="card p-8 text-center mt-7"><p>Les premières entreprises arriveront avec les inscriptions.</p><Link href="/inscription?role=company" className="btn btn-p mt-4">Inscrire mon entreprise</Link></div>}
   </div>
  </section>

  <section className="max-w-[1280px] mx-auto px-4 lg:px-6 py-16 sm:py-20">
   <div className="flex flex-wrap justify-between items-end gap-4"><div><p className="section-eyebrow">Talents commerciaux</p><h2 className="mt-2 text-3xl sm:text-4xl font-[850] tracking-[-.035em]">Agents commerciaux à découvrir — Trouver le bon agent</h2></div><Link href="/agents" className="text-sm font-extrabold text-[#16885d]">Trouver le bon agent <ArrowRight size={16} className="inline"/></Link></div>
   <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-7">{agents.slice(0,3).map(u=><AgentCard key={u.id} u={u}/>)}</div>
  </section>

  <section className="soft-section" aria-labelledby="matching-h">
   <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-16 sm:py-20 grid lg:grid-cols-[.82fr_1.18fr] gap-8 items-center">
    <div><p className="section-eyebrow">Matching transparent</p><h2 id="matching-h" className="mt-2 text-3xl sm:text-4xl font-[850] tracking-[-.035em]">Trouver le bon agent pour une vraie mission.</h2>
     <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#667268]">{MATCH_CRITERIA}</p>
     {published.length>0&&<div className="mt-5"><label htmlFor="match-mission">Mission de référence</label><select id="match-mission" className="input mt-2" value={matchTarget?.id??""} onChange={e=>setMatchMission(e.target.value)}>{published.map(m=><option key={m.id} value={m.id}>{m.title} — {m.city} · {m.sector}{m.demo?" (démo)":""}</option>)}</select></div>}
    </div>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{matched.map(({u,score,reasons})=><AgentCard key={u.id} u={u} score={score} reasons={reasons}/>)}</div>
   </div>
  </section>

  <section className="max-w-[1280px] mx-auto px-4 lg:px-6 py-16 sm:py-20">
   <div className="grid lg:grid-cols-[.7fr_1.3fr] gap-8">
    <div><p className="section-eyebrow">Commission</p><h2 className="mt-2 text-3xl sm:text-4xl font-[850] tracking-[-.035em]">{t.calc}</h2><p className="mt-3 text-sm text-[#667268]">Exemple illustratif uniquement. Aucun revenu ou paiement réel n’est garanti.</p></div>
    <div className="card p-5 sm:p-7 grid lg:grid-cols-[1fr_320px] gap-7 items-center">
     <div><label htmlFor="amount">Montant d’une vente confirmée</label><input id="amount" type="number" min="0" max="10000000" step="100" value={amount} onChange={e=>setAmount(Number(e.target.value))} className="input mt-2 text-lg font-extrabold"/><input type="range" min="0" max="100000" step="500" value={Math.min(a,100000)} onChange={e=>setAmount(Number(e.target.value))} aria-label="Montant" className="mt-5 w-full accent-[#16885d]"/></div>
     <dl className="rounded-2xl bg-[#0b1220] p-5 text-white">
      <div className="flex justify-between border-b border-white/10 pb-3"><dt className="text-xs text-[#aab7af]">Vente</dt><dd className="font-bold">{fmt(a)}</dd></div>
      <div className="flex justify-between py-3"><dt className="text-xs text-[#aab7af]">Commercial · 7%</dt><dd className="font-bold text-[#c8f169]">{fmt(Math.round(a*.07))}</dd></div>
       <div className="flex justify-between border-t border-white/10 py-3"><dt className="text-xs text-[#aab7af]">Sellink · 3%</dt><dd className="font-bold">{fmt(Math.round(a*.03))}</dd></div>
       <div className="flex justify-between border-t border-white/10 pt-3"><dt className="text-xs text-[#aab7af]">Commission totale · 10%</dt><dd className="font-bold text-white">{fmt(Math.round(a*.10))}</dd></div>
     </dl>
    </div>
   </div>
  </section>

  <section className="max-w-[1280px] mx-auto px-4 lg:px-6 pb-16">
   <div className="green-panel rounded-[28px] p-8 sm:p-12">
    <div className="grid lg:grid-cols-[1fr_auto] gap-8 items-end">
     <div><p className="text-xs font-black uppercase tracking-[.14em] text-[#c8f169]">Le prochain partenariat</p><h2 className="mt-3 max-w-3xl text-3xl sm:text-5xl font-[850] leading-tight tracking-[-.045em]">Construisez une collaboration commerciale, pas juste une liste de profils.</h2></div>
     <div className="flex flex-wrap gap-3"><Link href="/inscription?role=company" className="btn !bg-[#c8f169] !text-[#173126]">Créer un compte entreprise</Link><Link href="/inscription?role=rep" className="btn border border-white/15 bg-white/7 text-white">Rejoindre comme commercial</Link></div>
    </div>
   </div>
  </section>

  <section className="max-w-[1280px] mx-auto px-4 lg:px-6 pb-16" aria-labelledby="faq-h">
   <div className="flex flex-wrap justify-between items-end gap-4"><div><p className="section-eyebrow">Questions fréquentes</p><h2 id="faq-h" className="mt-2 text-3xl font-[850]">Les réponses essentielles.</h2></div><Link href="/faq" className="text-sm font-extrabold text-[#16885d]">Toutes les questions</Link></div>
   <div className="mt-6 grid md:grid-cols-2 gap-3">
    {[["L’inscription est-elle gratuite ?","Oui. Entreprises et commerciaux peuvent créer un compte gratuitement."],["Quand la commission est-elle due ?","Seulement après une vente déclarée puis confirmée par l’entreprise."],["Comment sont répartis les 10 % ?","7 % au commercial et 3 % à Sellink selon le modèle présenté."],["Les témoignages sont-ils réels ?","Les exemples visibles sont fictifs et clairement étiquetés comme démonstrations."],["Comment une vente est-elle confirmée ?","Le commercial fournit une preuve, puis l’entreprise confirme ou ouvre un litige."],["Confiance et transparence","Chaque montant, statut et commission doit rester traçable. Les simulations sont clairement séparées des données réelles."]].map(([q,a])=><details key={q} className="card p-5"><summary className="cursor-pointer font-extrabold">{q}</summary><p className="mt-3 text-sm leading-relaxed text-[#667268]">{a}</p></details>)}
   </div>
   <p className="mt-4 text-xs text-[#667268]">Témoignages de démonstration fictifs — démo fictive : les exemples illustrent le modèle et ne représentent pas de vrais avis clients.</p>
  </section>
 </div>;
}
