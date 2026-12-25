"use client";
import Link from "next/link";
import { useState } from "react";
import { useDB, useLocale, MissionCard, UserCard, AgentCard, SectionHead, Avatar, fmtMAD } from "@/components/ui";
import { SECTORS, MOROCCAN_CITIES } from "@/lib/store";
import { matchScore, MATCH_CRITERIA } from "@/lib/match";
import type { LucideIcon } from "lucide-react";
import { AuroraField, WordReveal, Reveal, Marquee, PulseTicker, CountUp } from "@/components/cinematic";
import { Search, Building2, UserRound, BadgeCheck, ShieldCheck, FileText, Scale, Wallet, ArrowRight, Check, TrendingUp, Users, Briefcase, MapPin,
  Home as HomeIcon, Car, Cpu, Phone, ShoppingCart, Landmark, Umbrella, Shirt, Sparkles, GraduationCap, Sprout, Plane, Zap, HeartPulse, ChevronRight, Calculator } from "lucide-react";

const T = {
  fr: { badge: "Marketplace commerciale — Maroc", h1a: "Vendez plus.", h1b: "Recrutez zéro.",
    sub: "Connectez votre entreprise aux commerciaux indépendants et développez vos ventes grâce à un modèle basé sur la performance.",
    note: "Publiez vos missions gratuitement. Trouvez les bons profils. Payez une commission uniquement après une vente confirmée.",
    ctaCo: "Trouver un commercial", ctaRep: "Trouver une mission", ph: "Rechercher une mission…", search: "Rechercher",
    calc: "Un modèle transparent, basé sur les résultats.", calcSub: "Vous ne payez une commission qu'après une vente confirmée.",
    missions: "Découvrez les opportunités commerciales.", missionsSub: "Explorez les missions proposées par les entreprises sur Sellink.",
    sectors: "Explorez les secteurs d'activité.", how: "Comment Sellink fonctionne", faq: "Questions fréquentes",
    final: "Prêt à développer votre potentiel commercial ?", finalSub: "Rejoignez un écosystème qui rapproche les entreprises et les talents commerciaux indépendants.", companies: "Entreprises à découvrir", agents: "Agents commerciaux à découvrir", matching: "Trouver le bon agent", trust: "Confiance et transparence", benefits: ["Inscription gratuite", "Agents indépendants", "Missions commerciales", "Commission après vente confirmée"] },
  en: { badge: "Commercial marketplace — Morocco", h1a: "Sell more.", h1b: "Hire zero.",
    sub: "Connect your company with independent sales representatives and grow sales with a performance-based model.",
    note: "Publish missions for free. Find the right profiles. Pay commission only after a confirmed sale.",
    ctaCo: "Find a sales rep", ctaRep: "Find a mission", ph: "Search a mission…", search: "Search",
    calc: "A transparent, results-based model.", calcSub: "You pay commission only after a confirmed sale.",
    missions: "Discover commercial opportunities.", missionsSub: "Explore missions published by companies on Sellink.",
    sectors: "Explore business sectors.", how: "How Sellink works", faq: "Frequently asked questions",
    final: "Ready to grow your commercial potential?", finalSub: "Join an ecosystem connecting companies and independent sales talent.", companies: "Companies to discover", agents: "Sales agents to discover", matching: "Find the right agent", trust: "Trust and transparency", benefits: ["Free registration", "Independent agents", "Commercial missions", "Commission after confirmed sale"] },
  ar: { badge: "سوق تجاري — المغرب", h1a: "بع أكثر.", h1b: "وظّف صفرًا.",
    sub: "اربط شركتك بالمندوبين التجاريين المستقلين وطوّر مبيعاتك بنموذج قائم على الأداء.",
    note: "انشر مهامك مجانًا. اعثر على الملفات المناسبة. ادفع العمولة فقط بعد بيع مؤكد.",
    ctaCo: "ابحث عن مندوب تجاري", ctaRep: "ابحث عن مهمة", ph: "ابحث عن مهمة أو قطاع أو مدينة…", search: "بحث",
    calc: "نموذج شفاف قائم على النتائج.", calcSub: "تدفع العمولة فقط بعد بيع مؤكد.",
    missions: "اكتشف الفرص التجارية.", missionsSub: "استكشف المهام التي تنشرها الشركات على Sellink.",
    sectors: "استكشف قطاعات النشاط.", how: "كيف تعمل Sellink", faq: "الأسئلة الشائعة",
    final: "جاهز لتطوير إمكاناتك التجارية؟", finalSub: "انضم إلى منظومة تربط الشركات بالمواهب التجارية المستقلة.", companies: "شركات للاكتشاف", agents: "وكلاء تجاريون للاكتشاف", matching: "اعثر على الوكيل المناسب", trust: "الثقة والشفافية", benefits: ["تسجيل مجاني", "وكلاء مستقلون", "مهام تجارية", "عمولة بعد بيع مؤكد"] },
} as const;

