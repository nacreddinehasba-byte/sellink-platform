"use client";
import Link from "next/link"; import { useState } from "react";
import { useDB, useLocale, MissionCard, UserCard, AgentCard } from "@/components/ui";
import { SECTORS, MOROCCAN_CITIES } from "@/lib/store";
import { matchScore, MATCH_CRITERIA } from "@/lib/match";
import type { LucideIcon } from "lucide-react";
import { Search, Building2, UserRound, BadgeCheck, ShieldCheck, FileText, Scale, Wallet, ArrowRight, Check,
 Home as HomeIcon, Car, Cpu, Phone, ShoppingCart, Landmark, Umbrella, Shirt, Sparkles, GraduationCap, Sprout, Plane, Briefcase, Zap, HeartPulse } from "lucide-react";

const fmt=(n:number)=>new Intl.NumberFormat("fr-FR",{maximumFractionDigits:0}).format(n)+" MAD";
const T={
 fr:{badge:"Marketplace commerciale — Maroc",h1a:"Vendez plus.",h1b:"Recrutez zéro.",
  sub:"Connectez votre entreprise aux commerciaux indépendants et développez vos ventes grâce à un modèle basé sur la performance.",
  note:"Publiez vos missions gratuitement. Trouvez les bons profils. Payez une commission uniquement après une vente confirmée.",
  ctaCo:"Trouver un commercial",ctaRep:"Trouver une mission",ph:"Rechercher une mission, un secteur ou une ville…",search:"Rechercher",
  calc:"Un modèle transparent, basé sur les résultats.",calcSub:"Vous ne payez une commission qu'après une vente confirmée.",
  missions:"Découvrez les opportunités commerciales.",missionsSub:"Explorez les missions proposées par les entreprises sur Sellink.",
  sectors:"Explorez les secteurs d'activité.",how:"Comment Sellink fonctionne",faq:"Questions fréquentes",
  final:"Prêt à développer votre potentiel commercial ?",finalSub:"Rejoignez un écosystème qui rapproche les entreprises et les talents commerciaux indépendants.",companies:"Entreprises à découvrir",agents:"Agents commerciaux à découvrir",matching:"Trouver le bon agent",trust:"Confiance et transparence",benefits:["Inscription gratuite","Agents indépendants","Missions commerciales","Commission après vente confirmée"]},
 en:{badge:"Commercial marketplace — Morocco",h1a:"Sell more.",h1b:"Hire zero.",
  sub:"Connect your company with independent sales representatives and grow sales with a performance-based model.",
  note:"Publish missions for free. Find the right profiles. Pay commission only after a confirmed sale.",
  ctaCo:"Find a sales rep",ctaRep:"Find a mission",ph:"Search a mission, sector or city…",search:"Search",
  calc:"A transparent, results-based model.",calcSub:"You pay commission only after a confirmed sale.",
  missions:"Discover commercial opportunities.",missionsSub:"Explore missions published by companies on Sellink.",
  sectors:"Explore business sectors.",how:"How Sellink works",faq:"Frequently asked questions",
  final:"Ready to grow your commercial potential?",finalSub:"Join an ecosystem connecting companies and independent sales talent.",companies:"Companies to discover",agents:"Sales agents to discover",matching:"Find the right agent",trust:"Trust and transparency",benefits:["Free registration","Independent agents","Commercial missions","Commission after confirmed sale"]},
 ar:{badge:"سوق تجاري — المغرب",h1a:"بع أكثر.",h1b:"وظّف صفرًا.",
  sub:"اربط شركتك بالمندوبين التجاريين المستقلين وطوّر مبيعاتك بنموذج قائم على الأداء.",
  note:"انشر مهامك مجانًا. اعثر على الملفات المناسبة. ادفع العمولة فقط بعد بيع مؤكد.",
  ctaCo:"ابحث عن مندوب تجاري",ctaRep:"ابحث عن مهمة",ph:"ابحث عن مهمة أو قطاع أو مدينة…",search:"بحث",
  calc:"نموذج شفاف قائم على النتائج.",calcSub:"تدفع العمولة فقط بعد بيع مؤكد.",
  missions:"اكتشف الفرص التجارية.",missionsSub:"استكشف المهام التي تنشرها الشركات على Sellink.",
  sectors:"استكشف قطاعات النشاط.",how:"كيف تعمل Sellink",faq:"الأسئلة الشائعة",
  final:"جاهز لتطوير إمكاناتك التجارية؟",finalSub:"انضم إلى منظومة تربط الشركات بالمواهب التجارية المستقلة.",companies:"شركات للاكتشاف",agents:"وكلاء تجاريون للاكتشاف",matching:"اعثر على الوكيل المناسب",trust:"الثقة والشفافية",benefits:["تسجيل مجاني","وكلاء مستقلون","مهام تجارية","عمولة بعد بيع مؤكد"]},
} as const;

