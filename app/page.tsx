"use client";
import Link from "next/link"; import { useState } from "react";
import { useDB, useLocale, MissionCard, UserCard } from "@/components/ui";
import { SECTORS, MOROCCAN_CITIES } from "@/lib/store";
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
  final:"Prêt à développer votre potentiel commercial ?",finalSub:"Rejoignez un écosystème qui rapproche les entreprises et les talents commerciaux indépendants."},
 en:{badge:"Commercial marketplace — Morocco",h1a:"Sell more.",h1b:"Hire zero.",
  sub:"Connect your company with independent sales representatives and grow sales with a performance-based model.",
  note:"Publish missions for free. Find the right profiles. Pay commission only after a confirmed sale.",
  ctaCo:"Find a sales rep",ctaRep:"Find a mission",ph:"Search a mission, sector or city…",search:"Search",
  calc:"A transparent, results-based model.",calcSub:"You pay commission only after a confirmed sale.",
  missions:"Discover commercial opportunities.",missionsSub:"Explore missions published by companies on Sellink.",
  sectors:"Explore business sectors.",how:"How Sellink works",faq:"Frequently asked questions",
  final:"Ready to grow your commercial potential?",finalSub:"Join an ecosystem connecting companies and independent sales talent."},
 ar:{badge:"سوق تجاري — المغرب",h1a:"بع أكثر.",h1b:"وظّف صفرًا.",
  sub:"اربط شركتك بالمندوبين التجاريين المستقلين وطوّر مبيعاتك بنموذج قائم على الأداء.",
  note:"انشر مهامك مجانًا. اعثر على الملفات المناسبة. ادفع العمولة فقط بعد بيع مؤكد.",
  ctaCo:"ابحث عن مندوب تجاري",ctaRep:"ابحث عن مهمة",ph:"ابحث عن مهمة أو قطاع أو مدينة…",search:"بحث",
  calc:"نموذج شفاف قائم على النتائج.",calcSub:"تدفع العمولة فقط بعد بيع مؤكد.",
  missions:"اكتشف الفرص التجارية.",missionsSub:"استكشف المهام التي تنشرها الشركات على Sellink.",
  sectors:"استكشف قطاعات النشاط.",how:"كيف تعمل Sellink",faq:"الأسئلة الشائعة",
  final:"جاهز لتطوير إمكاناتك التجارية؟",finalSub:"انضم إلى منظومة تربط الشركات بالمواهب التجارية المستقلة."},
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
 const [amount,setAmount]=useState(10000);
 const a=Math.max(0,Math.round(amount)||0);
 const published=(db?.missions??[]).filter(m=>(m.status??"publiée")==="publiée");
 const featured=[...published].sort((x,y)=>Number(!!x.demo)-Number(!!y.demo)||y.createdAt.localeCompare(x.createdAt)).slice(0,6);
 const realCount=(s:string)=>published.filter(m=>m.sector===s&&!m.demo).length;
 const profiles=[...(db?.users??[])].sort((x,y)=>Number(!!x.demo)-Number(!!y.demo)).slice(0,4);
 const section="max-w-7xl mx-auto px-4";
 return <div>
 {/* HERO + SEARCH */}
 <section className="bg-[#101828] text-white"><div className={`${section} py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center`}>
  <div>
   <p className="inline-block text-xs font-bold uppercase tracking-wider bg-white/10 rounded-full px-3 py-1">{t.badge}</p>
   <h1 className="text-4xl sm:text-6xl font-extrabold leading-[1.05] mt-5">{t.h1a}<br/><span className="text-[#60A5FA]">{t.h1b}</span></h1>
   <p className="mt-5 text-gray-300 text-lg">{t.sub}</p>
   <p className="mt-2 text-gray-400">{t.note}</p>
   <div className="flex flex-wrap gap-3 mt-7">
    <Link href="/commerciaux" className="btn btn-p">{t.ctaCo} <ArrowRight size={16}/></Link>
    <Link href="/missions" className="btn bg-white text-[#101828]">{t.ctaRep}</Link></div>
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
  {/* Illustration écosystème SVG originale */}
  <svg viewBox="0 0 520 400" role="img" aria-label="Entreprise, commercial, client et vente confirmée reliés par Sellink" className="w-full h-auto">
   <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2563EB"/><stop offset="1" stopColor="#10B981"/></linearGradient></defs>
   <g stroke="#334155" strokeWidth="2" strokeDasharray="6 6"><path d="M130 110 L260 200"/><path d="M390 110 L260 200"/><path d="M130 300 L260 200"/><path d="M390 300 L260 200"/></g>
   <circle cx="260" cy="200" r="52" fill="url(#g)"/><text x="260" y="196" textAnchor="middle" fill="#fff" fontWeight="800" fontSize="20">Sellink</text><text x="260" y="218" textAnchor="middle" fill="#DBEAFE" fontSize="12">10 % confirmé</text>
   {[[130,110,"Entreprise","#1E293B"],[390,110,"Commercial","#1E293B"],[130,300,"Produit / service","#1E293B"],[390,300,"Vente confirmée ✓","#065F46"]].map(([x,y,label,fill])=>
    <g key={label as string}><rect x={(x as number)-78} y={(y as number)-30} width="156" height="60" rx="14" fill={fill as string} stroke="#475569"/>
    <text x={x as number} y={(y as number)+5} textAnchor="middle" fill="#F8FAFC" fontWeight="700" fontSize="15">{label}</text></g>)}
  </svg>
 </div></section>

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

 {/* PROFILES */}
 <section className={`${section} pb-16`} aria-labelledby="profiles-h">
  <h2 id="profiles-h" className="text-3xl font-extrabold">Commerciaux et entreprises sur Sellink</h2>
  <p className="text-gray-500 mt-2">Les profils marqués « démo » sont des exemples, pas de vrais utilisateurs. Le badge « vérifié » n'apparaît qu'après une vérification réelle.</p>
  {profiles.length>0
   ? <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">{profiles.map(u=><UserCard key={u.id} u={u}/>)}</div>
   : <div className="card p-10 text-center mt-6"><p className="font-semibold">Les premiers profils arrivent bientôt.</p>
      <Link href="/inscription" className="btn btn-p mt-4">Créer le vôtre gratuitement</Link></div>}
 </section>

 {/* TRUST + BENEFITS (pas de stats ni témoignages inventés) */}
 <section className="bg-[#101828] text-white"><div className={`${section} py-16`}>
  <h2 className="text-3xl font-extrabold">Confiance et transparence</h2>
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