const SECTOR_ICONS: Record<string, LucideIcon> = { Immobilier: HomeIcon, Automobile: Car, Technologie: Cpu, Télécommunications: Phone, "E-commerce": ShoppingCart, Finance: Landmark, Assurance: Umbrella, Mode: Shirt, Cosmétiques: Sparkles, Éducation: GraduationCap, Agriculture: Sprout, Tourisme: Plane, "Services aux entreprises": Briefcase, Énergie: Zap, Santé: HeartPulse };
const STEPS = [
  ["01", "L'entreprise publie une mission", "Produit ou service, ville, client cible et conditions de commission. Publication gratuite."],
  ["02", "Les commerciaux postulent", "Ils filtrent par ville et secteur, lisent les conditions, puis postulent. L'entreprise choisit."],
  ["03", "La vente est réalisée", "Le commercial vend, puis déclare la vente avec une preuve : facture, bon de commande ou paiement."],
  ["04", "Vente confirmée, commission calculée", "L'entreprise confirme sous 7 jours. 7 % pour le commercial, 3 % pour Sellink, virement sous 15 jours."],
];
const FAQ6: [string, string][] = [
  ["L'inscription est-elle gratuite ?", "Oui, pour les entreprises comme pour les commerciaux. La publication de missions est gratuite aussi."],
  ["Comment fonctionne la commission de 10 % ?", "Uniquement sur une vente confirmée, payée par l'entreprise : 7 % au commercial, 3 % à Sellink. Le prix client ne change pas."],
  ["Comment publier une mission ?", "Créez un compte entreprise, puis tableau de bord → Publier une mission : titre, secteur, ville, mode et conditions."],
  ["Comment postuler à une mission ?", "Créez un profil commercial, ouvrez une mission publiée et envoyez votre message. Une candidature par mission."],
  ["Comment une vente est-elle confirmée ?", "Le commercial déclare la vente avec preuve ; l'entreprise confirme ou refuse avec motif, sous 7 jours. Sans réponse, revue de litige, pas de confirmation automatique."],
  ["Comment sont traités les paiements ?", "Le client peut payer en espèces à la livraison (COD), directement à l'entreprise. Ensuite, l'entreprise verse la commission de 10 % par virement sous 15 jours après confirmation. Sellink ne collecte pas l'argent du COD et ne propose pas de séquestre."],
];