const SECTOR_ICONS:Record<string,LucideIcon>={Immobilier:HomeIcon,Automobile:Car,Technologie:Cpu,Télécommunications:Phone,"E-commerce":ShoppingCart,Finance:Landmark,Assurance:Umbrella,Mode:Shirt,Cosmétiques:Sparkles,Éducation:GraduationCap,Agriculture:Sprout,Tourisme:Plane,"Services aux entreprises":Briefcase,Énergie:Zap,Santé:HeartPulse};
const STEPS=[
 ["01","L'entreprise publie une mission","Produit ou service, ville, client cible et conditions de commission. Publication gratuite."],
 ["02","Les commerciaux postulent","Ils filtrent par ville et secteur, lisent les conditions, puis postulent. L'entreprise choisit."],
 ["03","La vente est réalisée","Le commercial vend, puis déclare la vente avec une preuve : facture, bon de commande ou paiement."],
 ["04","Vente confirmée, commission calculée","L'entreprise confirme sous 7 jours. 7 % pour le commercial, 3 % pour Sellink, virement sous 15 jours."],
];
const FAQ6:[string,string][]=[
 ["L'inscription est-elle gratuite ?","Oui, pour les entreprises comme pour les commerciaux. La publication de missions est gratuite aussi."],
 ["Comment fonctionne la commission de 10 % ?","Uniquement sur une vente confirmée, payée par l'entreprise : 7 % au commercial, 3 % à Sellink. Le prix client ne change pas."],
 ["Comment publier une mission ?","Créez un compte entreprise, puis tableau de bord → Publier une mission : titre, secteur, ville, mode et conditions."],
 ["Comment postuler à une mission ?","Créez un profil commercial, ouvrez une mission publiée et envoyez votre message. Une candidature par mission."],
 ["Comment une vente est-elle confirmée ?","Le commercial déclare la vente avec preuve ; l'entreprise confirme ou refuse avec motif, sous 7 jours. Sans réponse, revue de litige, pas de confirmation automatique."],
 ["Comment sont traités les paiements ?","Virement par l'entreprise sous 15 jours après confirmation. Sellink ne détient pas les fonds et ne propose pas de séquestre."],
];

export default function Home(){ const {db,error,retry}=useDB(); const {loc}=useLocale(); const t=T[loc];
 const [amount,setAmount]=useState(10000); const [matchMission,setMatchMission]=useState("");
 const a=Math.max(0,Math.round(amount)||0);
 const published=(db?.missions??[]).filter(m=>(m.status??"publiée")==="publiée");
 const featured=[...published].sort((x,y)=>Number(!!x.demo)-Number(!!y.demo)||y.createdAt.localeCompare(x.createdAt)).slice(0,6);
 const realCount=(s:string)=>published.filter(m=>m.sector===s&&!m.demo).length;
 const companies=[...(db?.users??[])].filter(u=>u.role==="company").sort((x,y)=>Number(!!x.demo)-Number(!!y.demo)).slice(0,4);
 const matchTarget=published.find(m=>m.id===matchMission)??featured[0];
 const matched=matchTarget?[...(db?.users??[])].filter(u=>u.role==="rep")
  .map(u=>({u,...matchScore(u,matchTarget)})).sort((x,y)=>y.score-x.score||Number(!!x.u.demo)-Number(!!y.u.demo)).slice(0,3):[];
 const section="max-w-7xl mx-auto px-4";
 return <div>
 {/* HERO + SEARCH */}
 <section className="hero-bg text-white"><div className={`${section} py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center`}>
  <div>
   <p className="inline-block text-xs font-bold uppercase tracking-wider bg-white/10 rounded-full px-3 py-1">{t.badge}</p>
   <h1 className="text-4xl sm:text-6xl font-extrabold leading-[1.05] mt-5">{t.h1a}<br/><span className="text-[#60A5FA]">{t.h1b}</span></h1>
   <p className="mt-5 text-gray-300 text-lg">{t.sub}</p>
   <p className="mt-2 text-gray-400">{t.note}</p>
   <div className="flex flex-wrap gap-3 mt-7">
    <Link href="/inscription?role=company" className="btn btn-p">Publier une mission — gratuit <ArrowRight size={16}/></Link>
    <Link href="/inscription?role=rep" className="btn bg-white text-[#101828]">Créer mon profil commercial</Link></div>
   <p className="mt-3 text-sm text-gray-400">Ou explorez d'abord : <Link href="/commerciaux" className="underline font-semibold text-gray-200">{t.ctaCo}</Link> · <Link href="/missions" className="underline font-semibold text-gray-200">{t.ctaRep}</Link> · <Link href="/paiement" className="underline font-semibold text-gray-200">Paiement</Link></p>
   <form action="/missions" method="get" className="mt-8 bg-white rounded-2xl p-2 grid gap-2 sm:grid-cols-[1fr_auto]" role="search">
    <label className="flex items-center gap-2 px-2"><Search className="text-gray-400 shrink-0" size={20}/>
     <input name="q" placeholder={t.ph} aria-label={t.ph} className="w-full min-w-0 text-gray-900 outline-none py-2"/></label>
    <button className="btn btn-p justify-center">{t.search}</button>
    <div className="grid grid-cols-3 gap-2 sm:col-span-2">
     <select name="sector" aria-label="Secteur" className="input !py-2 text-sm text-gray-900"><option value="">Secteur</option>{SECTORS.map(s=><option key={s}>{s}</option>)}</select>
     <select name="city" aria-label="Ville" className="input !py-2 text-sm text-gray-900"><option value="">Ville</option>{MOROCCAN_CITIES.map(c=><option key={c}>{c}</option>)}</select>
     <select name="type" aria-label="Type de mission" className="input !py-2 text-sm text-gray-900"><option value="">Type</option><option>Terrain</option><option>À distance</option><option>Hybride</option></select>
    </div>
   </form>
  </div>
  {/* Aperçu marketplace : vraies missions/profils, démo étiquetée */}
  <div className="relative" aria-label="Aperçu de la marketplace Sellink">
   <div className="bg-white text-gray-900 rounded-3xl p-5 shadow-2xl">
    <div className="flex items-center justify-between"><p className="font-extrabold">Marketplace Sellink</p>
     <span className="text-xs font-bold bg-emerald-100 text-emerald-800 rounded-full px-2 py-0.5">Inscription gratuite</span></div>
    <div className="space-y-3 mt-4">
     {(featured.slice(0,2).length?featured.slice(0,2):[]).map(m=>
      <Link key={m.id} href={`/missions/${m.id}`} className="block border border-gray-200 rounded-2xl p-4 hover:border-[#2563EB] transition">
       <div className="flex gap-2 items-center text-xs text-gray-500"><span className="bg-blue-50 text-[#2563EB] font-semibold rounded-full px-2 py-0.5">{m.sector}</span><span>{m.city}</span>{m.demo&&<span className="font-bold bg-amber-100 text-amber-800 rounded-full px-2 py-0.5">démo</span>}</div>
       <p className="font-bold mt-1.5 text-sm">{m.title}</p>
       <p className="text-xs font-semibold text-emerald-700 mt-1">Commission 10 % après vente confirmée · 7 % agent</p></Link>)}
     {featured.length===0&&<p className="text-sm text-gray-500 border border-dashed border-gray-300 rounded-2xl p-4">Les premières missions arrivent bientôt. Publiez la vôtre gratuitement.</p>}
    </div>
    <div className="grid grid-cols-3 gap-2 mt-4 text-center text-xs">
     <div className="bg-gray-50 rounded-xl p-3"><p className="font-extrabold text-base">7 %</p><p className="text-gray-500">Agent</p></div>
     <div className="bg-gray-50 rounded-xl p-3"><p className="font-extrabold text-base">3 %</p><p className="text-gray-500">Sellink</p></div>
     <div className="bg-gray-50 rounded-xl p-3"><p className="font-extrabold text-base">10 000</p><p className="text-gray-500">MAD exemple</p></div>
    </div>
   </div>
   {(db?.users??[]).filter(u=>u.role==="rep").slice(0,1).map(u=>
    <Link key={u.id} href={`/agents/${u.id}`} className="hidden sm:flex items-center gap-3 bg-white text-gray-900 rounded-2xl shadow-xl p-3.5 absolute -bottom-6 -start-4 max-w-xs hover:shadow-2xl transition">
     <span className="w-10 h-10 rounded-full bg-[#101828] text-white grid place-items-center font-bold shrink-0">{u.name.charAt(0)}</span>
     <span className="text-sm min-w-0"><span className="font-bold block truncate">{u.name}</span>
     <span className="text-xs text-gray-500">{u.city} · {u.sector}{u.demo?" · démo":""}</span></span></Link>)}
  </div>
 </div></section>

 {/* BENEFITS */}
 <section className="bg-white border-b border-gray-200"><div className={`${section} py-5 grid grid-cols-2 lg:grid-cols-4 gap-3`}>
  {t.benefits.map(b=><p key={b} className="flex items-center gap-2 font-semibold text-sm"><Check className="text-emerald-600 shrink-0" size={18}/>{b}</p>)}
 </div></section>

 {/* FICHE SERVICE — anatomie TP : accroche, problème, caractéristiques, bénéfices, réassurance, CTA */}
 <section className={`${section} pt-16`} aria-labelledby="service-h">
  <p className="eyebrow">Le service en vedette</p>
  <h2 id="service-h" className="text-3xl font-extrabold mt-1">Sellink — inscription gratuite, 0 MAD</h2>
  <p className="text-gray-500 mt-2 max-w-3xl">Recruter un commercial coûte avant la première vente. Publier une mission sur Sellink ne coûte rien : vous ne payez qu'après une vente confirmée, avec preuve.</p>
  <div className="grid sm:grid-cols-2 gap-4 mt-6">
   <article className="card p-7"><p className="text-sm font-bold text-gray-500">VARIANTE 1 — ENTREPRISE</p>
    <p className="text-3xl font-extrabold mt-1">0 MAD <span className="text-base font-semibold text-gray-500">à l'inscription</span></p>
    <ul className="mt-4 space-y-2 text-gray-700 text-sm">
     {["Mission publiée gratuitement, conditions écrites","Commerciaux par ville et secteur, candidatures à choisir","Commission 10 % seulement après vente confirmée","Virement sous 15 jours, annulation 14 jours encadrée"].map(x=>
      <li key={x} className="flex gap-2"><Check className="text-emerald-600 shrink-0" size={18}/>{x}</li>)}
    </ul>
    <Link href="/inscription?role=company" className="btn btn-p mt-5">Commencer comme entreprise</Link></article>
   <article className="card p-7"><p className="text-sm font-bold text-gray-500">VARIANTE 2 — COMMERCIAL</p>
    <p className="text-3xl font-extrabold mt-1">0 MAD <span className="text-base font-semibold text-gray-500">à l'inscription</span></p>
    <ul className="mt-4 space-y-2 text-gray-700 text-sm">
     {["Profil gratuit, missions terrain, à distance ou hybride","Conditions et commission connues avant de postuler","7 % sur chaque vente confirmée éligible","Vente déclarée avec preuve, paiement suivi sur la plateforme"].map(x=>
      <li key={x} className="flex gap-2"><Check className="text-emerald-600 shrink-0" size={18}/>{x}</li>)}
    </ul>
    <Link href="/inscription?role=rep" className="btn btn-p mt-5">Commencer comme commercial</Link></article>
  </div>
  <p className="text-sm text-gray-500 mt-4">Réassurance : pas de carte demandée pour commencer, pas de séquestre promis, Sellink ne détient pas les fonds. <Link href="/paiement" className="text-[#2563EB] font-semibold">Voir comment le paiement fonctionne</Link> · <Link href="/tarifs" className="text-[#2563EB] font-semibold">Tarifs</Link></p>
  <div className="flex flex-wrap gap-2 mt-4 text-xs font-semibold text-gray-600">
   {["Maroc · MAD","Casablanca GMT+1","Français + arabe (RTL)","Pensé mobile d'abord"].map(x=>
    <span key={x} className="bg-white border border-gray-200 rounded-full px-3 py-1">{x}</span>)}
  </div>
 </section>

 {/* CALCULATOR */}
 <section className={`${section} py-16`} aria-labelledby="calc-h">
  <h2 id="calc-h" className="text-3xl font-extrabold">{t.calc}</h2><p className="text-gray-500 mt-2">{t.calcSub}</p>
  <div className="card p-6 sm:p-8 mt-6 grid lg:grid-cols-2 gap-8">
   <div>
    <label htmlFor="amount">Montant d'une vente confirmée (MAD)</label>
    <input id="amount" type="number" min="0" max="10000000" step="100" value={amount}
     onChange={e=>setAmount(Number(e.target.value))} className="input mt-2 text-lg font-bold"/>
    <input type="range" min="0" max="100000" step="500" value={Math.min(a,100000)} aria-label="Montant (curseur)"
     onChange={e=>setAmount(Number(e.target.value))} className="w-full mt-4 accent-[#2563EB]"/>
    <p className="text-sm text-gray-500 mt-3">Exemple illustratif, pas un revenu garanti. L'entreprise paie la commission ; le prix payé par le client ne change pas, sauf mention contraire dans la mission. <Link href="/faq" className="text-[#2563EB] font-semibold">Politique de commission</Link></p>
   </div>
   <dl className="space-y-3 text-base" aria-live="polite">
    <div className="flex justify-between border-b pb-3"><dt>Vente confirmée</dt><dd className="font-extrabold">{fmt(a)}</dd></div>
    <div className="flex justify-between"><dt>Commercial (7 %)</dt><dd className="font-extrabold text-emerald-600">{fmt(Math.round(a*0.07))}</dd></div>
    <div className="flex justify-between"><dt>Sellink (3 %)</dt><dd className="font-extrabold">{fmt(Math.round(a*0.03))}</dd></div>
    <div className="flex justify-between border-t pt-3"><dt>Commission totale (10 %)</dt><dd className="font-extrabold text-[#2563EB]">{fmt(Math.round(a*0.10))}</dd></div>
   </dl>
  </div>
 </section>

 {/* FEATURED MISSIONS */}
 <section className={`${section} pb-16`} aria-labelledby="missions-h">
  <div className="flex flex-wrap justify-between items-end gap-3">
   <div><h2 id="missions-h" className="text-3xl font-extrabold">{t.missions}</h2><p className="text-gray-500 mt-2">{t.missionsSub}</p></div>
   <Link href="/missions" className="text-[#2563EB] font-semibold">Toutes les missions <ArrowRight size={16} className="inline"/></Link></div>
  {!db&&!error&&<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6" aria-busy="true" aria-label="Chargement des missions">
   {[1,2,3].map(i=><div key={i} className="card p-5 space-y-3"><div className="h-4 w-1/3 bg-gray-200 rounded animate-pulse"/><div className="h-5 w-4/5 bg-gray-200 rounded animate-pulse"/><div className="h-4 w-full bg-gray-100 rounded animate-pulse"/></div>)}</div>}
  {error&&<div className="card p-10 text-center mt-6" role="alert"><p className="font-semibold">Impossible de charger les missions pour le moment.</p>
   <button onClick={retry} className="btn btn-p mt-4">Réessayer</button></div>}
  {db&&featured.length>0&&<><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">{featured.map(m=><MissionCard key={m.id} m={m}/>)}</div>
   {featured.some(m=>m.demo)&&<p className="text-sm text-gray-500 mt-3">Les missions marquées « démo » sont des exemples. Les vraies missions apparaissent dès qu'une entreprise publie.</p>}</>}
  {db&&featured.length===0&&<div className="card p-10 text-center mt-6">
   <h3 className="text-xl font-extrabold">Les prochaines opportunités arrivent bientôt.</h3>
   <p className="text-gray-500 mt-2">Créez votre profil commercial pour être prêt à découvrir les nouvelles missions.</p>
   <div className="flex flex-wrap justify-center gap-3 mt-5">
    <Link href="/inscription?role=rep" className="btn btn-p">Créer mon profil commercial</Link>
    <a href="#secteurs" className="btn btn-o">Explorer les secteurs</a></div></div>}
 </section>

 {/* SECTORS */}
 <section id="secteurs" className="bg-white border-y border-gray-200"><div className={`${section} py-16`}>
  <h2 className="text-3xl font-extrabold">{t.sectors}</h2>
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-6">
   {SECTORS.map(s=>{ const Icon=SECTOR_ICONS[s]??Briefcase; const n=realCount(s);
    return <Link key={s} href={`/missions?sector=${encodeURIComponent(s)}`} className="card p-4 hover:border-[#2563EB] transition">
     <Icon className="text-[#2563EB]" size={22}/><p className="font-bold text-sm mt-2">{s}</p>
     {n>0&&<p className="text-xs text-gray-500 mt-1">{n} mission{n>1?"s":""}</p>}</Link>; })}
  </div>
 </div></section>

 {/* HOW */}
 <section className={`${section} py-16`} aria-labelledby="how-h">
  <div className="flex flex-wrap justify-between items-end gap-3"><h2 id="how-h" className="text-3xl font-extrabold">{t.how}</h2>
   <Link href="/comment-ca-marche" className="text-[#2563EB] font-semibold">Le détail complet <ArrowRight size={16} className="inline"/></Link></div>
  <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
   {STEPS.map(([n,title,d])=><li key={n} className="card p-6"><p className="text-3xl font-extrabold text-[#2563EB]">{n}</p>
    <h3 className="font-bold mt-2">{title}</h3><p className="text-sm text-gray-600 mt-1">{d}</p></li>)}
  </ol>
 </section>

 {/* COMPANIES / REPS */}
 <section className={`${section} pb-16 grid lg:grid-cols-2 gap-6`}>
  <article className="card p-7 sm:p-9">
   <Building2 className="text-[#2563EB]" size={30}/>
   <h2 className="font-extrabold text-2xl mt-3">Développez vos ventes sans recruter une équipe permanente.</h2>
   <ul className="mt-4 space-y-2 text-gray-700">
    {["Accès à des commerciaux indépendants, par ville et secteur","Publiez vos opportunités gratuitement","Choisissez les candidatures qui vous conviennent","Ouvrez de nouvelles villes sans ouvrir de poste","Conditions de commission écrites avant de commencer","Vous payez après la vente confirmée, pas avant"].map(x=>
     <li key={x} className="flex gap-2"><Check className="text-emerald-600 shrink-0" size={18}/>{x}</li>)}
   </ul>
   <div className="flex flex-wrap gap-3 mt-6">
    <Link href="/inscription?role=company" className="btn btn-p">Publier une mission</Link>
    <Link href="/entreprises" className="btn btn-o">Découvrir l'espace entreprise</Link></div>
  </article>
  <article className="card p-7 sm:p-9">
   <UserRound className="text-[#2563EB]" size={30}/>
   <h2 className="font-extrabold text-2xl mt-3">Votre talent commercial mérite plus d'opportunités.</h2>
   <ul className="mt-4 space-y-2 text-gray-700">
    {["Découvrez les missions disponibles, terrain, à distance ou hybride","Postulez auprès de plusieurs entreprises","Travaillez dans plusieurs secteurs","Construisez un profil professionnel complet","Développez vos relations commerciales","7 % sur chaque vente confirmée éligible"].map(x=>
     <li key={x} className="flex gap-2"><Check className="text-emerald-600 shrink-0" size={18}/>{x}</li>)}
   </ul>
   <div className="flex flex-wrap gap-3 mt-6">
    <Link href="/missions" className="btn btn-p">Trouver une mission</Link>
    <Link href="/inscription?role=rep" className="btn btn-o">Créer mon profil</Link></div>
  </article>
 </section>

 {/* FEATURED COMPANIES */}
 <section className={`${section} pb-16`} aria-labelledby="companies-h">
  <div className="flex flex-wrap justify-between items-end gap-3">
   <div><p className="eyebrow">Entreprises</p><h2 id="companies-h" className="text-3xl font-extrabold mt-1">{t.companies}</h2>
   <p className="text-gray-500 mt-2">Entreprises réelles d'abord ; les exemples sont marqués « démo ». Le badge « vérifié » n'apparaît qu'après une vérification réelle.</p></div>
   <Link href="/entreprises" className="text-[#2563EB] font-semibold">Toutes les entreprises <ArrowRight size={16} className="inline"/></Link></div>
  {companies.length>0
   ? <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">{companies.map(u=><UserCard key={u.id} u={u}/>)}</div>
   : <div className="card p-10 text-center mt-6"><p className="font-semibold">Les premières entreprises arrivent bientôt.</p>
      <Link href="/inscription?role=company" className="btn btn-p mt-4">Créer un compte entreprise</Link></div>}
 </section>

 {/* FEATURED AGENTS */}
 <section className={`${section} pb-16`} aria-labelledby="agents-h">
  <div className="flex flex-wrap justify-between items-end gap-3">
   <div><h2 id="agents-h" className="text-3xl font-extrabold">{t.agents}</h2>
   <p className="text-gray-500 mt-2">Profils réels d'abord ; les exemples sont marqués « démo ».</p></div>
   <Link href="/agents" className="text-[#2563EB] font-semibold">Tous les agents <ArrowRight size={16} className="inline"/></Link></div>
  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
   {[...(db?.users??[])].filter(u=>u.role==="rep").sort((x,y)=>Number(!!x.demo)-Number(!!y.demo)).slice(0,3).map(u=><AgentCard key={u.id} u={u}/>)}
  </div>
 </section>

 {/* MATCHING PREVIEW */}
 <section className="bg-white border-y border-gray-200"><div className={`${section} py-16`} aria-labelledby="matching-h">
  <p className="eyebrow">Matching</p>
  <h2 id="matching-h" className="text-3xl font-extrabold mt-1">{t.matching}</h2>
  <p className="text-gray-500 mt-2 max-w-3xl">{MATCH_CRITERIA}</p>
  {published.length>0&&<div className="mt-6 max-w-xl"><label htmlFor="match-mission">Mission de référence</label>
   <select id="match-mission" className="input mt-1" value={matchTarget?.id??""} onChange={e=>setMatchMission(e.target.value)}>
    {published.map(m=><option key={m.id} value={m.id}>{m.title} — {m.city} · {m.sector}{m.demo?" (démo)":""}</option>)}</select></div>}
  {matched.length>0
   ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">{matched.map(({u,score,reasons})=><AgentCard key={u.id} u={u} score={score} reasons={reasons}/>)}</div>
   : <div className="card p-10 text-center mt-6"><p className="font-semibold">Publiez une mission pour voir les agents compatibles.</p>
      <Link href="/inscription?role=company" className="btn btn-p mt-4">Publier une mission</Link></div>}
  <Link href="/agents" className="text-[#2563EB] font-semibold mt-6 inline-block">Explorer tous les agents <ArrowRight size={16} className="inline"/></Link>
 </div></section>

 {/* TRANSPARENCE — pas d'avis inventés : des preuves à la place */}
 <section className={`${section} pb-16`} aria-labelledby="transparence-h">
  <h2 id="transparence-h" className="text-3xl font-extrabold">Pas d'avis inventés. Des règles vérifiables.</h2>
  <p className="text-gray-500 mt-2 max-w-3xl">Sellink démarre : nous ne publions aucun témoignage fictif. À la place, voici ce que vous pouvez vérifier avant de vous inscrire.</p>
  <div className="grid sm:grid-cols-3 gap-4 mt-6">
   {[["Le prix, noir sur blanc","0 MAD à l'inscription, 10 % après vente confirmée : 7 % commercial, 3 % Sellink.","/tarifs","Voir les tarifs"],
     ["Le paiement, étape par étape","Déclaration avec preuve, confirmation sous 7 jours, virement sous 15 jours, annulation sous 14 jours.","/paiement","Voir le paiement"],
     ["Les règles, en public","Conditions, confidentialité, mentions légales et annulation sont lisibles sans compte.","/conditions","Lire les conditions"]].map(([title,d,href,label])=>
    <article key={title} className="card p-6"><h3 className="font-bold">{title}</h3>
     <p className="text-sm text-gray-600 mt-2">{d}</p>
     <Link href={href} className="text-[#2563EB] font-semibold text-sm mt-3 inline-block">{label} →</Link></article>)}
  </div>
 </section>

 {/* TRUST + BENEFITS (pas de stats ni témoignages inventés) */}
 <section className="hero-bg text-white"><div className={`${section} py-16`}>
  <h2 className="text-3xl font-extrabold">{t.trust}</h2>
  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
   {[[Wallet,"Inscription et publication gratuites","Aucun frais avant la première vente confirmée. La commission est le seul coût, annoncé dès le départ."],
     [FileText,"Conditions écrites","Chaque mission affiche produit, zone, client cible et commission avant toute candidature."],
     [BadgeCheck,"Vente confirmée, avec preuve","Déclaration avec facture ou preuve de paiement, confirmation de l'entreprise sous 7 jours."],
     [Scale,"Désaccords traités","Preuves des deux parties, médiation Sellink sous 10 jours ouvrés, décision enregistrée."],
     [ShieldCheck,"Vie privée","Email, téléphone et identifiants d'entreprise ne sont jamais publics."],
     [Wallet,"Paiement clair","Virement sous 15 jours après confirmation. Sellink ne détient pas les fonds : pas de séquestre promis sans prestataire validé."],
     [Check,"Annulation encadrée","Annulation ou retour sous 14 jours : la commission est annulée ou déduite du paiement suivant."],
     [ShieldCheck,"Responsabilités claires","L'entreprise confirme et paie ; le commercial déclare avec preuve ; Sellink suit et médie."]].map(([Icon,title,d])=>{
      const I=Icon as LucideIcon; return <article key={title as string} className="rounded-2xl bg-white/5 border border-white/10 p-5">
       <I className="text-[#60A5FA]" size={24}/><h3 className="font-bold mt-3">{title as string}</h3>
       <p className="text-sm text-gray-300 mt-1">{d as string}</p></article>; })}
  </div>
 </div></section>

 {/* FAQ PREVIEW */}
 <section className={`${section} py-16`} aria-labelledby="faq-h">
  <div className="flex flex-wrap justify-between items-end gap-3"><h2 id="faq-h" className="text-3xl font-extrabold">{t.faq}</h2>
   <Link href="/faq" className="text-[#2563EB] font-semibold">Toutes les questions <ArrowRight size={16} className="inline"/></Link></div>
  <div className="mt-6 space-y-3 max-w-3xl">
   {FAQ6.map(([q,ans])=><details key={q} className="card p-5"><summary className="font-bold cursor-pointer">{q}</summary>
    <p className="text-gray-600 mt-2 text-sm">{ans}</p></details>)}
  </div>
  {loc!=="fr"&&<p className="text-xs text-gray-400 mt-4">Titres et appels à l'action traduits ; le contenu détaillé reste en français pour le moment.</p>}
 </section>

 {/* FINAL CTA */}
 <section className={`${section} pb-4`}>
  <div className="bg-[#2563EB] text-white rounded-3xl p-8 sm:p-12">
   <h2 className="text-3xl sm:text-4xl font-extrabold">{t.final}</h2>
   <p className="mt-3 text-blue-100">{t.finalSub}</p>
   <div className="grid sm:grid-cols-2 gap-4 mt-8">
    <div className="bg-white/10 border border-white/20 rounded-2xl p-6">
     <p className="font-bold text-lg">Entreprise</p><p className="text-blue-100 text-sm mt-1">Développez votre réseau commercial.</p>
     <Link href="/inscription?role=company" className="btn bg-white text-[#101828] mt-4">Créer un compte entreprise</Link></div>
    <div className="bg-white/10 border border-white/20 rounded-2xl p-6">
     <p className="font-bold text-lg">Commercial</p><p className="text-blue-100 text-sm mt-1">Découvrez de nouvelles opportunités.</p>
     <Link href="/inscription?role=rep" className="btn bg-white text-[#101828] mt-4">Créer un compte commercial</Link></div>
   </div>
  </div>
 </section>
 </div>;
}