export default function Home() {
  const { db, error, retry } = useDB();
  const { loc } = useLocale();
  const t = T[loc];
  const [amount, setAmount] = useState(10000);
  const [matchMission, setMatchMission] = useState("");
  const [tab, setTab] = useState<"missions" | "agents">("missions");
  const a = Math.max(0, Math.round(amount) || 0);
  const published = (db?.missions ?? []).filter(m => (m.status ?? "publiée") === "publiée");
  const featured = [...published].sort((x, y) => Number(!!x.demo) - Number(!!y.demo) || y.createdAt.localeCompare(x.createdAt)).slice(0, 6);
  const realCount = (s: string) => published.filter(m => m.sector === s && !m.demo).length;
  const companies = [...(db?.users ?? [])].filter(u => u.role === "company").sort((x, y) => Number(!!x.demo) - Number(!!y.demo)).slice(0, 4);
  const agents = [...(db?.users ?? [])].filter(u => u.role === "rep").sort((x, y) => Number(!!x.demo) - Number(!!y.demo)).slice(0, 3);
  const matchTarget = published.find(m => m.id === matchMission) ?? featured[0];
  const matched = matchTarget ? [...(db?.users ?? [])].filter(u => u.role === "rep").map(u => ({ u, ...matchScore(u, matchTarget) })).sort((x, y) => y.score - x.score || Number(!!x.u.demo) - Number(!!y.u.demo)).slice(0, 3) : [];
  const stats = [
    { icon: Briefcase, value: db ? String(published.length) : "—", label: "missions publiées" },
    { icon: Users, value: db ? String((db.users ?? []).filter(u => u.role === "rep").length) : "—", label: "agents inscrits" },
    { icon: Building2, value: db ? String((db.users ?? []).filter(u => u.role === "company").length) : "—", label: "entreprises" },
    { icon: MapPin, value: String(MOROCCAN_CITIES.length), label: "villes couvertes" },
  ];

  return (
    <div>
      {/* ============ HERO ============ */}
      <section className="hero-bg text-white relative overflow-hidden">
        <div className="absolute inset-0 hero-grid" aria-hidden="true" />
        <AuroraField />
        <div className="container-x relative py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-[1.05fr_.95fr] gap-12 items-center">
          <div className="anim-fade-up">
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest bg-white/10 border border-white/15 rounded-full px-3.5 py-1.5"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />{t.badge}</p>
            <h1 className="text-[2.6rem] sm:text-6xl lg:text-[4.2rem] font-extrabold leading-[1.02] mt-6"><WordReveal text={t.h1a} /><br /><WordReveal text={t.h1b} delay={0.25} className="bg-gradient-to-r from-[#60A5FA] via-[#38BDF8] to-[#34D399] bg-clip-text text-transparent" /></h1>
            <div className="mt-4"><PulseTicker items={["Inscription gratuite — entreprises et commerciaux", "Commission 10 % seulement après vente confirmée", "7 % commercial · 3 % Sellink · virement sous 15 jours", "Paiement à la livraison (COD) accepté côté client", "Missions par ville et secteur, partout au Maroc"]} /></div>
            <p className="mt-5 text-slate-300 text-lg leading-relaxed max-w-xl">{t.sub}</p>
            <p className="mt-2 text-slate-300 leading-relaxed max-w-xl">{t.note}</p>
            <div className="flex flex-wrap gap-3 mt-7">
              <Link href="/inscription?role=company" className="btn btn-p !px-6 !py-3.5">Publier une mission — gratuit <ArrowRight size={17} /></Link>
              <Link href="/inscription?role=rep" className="btn btn-white !px-6 !py-3.5">Créer mon profil commercial</Link>
            </div>
            <p className="mt-4 text-sm text-slate-300">Ou explorez d'abord : <Link href="/agents" className="underline font-bold text-slate-200 hover:text-white">{t.ctaCo}</Link> · <Link href="/missions" className="underline font-bold text-slate-200 hover:text-white">{t.ctaRep}</Link> · <Link href="/paiement" className="underline font-bold text-slate-200 hover:text-white">Paiement</Link></p>

            {/* Recherche à onglets */}
            <div className="mt-8 bg-white rounded-3xl p-2.5 shadow-2xl shadow-black/30 text-slate-900">
              <div className="flex gap-1.5 p-1 bg-slate-100 rounded-2xl" role="tablist" aria-label="Rechercher">
                {(["missions", "agents"] as const).map(x => (
                  <button key={x} role="tab" aria-selected={tab === x} onClick={() => setTab(x)} className={`flex-1 min-w-0 py-2.5 px-1 rounded-xl text-[0.82rem] sm:text-sm font-extrabold transition ${tab === x ? "bg-white shadow text-[#2563EB]" : "text-slate-500 hover:text-slate-800"}`}>
                    {x === "missions" ? "Missions" : <><span className="sm:hidden">Agents</span><span className="hidden sm:inline">Agents commerciaux</span></>}
                  </button>
                ))}
              </div>
              <form action={tab === "missions" ? "/missions" : "/agents"} method="get" className="mt-2.5 grid gap-2" role="search">
                <label className="flex items-center gap-2.5 px-3">
                  <Search className="text-slate-500 shrink-0" size={20} />
                  <input name="q" placeholder={tab === "missions" ? t.ph : "Nom, compétence, ville…"} aria-label={tab === "missions" ? t.ph : "Rechercher un agent"} className="w-full min-w-0 outline-none py-2.5 text-[0.95rem]" />
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] gap-2">
                  <select name="sector" aria-label="Secteur" className="input !py-2.5 text-sm min-w-0"><option value="">Secteur</option>{SECTORS.map(s => <option key={s}>{s}</option>)}</select>
                  <select name="city" aria-label="Ville" className="input !py-2.5 text-sm min-w-0"><option value="">Ville</option>{MOROCCAN_CITIES.map(c => <option key={c}>{c}</option>)}</select>
                  {tab === "missions" && <select name="type" aria-label="Mode de travail" className="input !py-2.5 text-sm min-w-0 col-span-2 sm:col-span-1"><option value="">Type</option><option>Terrain</option><option>À distance</option><option>Hybride</option></select>}
                  <button className="btn btn-p justify-center col-span-2 sm:col-span-1">{t.search}</button>
                </div>
              </form>
            </div>

            {/* Stats réelles */}
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mt-8 max-w-xl">
              {stats.map(({ icon: Icon, value, label }) => (
                <div key={label} className="bg-white/5 border border-white/10 rounded-2xl px-3 py-3 backdrop-blur hover:bg-white/10 transition">
                  <span className="glass-icon glass-icon-dark w-8 h-8 !rounded-xl"><Icon size={16} /></span>
                  <dd className="text-xl font-extrabold mt-1.5 leading-none"><CountUp value={value} /></dd>
                  <dt className="text-[11px] text-slate-500 mt-1 leading-tight">{label}</dt>
                </div>
              ))}
            </dl>
          </div>

          {/* Aperçu marketplace */}
          <div className="relative anim-fade-up" style={{ animationDelay: ".15s" }} aria-label="Aperçu de la marketplace Sellink">
            <div className="absolute -inset-6 bg-gradient-to-tr from-blue-600/25 to-emerald-500/20 blur-3xl rounded-full" aria-hidden="true" />
            <div className="relative gradient-border bg-white text-slate-900 rounded-[1.75rem] p-5 sm:p-6 shadow-2xl">
              <div className="flex items-center justify-between gap-3">
                <p className="font-extrabold text-lg">Marketplace Sellink</p>
                <span className="badge badge-green">Inscription gratuite</span>
              </div>
              <div className="space-y-3 mt-4">
                {featured.slice(0, 2).map(m => (
                  <Link key={m.id} href={`/missions/${m.id}`} className="block border border-slate-200 rounded-2xl p-4 hover:border-[#2563EB] hover:shadow-md transition group">
                    <div className="flex gap-2 items-center text-xs text-slate-500 flex-wrap"><span className="badge badge-blue">{m.sector}</span><span className="font-semibold">{m.city}</span>{m.demo && <span className="badge badge-amber">démo</span>}</div>
                    <p className="font-bold mt-2 text-[0.95rem] group-hover:text-[#2563EB] transition">{m.title}</p>
                    <p className="text-xs font-bold text-emerald-700 mt-1.5">Commission 10 % après vente confirmée · 7 % agent</p>
                  </Link>
                ))}
                {!db && [0, 1].map(i => <div key={i} className="border border-slate-200 rounded-2xl p-4 space-y-2"><div className="skeleton-shimmer h-4 w-24 rounded" /><div className="skeleton-shimmer h-4 w-full rounded" /><div className="skeleton-shimmer h-3 w-2/3 rounded" /></div>)}
                {db && featured.length === 0 && <p className="text-sm text-slate-500 border border-dashed border-slate-300 rounded-2xl p-4">Les premières missions arrivent bientôt. Publiez la vôtre gratuitement.</p>}
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                <div className="bg-slate-50 rounded-2xl p-3.5"><p className="font-extrabold text-xl text-[#2563EB]">7 %</p><p className="text-xs text-slate-500 font-semibold mt-0.5">Agent</p></div>
                <div className="bg-slate-50 rounded-2xl p-3.5"><p className="font-extrabold text-xl">3 %</p><p className="text-xs text-slate-500 font-semibold mt-0.5">Sellink</p></div>
                <div className="bg-slate-50 rounded-2xl p-3.5"><p className="font-extrabold text-xl">10 000</p><p className="text-xs text-slate-500 font-semibold mt-0.5">MAD exemple</p></div>
              </div>
              <div className="flex items-center gap-2 mt-4 bg-blue-50 rounded-2xl p-3 text-xs font-bold text-[#1D4ED8]"><TrendingUp size={15} /> Vous payez seulement après une vente confirmée, avec preuve.</div>
            </div>
            <div className="hidden lg:flex float-chip items-center gap-2.5 absolute -top-8 start-6 bg-[#0A1128]/85 border border-white/25 backdrop-blur-xl text-white rounded-2xl px-4 py-3 shadow-2xl" aria-hidden="true"><span className="glass-icon glass-icon-dark w-9 h-9"><Wallet size={17} /></span><span className="text-sm font-extrabold">0 MAD<span className="block text-[11px] font-bold text-slate-300">à l'inscription</span></span></div>
            <div className="hidden lg:flex float-chip-slow items-center gap-2.5 absolute -bottom-8 end-6 bg-[#0A1128]/85 border border-white/25 backdrop-blur-xl text-white rounded-2xl px-4 py-3 shadow-2xl" aria-hidden="true"><span className="glass-icon glass-icon-green w-9 h-9"><BadgeCheck size={17} /></span><span className="text-sm font-extrabold">Vente confirmée<span className="block text-[11px] font-bold text-slate-300">avec preuve, sous 7 jours</span></span></div>
            {agents.slice(0, 1).map(u => (
              <Link key={u.id} href={`/agents/${u.id}`} className="hidden sm:flex items-center gap-3 bg-white text-slate-900 rounded-2xl shadow-2xl p-3.5 absolute -bottom-12 -start-4 max-w-xs hover:shadow-2xl hover:-translate-y-0.5 transition anim-float">
                <Avatar name={u.name} size={42} />
                <span className="text-sm min-w-0"><span className="font-bold block truncate">{u.name}</span><span className="text-xs text-slate-500">{u.city} · {u.sector}{u.demo ? " · démo" : ""}</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="bg-white border-b border-slate-200">
        <div className="container-x py-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
          {t.benefits.map(b => <p key={b} className="flex items-center gap-2 font-bold text-sm text-slate-700"><span className="w-6 h-6 rounded-full bg-emerald-100 grid place-items-center shrink-0"><Check className="text-emerald-600" size={14} /></span>{b}</p>)}
        </div>
      </section>

      {/* MARQUEE VILLES + SECTEURS */}
      <section className="bg-[#F8FAFC] border-b border-slate-200" aria-label="Villes et secteurs couverts">
        <Marquee label="Villes couvertes" items={MOROCCAN_CITIES.slice(0, 14)} />
        <Marquee label="Secteurs d'activité" items={SECTORS} />
      </section>

      {/* FICHE SERVICE */}
      <section className="container-x section-pad" aria-labelledby="service-h">
        <SectionHead eyebrow="Le service en vedette" title="Sellink — inscription gratuite, 0 MAD" sub="Recruter un commercial coûte avant la première vente. Publier une mission sur Sellink ne coûte rien : vous ne payez qu'après une vente confirmée, avec preuve." />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-8">
          <article className="card card-hover p-7 sm:p-8 relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#2563EB] to-[#0EA5E9]" aria-hidden="true" />
            <p className="text-xs font-extrabold tracking-widest text-slate-500">VARIANTE 1 — ENTREPRISE</p>
            <p className="text-4xl font-extrabold mt-2">0 MAD <span className="text-base font-bold text-slate-500">à l'inscription</span></p>
            <ul className="mt-5 space-y-2.5 text-slate-700 text-[0.95rem]">
              {["Mission publiée gratuitement, conditions écrites", "Commerciaux par ville et secteur, candidatures à choisir", "Commission 10 % seulement après vente confirmée", "Virement sous 15 jours, annulation 14 jours encadrée"].map(x => <li key={x} className="flex gap-2.5"><Check className="text-emerald-600 shrink-0 mt-0.5" size={18} />{x}</li>)}
            </ul>
            <Link href="/inscription?role=company" className="btn btn-p mt-6">Commencer comme entreprise <ArrowRight size={16} /></Link>
          </article>
          <article className="card card-hover p-7 sm:p-8 relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-400" aria-hidden="true" />
            <p className="text-xs font-extrabold tracking-widest text-slate-500">VARIANTE 2 — COMMERCIAL</p>
            <p className="text-4xl font-extrabold mt-2">0 MAD <span className="text-base font-bold text-slate-500">à l'inscription</span></p>
            <ul className="mt-5 space-y-2.5 text-slate-700 text-[0.95rem]">
              {["Profil gratuit, missions terrain, à distance ou hybride", "Conditions et commission connues avant de postuler", "7 % sur chaque vente confirmée éligible", "Vente déclarée avec preuve, paiement suivi sur la plateforme"].map(x => <li key={x} className="flex gap-2.5"><Check className="text-emerald-600 shrink-0 mt-0.5" size={18} />{x}</li>)}
            </ul>
            <Link href="/inscription?role=rep" className="btn btn-p mt-6">Commencer comme commercial <ArrowRight size={16} /></Link>
          </article>
        </div>
        <p className="text-sm text-slate-500 mt-5">Réassurance : paiement à la livraison (COD) accepté côté client, pas de carte demandée pour commencer, pas de séquestre promis, Sellink ne détient pas les fonds. <Link href="/paiement" className="text-[#2563EB] font-bold">Voir comment le paiement fonctionne</Link> · <Link href="/tarifs" className="text-[#2563EB] font-bold">Tarifs</Link></p>
        <div className="flex flex-wrap gap-2 mt-4 text-xs font-bold text-slate-600">
          {["Maroc · MAD", "Casablanca GMT+1", "Français + arabe (RTL)", "Pensé mobile d'abord"].map(x => <span key={x} className="bg-white border border-slate-200 rounded-full px-3.5 py-1.5">{x}</span>)}
        </div>
      </section>

      {/* CALCULATOR */}
      <section className="bg-white border-y border-slate-200" aria-labelledby="calc-h">
        <div className="container-x section-pad">
          <SectionHead eyebrow="Simulateur" title={t.calc} sub={t.calcSub} />
          <div className="card p-6 sm:p-8 mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <label htmlFor="amount" className="flex items-center gap-2"><Calculator size={16} className="text-[#2563EB]" />Montant d'une vente confirmée (MAD)</label>
              <input id="amount" type="number" min="0" max="10000000" step="100" value={amount} onChange={e => setAmount(Number(e.target.value))} className="input mt-2.5 text-xl font-extrabold !py-3.5" />
              <input type="range" min="0" max="100000" step="500" value={Math.min(a, 100000)} aria-label="Montant (curseur)" onChange={e => setAmount(Number(e.target.value))} className="w-full mt-5 accent-[#2563EB]" />
              <div className="flex justify-between text-xs font-bold text-slate-500 mt-1"><span>0</span><span>100 000 MAD</span></div>
              <p className="text-sm text-slate-500 mt-4 leading-relaxed">Exemple illustratif, pas un revenu garanti. L'entreprise paie la commission ; le prix payé par le client ne change pas, sauf mention contraire dans la mission. <Link href="/faq" className="text-[#2563EB] font-bold">Politique de commission</Link></p>
            </div>
            <div>
              <dl className="space-y-3 text-base" aria-live="polite">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3.5"><dt className="font-semibold text-slate-600">Vente confirmée</dt><dd className="font-extrabold text-lg">{fmtMAD(a)}</dd></div>
                <div className="flex justify-between items-center"><dt className="font-semibold text-slate-600">Commercial (7 %)</dt><dd className="font-extrabold text-lg text-emerald-600">{fmtMAD(Math.round(a * 0.07))}</dd></div>
                <div className="flex justify-between items-center"><dt className="font-semibold text-slate-600">Sellink (3 %)</dt><dd className="font-extrabold text-lg">{fmtMAD(Math.round(a * 0.03))}</dd></div>
                <div className="flex justify-between items-center border-t border-slate-100 pt-3.5"><dt className="font-bold">Commission totale (10 %)</dt><dd className="font-extrabold text-lg text-[#2563EB]">{fmtMAD(Math.round(a * 0.10))}</dd></div>
              </dl>
              <div className="flex h-4 rounded-full overflow-hidden mt-5" aria-hidden="true">
                <div className="bg-emerald-500" style={{ width: "70%" }} />
                <div className="bg-[#2563EB]" style={{ width: "30%" }} />
              </div>
              <div className="flex justify-between text-xs font-bold mt-2"><span className="text-emerald-600">● Commercial 7 %</span><span className="text-[#2563EB]">● Sellink 3 %</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED MISSIONS */}
      <section className="container-x section-pad" aria-labelledby="missions-h">
        <SectionHead eyebrow="Missions" title={t.missions} sub={t.missionsSub}
          action={<Link href="/missions" className="btn btn-o">Toutes les missions <ArrowRight size={16} /></Link>} />
        {!db && !error && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8" aria-busy="true" aria-label="Chargement des missions">{[1, 2, 3].map(i => <div key={i} className="card p-5 space-y-3"><div className="h-4 w-1/3 rounded skeleton-shimmer" /><div className="h-5 w-4/5 rounded skeleton-shimmer" /><div className="h-4 w-full rounded skeleton-shimmer" /></div>)}</div>}
        {error && <div className="card p-10 text-center mt-8" role="alert"><p className="font-bold">Impossible de charger les missions pour le moment.</p><button onClick={retry} className="btn btn-p mt-4">Réessayer</button></div>}
        {db && featured.length > 0 && <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">{featured.map(m => <MissionCard key={m.id} m={m} />)}</div>
          {featured.some(m => m.demo) && <p className="text-sm text-slate-500 mt-4">Les missions marquées « démo » sont des exemples. Les vraies missions apparaissent dès qu'une entreprise publie.</p>}
        </>}
        {db && featured.length === 0 && <div className="card p-10 text-center mt-8"><h3 className="text-xl font-extrabold">Les prochaines opportunités arrivent bientôt.</h3><p className="text-slate-500 mt-2">Créez votre profil commercial pour être prêt à découvrir les nouvelles missions.</p><div className="flex flex-wrap justify-center gap-3 mt-5"><Link href="/inscription?role=rep" className="btn btn-p">Créer mon profil commercial</Link><a href="#secteurs" className="btn btn-o">Explorer les secteurs</a></div></div>}
      </section>

      {/* SECTORS */}
      <section id="secteurs" className="bg-white border-y border-slate-200">
        <div className="container-x section-pad">
          <SectionHead eyebrow="Secteurs" title={t.sectors} />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-8">
            {SECTORS.map(s => {
              const Icon = SECTOR_ICONS[s] ?? Briefcase; const n = realCount(s);
              return (
                <Link key={s} href={`/missions?sector=${encodeURIComponent(s)}`} className="card card-hover spotlight p-4 sm:p-5 group min-w-0">
                  <span className="glass-icon w-11 h-11"><Icon size={21} /></span>
                  <p className="font-bold text-[0.85rem] sm:text-sm mt-3 leading-snug break-safe hyphens-auto">{s}</p>
                  {n > 0 ? <p className="text-xs text-slate-500 mt-1 font-semibold">{n} mission{n > 1 ? "s" : ""}</p> : <p className="text-xs text-slate-500 mt-1">Explorer</p>}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW */}
      <section className="container-x section-pad" aria-labelledby="how-h">
        <SectionHead eyebrow="Processus" title={t.how} action={<Link href="/comment-ca-marche" className="btn btn-o">Le détail complet <ArrowRight size={16} /></Link>} />
        <Reveal><ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          {STEPS.map(([n, title, d], i) => (
            <li key={n} className="card card-hover p-6 relative">
              <p className="text-4xl font-extrabold bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] bg-clip-text text-transparent">{n}</p>
              <h3 className="font-bold mt-3 leading-snug">{title}</h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{d}</p>
              {i < 3 && <ChevronRight size={18} className="hidden lg:block absolute top-1/2 -end-3 text-slate-300 z-10" aria-hidden="true" />}
            </li>
          ))}
        </ol></Reveal>
      </section>

      {/* COMPANIES / REPS */}
      <section className="container-x pb-4 grid grid-cols-1 lg:grid-cols-2 gap-5">
        <article className="card card-hover p-7 sm:p-9 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#2563EB] to-[#0EA5E9]" aria-hidden="true" />
          <span className="w-13 h-13 w-12 h-12 rounded-2xl bg-blue-50 grid place-items-center text-[#2563EB]"><Building2 size={26} /></span>
          <h2 className="font-extrabold text-2xl mt-4 leading-tight">Développez vos ventes sans recruter une équipe permanente.</h2>
          <ul className="mt-5 space-y-2.5 text-slate-700">
            {["Accès à des commerciaux indépendants, par ville et secteur", "Publiez vos opportunités gratuitement", "Choisissez les candidatures qui vous conviennent", "Ouvrez de nouvelles villes sans ouvrir de poste", "Conditions de commission écrites avant de commencer", "Vous payez après la vente confirmée, pas avant"].map(x => <li key={x} className="flex gap-2.5"><Check className="text-emerald-600 shrink-0 mt-0.5" size={18} />{x}</li>)}
          </ul>
          <div className="flex flex-wrap gap-3 mt-7"><Link href="/inscription?role=company" className="btn btn-p">Publier une mission</Link><Link href="/entreprises" className="btn btn-o">Découvrir l'espace entreprise</Link></div>
        </article>
        <article className="card card-hover p-7 sm:p-9 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-400" aria-hidden="true" />
          <span className="w-12 h-12 rounded-2xl bg-emerald-50 grid place-items-center text-emerald-600"><UserRound size={26} /></span>
          <h2 className="font-extrabold text-2xl mt-4 leading-tight">Votre talent commercial mérite plus d'opportunités.</h2>
          <ul className="mt-5 space-y-2.5 text-slate-700">
            {["Découvrez les missions disponibles, terrain, à distance ou hybride", "Postulez auprès de plusieurs entreprises", "Travaillez dans plusieurs secteurs", "Construisez un profil professionnel complet", "Développez vos relations commerciales", "7 % sur chaque vente confirmée éligible"].map(x => <li key={x} className="flex gap-2.5"><Check className="text-emerald-600 shrink-0 mt-0.5" size={18} />{x}</li>)}
          </ul>
          <div className="flex flex-wrap gap-3 mt-7"><Link href="/missions" className="btn btn-p">Trouver une mission</Link><Link href="/inscription?role=rep" className="btn btn-o">Créer mon profil</Link></div>
        </article>
      </section>

      {/* FEATURED COMPANIES */}
      <section className="container-x section-pad" aria-labelledby="companies-h">
        <SectionHead eyebrow="Entreprises" title={t.companies} sub="Entreprises réelles d'abord ; les exemples sont marqués « démo ». Le badge « vérifié » n'apparaît qu'après une vérification réelle."
          action={<Link href="/entreprises" className="btn btn-o">Toutes les entreprises <ArrowRight size={16} /></Link>} />
        {companies.length > 0
          ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">{companies.map(u => <UserCard key={u.id} u={u} />)}</div>
          : <div className="card p-10 text-center mt-8"><p className="font-bold">Les premières entreprises arrivent bientôt.</p><Link href="/inscription?role=company" className="btn btn-p mt-4">Créer un compte entreprise</Link></div>}
      </section>

      {/* FEATURED AGENTS */}
      <section className="bg-white border-y border-slate-200" aria-labelledby="agents-h">
        <div className="container-x section-pad">
          <SectionHead eyebrow="Agents" title={t.agents} sub="Profils réels d'abord ; les exemples sont marqués « démo »."
            action={<Link href="/agents" className="btn btn-o">Tous les agents <ArrowRight size={16} /></Link>} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
            {agents.map(u => <AgentCard key={u.id} u={u} />)}
          </div>
        </div>
      </section>

      {/* MATCHING PREVIEW */}
      <section className="container-x section-pad" aria-labelledby="matching-h">
        <SectionHead eyebrow="Matching" title={t.matching} sub={MATCH_CRITERIA} />
        {published.length > 0 && <div className="mt-6 max-w-xl"><label htmlFor="match-mission">Mission de référence</label><select id="match-mission" className="input mt-1.5" value={matchTarget?.id ?? ""} onChange={e => setMatchMission(e.target.value)}>{published.map(m => <option key={m.id} value={m.id}>{m.title} — {m.city} · {m.sector}{m.demo ? " (démo)" : ""}</option>)}</select></div>}
        {matched.length > 0
          ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">{matched.map(({ u, score, reasons }) => <AgentCard key={u.id} u={u} score={score} reasons={reasons} />)}</div>
          : <div className="card p-10 text-center mt-8"><p className="font-bold">Publiez une mission pour voir les agents compatibles.</p><Link href="/inscription?role=company" className="btn btn-p mt-4">Publier une mission</Link></div>}
        <Link href="/agents" className="text-[#2563EB] font-bold mt-7 inline-flex items-center gap-1.5">Explorer tous les agents <ArrowRight size={16} /></Link>
      </section>

      {/* TRANSPARENCE */}
      <section className="container-x pb-4" aria-labelledby="transparence-h">
        <SectionHead eyebrow="Transparence" title="Pas d'avis inventés. Des règles vérifiables." sub="Sellink démarre : nous ne publions aucun témoignage fictif. À la place, voici ce que vous pouvez vérifier avant de vous inscrire." />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
          {[["Le prix, noir sur blanc", "0 MAD à l'inscription, 10 % après vente confirmée : 7 % commercial, 3 % Sellink.", "/tarifs", "Voir les tarifs"],
            ["Le paiement, étape par étape", "Déclaration avec preuve, confirmation sous 7 jours, virement sous 15 jours, annulation sous 14 jours.", "/paiement", "Voir le paiement"],
            ["Les règles, en public", "Conditions, confidentialité, mentions légales et annulation sont lisibles sans compte.", "/conditions", "Lire les conditions"]].map(([title, d, href, label]) => (
            <article key={title} className="card card-hover p-6"><h3 className="font-bold">{title}</h3><p className="text-sm text-slate-600 mt-2 leading-relaxed">{d}</p><Link href={href} className="text-[#2563EB] font-bold text-sm mt-3 inline-flex items-center gap-1">{label} <ArrowRight size={14} /></Link></article>
          ))}
        </div>
      </section>

      {/* TRUST */}
      <section className="hero-bg text-white mt-14 relative overflow-hidden">
        <AuroraField />
        <div className="container-x section-pad relative">
          <p className="eyebrow-light">{t.trust}</p>
          <h2 className="text-3xl font-extrabold mt-2">Des règles claires, du premier clic au paiement.</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-9">
            {([[Wallet, "Inscription et publication gratuites", "Aucun frais avant la première vente confirmée. La commission est le seul coût, annoncé dès le départ."],
              [FileText, "Conditions écrites", "Chaque mission affiche produit, zone, client cible et commission avant toute candidature."],
              [BadgeCheck, "Vente confirmée, avec preuve", "Déclaration avec facture ou preuve de paiement, confirmation de l'entreprise sous 7 jours."],
              [Scale, "Désaccords traités", "Preuves des deux parties, médiation Sellink sous 10 jours ouvrés, décision enregistrée."],
              [ShieldCheck, "Vie privée", "Email, téléphone et identifiants d'entreprise ne sont jamais publics."],
              [Wallet, "Paiement clair", "Virement sous 15 jours après confirmation. Sellink ne détient pas les fonds : pas de séquestre promis sans prestataire validé."],
              [Check, "Annulation encadrée", "Annulation ou retour sous 14 jours : la commission est annulée ou déduite du paiement suivant."],
              [ShieldCheck, "Responsabilités claires", "L'entreprise confirme et paie ; le commercial déclare avec preuve ; Sellink suit et médie."]] as [LucideIcon, string, string][]).map(([Icon, title, d]) => (
              <article key={title} className="rounded-3xl bg-white/5 border border-white/10 p-5 backdrop-blur hover:bg-white/10 hover:-translate-y-1 transition">
                <span className="glass-icon glass-icon-dark w-11 h-11"><Icon size={22} /></span>
                <h3 className="font-bold mt-3.5">{title}</h3>
                <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">{d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ PREVIEW */}
      <section className="container-x section-pad" aria-labelledby="faq-h">
        <SectionHead eyebrow="FAQ" title={t.faq} action={<Link href="/faq" className="btn btn-o">Toutes les questions <ArrowRight size={16} /></Link>} />
        <div className="mt-8 space-y-3 max-w-3xl">
          {FAQ6.map(([q, ans]) => <details key={q} className="card p-5 sm:p-6"><summary className="font-bold cursor-pointer flex justify-between items-center gap-3">{q}<span className="text-[#2563EB] text-xl leading-none shrink-0" aria-hidden="true">+</span></summary><p className="text-slate-600 mt-3 text-[0.95rem] leading-relaxed">{ans}</p></details>)}
        </div>
        {loc !== "fr" && <p className="text-xs text-slate-500 mt-4">Titres et appels à l'action traduits ; le contenu détaillé reste en français pour le moment.</p>}
      </section>

      {/* FINAL CTA */}
      <section className="container-x pb-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white p-8 sm:p-12">
          <div className="absolute inset-0 hero-grid opacity-60" aria-hidden="true" />
          <AuroraField />
          <div className="relative">
            <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">{t.final}</h2>
            <p className="mt-3 text-blue-100 max-w-xl">{t.finalSub}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-9">
              <div className="bg-white/12 bg-white/10 border border-white/25 rounded-3xl p-6 backdrop-blur">
                <p className="font-extrabold text-lg flex items-center gap-2"><Building2 size={20} />Entreprise</p>
                <p className="text-blue-100 text-sm mt-1.5">Développez votre réseau commercial.</p>
                <Link href="/inscription?role=company" className="btn btn-white mt-5">Créer un compte entreprise</Link>
              </div>
              <div className="bg-white/10 border border-white/25 rounded-3xl p-6 backdrop-blur">
                <p className="font-extrabold text-lg flex items-center gap-2"><UserRound size={20} />Commercial</p>
                <p className="text-blue-100 text-sm mt-1.5">Découvrez de nouvelles opportunités.</p>
                <Link href="/inscription?role=rep" className="btn btn-white mt-5">Créer un compte commercial</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
