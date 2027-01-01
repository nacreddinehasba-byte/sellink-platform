"use client";
import Link from "next/link";
import { useState } from "react";
import { useDB, useLocale, MissionCard, SectionHead, fmtMAD } from "@/components/ui";
import { MOROCCAN_CITIES } from "@/lib/store";
import { commission } from "@/lib/commission";
import type { LucideIcon } from "lucide-react";
import { WordReveal, Reveal } from "@/components/cinematic";
import { MarketplaceWheel, type WheelCard } from "@/components/wheel";
import SalesMachine from "@/components/sales-machine";
import HeroAnimated from "@/components/hero-animated";
import CinematicLayer from "@/components/cinematic-layer";
import {
  ArrowRight, BadgeCheck, Building2, Calculator, Check, FileText, MapPin,
  Scale, ShieldCheck, Target, TrendingUp, UserRound, Users, Wallet, KanbanSquare, Award, BookOpen,
  CopyX, MapPinned, MessageCircle, PackageCheck, QrCode, HeartHandshake,
} from "lucide-react";

/* Homepage v2 — hierarchy A→I (J = footer, in layout):
   A hero · B value · C marketplace preview · D how it works ·
   E companies · F agents · G simulator · H trust · I final CTA.
   Headings/CTAs follow the shared locale; detailed copy stays FR
   (same pattern as before, noted on the page when loc !== "fr"). */
const T = {
  fr: {
    badge: "Marketplace commerciale — Maroc",
    h1a: "Développez vos ventes.", h1b: "Sans recrutement fixe.",
    sub: "Sellink connecte votre entreprise à des commerciaux indépendants, par ville et par secteur. Vous publiez une mission, un commercial vend pour vous.",
    note: "Inscription gratuite. Aucune commission avant une vente confirmée : 10 % après confirmation, 7 % pour le commercial, 3 % pour Sellink.",
    ctaPublish: "Publier une mission", ctaFind: "Trouver une mission",
    value: "Pourquoi Sellink", missions: "Missions ouvertes sur la marketplace",
    missionsSub: "Les missions publiées par les entreprises, en direct. Les exemples sont marqués « démo ».",
    allMissions: "Toutes les missions", how: "Comment ça marche",
    matching: "Matching : secteur 40 · ville 30 · compétences 20 · langues 10.",
    companies: "Pour les entreprises", agents: "Pour les commerciaux",
    calc: "Simulez la commission", calcSub: "Un modèle transparent, basé sur les résultats : vous ne payez qu'après une vente confirmée.",
    trust: "Confiance et transparence",
    final: "Prêt à développer votre réseau commercial ?",
    finalSub: "Choisissez votre point de départ. L'inscription est gratuite, des deux côtés.",
  },
  en: {
    badge: "Commercial marketplace — Morocco",
    h1a: "Grow your sales.", h1b: "Without fixed hiring.",
    sub: "Sellink connects your company with independent sales representatives, by city and sector. You publish a mission, a rep sells for you.",
    note: "Free registration. No commission before a confirmed sale: 10% after confirmation, 7% for the rep, 3% for Sellink.",
    ctaPublish: "Publish a mission", ctaFind: "Find a mission",
    value: "Why Sellink", missions: "Open missions on the marketplace",
    missionsSub: "Missions published by companies, live. Examples are marked “demo”.",
    allMissions: "All missions", how: "How it works",
    matching: "Matching: sector 40 · city 30 · skills 20 · languages 10.",
    companies: "For companies", agents: "For sales reps",
    calc: "Simulate the commission", calcSub: "A transparent, results-based model: you only pay after a confirmed sale.",
    trust: "Trust and transparency",
    final: "Ready to grow your sales network?",
    finalSub: "Pick your starting point. Registration is free on both sides.",
  },
  ar: {
    badge: "سوق تجاري — المغرب",
    h1a: "طوّر مبيعاتك.", h1b: "دون توظيف ثابت.",
    sub: "تربط Sellink شركتك بالمندوبين التجاريين المستقلين حسب المدينة والقطاع. تنشر مهمة، ويبيع المندوب لصالحك.",
    note: "التسجيل مجاني. لا عمولة قبل بيع مؤكد: 10٪ بعد التأكيد، 7٪ للمندوب و3٪ لـ Sellink.",
    ctaPublish: "انشر مهمة", ctaFind: "ابحث عن مهمة",
    value: "لماذا Sellink", missions: "مهام مفتوحة على المنصة",
    missionsSub: "المهام التي تنشرها الشركات مباشرة. الأمثلة موسومة بـ «démo».",
    allMissions: "كل المهام", how: "كيف تعمل المنصة",
    matching: "المطابقة: القطاع 40 · المدينة 30 · المهارات 20 · اللغات 10.",
    companies: "للشركات", agents: "للمندوبين التجاريين",
    calc: "حاكي العمولة", calcSub: "نموذج شفاف قائم على النتائج: تدفع فقط بعد بيع مؤكد.",
    trust: "الثقة والشفافية",
    final: "جاهز لتطوير شبكتك التجارية؟",
    finalSub: "اختر نقطة البداية. التسجيل مجاني للطرفين.",
  },
} as const;

const VALUE: [LucideIcon, string, string][] = [
  [Wallet, "Zéro coût fixe", "Pas de salaire, pas de poste à ouvrir. L'inscription et la publication de missions sont gratuites, pour les entreprises comme pour les commerciaux."],
  [Target, "Payez au résultat", "La commission n'existe qu'après une vente confirmée avec preuve : partagée entre le commercial et Sellink. Pas de vente, pas de commission."],
  [MapPin, "Un réseau par ville et secteur", "Des commerciaux indépendants partout au Maroc, filtrés par ville, secteur et mode de travail : terrain, à distance ou hybride."],
];

const STEPS = [
  ["01", "L'entreprise publie une mission", "Produit ou service, ville, client cible et conditions de commission. Publication gratuite."],
  ["02", "Les commerciaux postulent", "Ils filtrent par ville et secteur, lisent les conditions, puis postulent. L'entreprise choisit."],
  ["03", "La vente est réalisée", "Le commercial vend, puis déclare la vente avec une preuve : facture, bon de commande ou paiement."],
  ["04", "Vente confirmée, commission calculée", "L'entreprise confirme sous 7 jours. Commission partagée entre le commercial et Sellink, virement sous 15 jours."],
];

const TRUST: [LucideIcon, string, string][] = [
  [FileText, "Conditions écrites", "Chaque mission affiche produit, zone, client cible et commission avant toute candidature. Rien n'est négocié après coup."],
  [BadgeCheck, "Vente confirmée, avec preuve", "Déclaration avec facture ou preuve de paiement, confirmation de l'entreprise sous 7 jours. Sans réponse : revue de litige, pas de confirmation automatique."],
  [ShieldCheck, "Paiement clair, sans séquestre promis", "Virement sous 15 jours après confirmation. Sellink ne détient pas les fonds et ne collecte pas l'argent du paiement à la livraison (COD)."],
  [Scale, "Désaccords traités", "Preuves des deux parties, médiation Sellink sous 10 jours ouvrés, décision enregistrée. Annulation ou retour sous 14 jours : la commission tombe."],
];

const TOOLS: [LucideIcon, string, string, string][] = [
  [KanbanSquare, "Pipeline prospects + anti-doublon", "Kanban Nouveau → Gagné, dates de relance, et alerte si un autre commercial suit déjà votre prospect (contact hashé, identité jamais révélée).", "/dashboard#prospects"],
  [Award, "Certificat vérifiable", "Vos ventes confirmées, taux de confirmation et délai de paiement réels, sur un lien public avec code de vérification. Nouveau = « nouveau », aucun score inventé.", "/agents"],
  [Calculator, "Simulateur revenu / coût", "Commercial : votre part par vente. Entreprise : commission après vente contre le coût fixe d'un recrutement, hypothèses étiquetées.", "/simulateur"],
  [BookOpen, "Guides Maroc", "Statut d'agent indépendant, commission partagée, vente en paiement à la livraison (COD) : les règles, sans zones grises.", "/guides"],
];


const DIFFS: [LucideIcon, string, string, string][] = [
  [BadgeCheck, "Commission après preuve", "Vente déclarée avec facture/preuve, confirmée sous 7 jours. Silence = revue de litige, jamais confirmation automatique.", "/paiement"],
  [PackageCheck, "Checkout COD suivi", "Commande en 1 clic depuis une mission, référence publique, statuts jusqu'à « livrée payée ». Sellink ne détient aucun fonds.", "/commande/nouvelle?mission=demo-m1"],
  [CopyX, "Anti-doublon prospect", "Alerte si un autre commercial suit déjà votre prospect — contact hashé, identité jamais révélée.", "/connexion?next=%2Fdashboard%23prospects"],
  [MapPinned, "Territoire protégé", "Ville + secteur réservés au commercial accepté, pour une durée écrite dans la mission.", "/missions"],
  [HeartHandshake, "Trust score réel", "Calculé sur ventes confirmées et délais réels. Nouveau profil = « nouveau », aucun score inventé.", "/agents"],
  [QrCode, "Certificat vérifiable", "Lien public + code de vérification : ventes, taux de confirmation et délais, pas des badges décoratifs.", "/agents"],
  [MessageCircle, "Pitch WhatsApp prêt", "Message de prospection généré depuis la mission, à copier dans WhatsApp — aucun envoi automatique.", "/missions"],
  [Calculator, "Simulateur honnête", "Revenu commercial et coût entreprise en MAD, hypothèses étiquetées, avant toute inscription.", "/simulateur"],
];

const COMPARE: [string, string, string][] = [
  ["Entrée", "Inscription + publication gratuites", "Gratuit aussi chez le concurrent direct"],
  ["Quand payez-vous ?", "Après vente confirmée avec preuve", "Salaire fixe, ou rien de suivi après l'annonce"],
  ["Preuve & litige", "Déclaration documentée, médiation 10 j ouvrés", "Échanges hors plateforme, sans trace"],
  ["Paiement client", "COD suivi par référence, sans séquestre", "À organiser seul"],
  ["Outils commercial", "Pipeline, anti-doublon, territoire, certificat", "Annonce seule"],
];

const PRESETS = [5000, 10000, 25000, 50000];

export default function Home() {
  const { db, error, retry } = useDB();
  const { loc } = useLocale();
  const t = T[loc];
  const [amount, setAmount] = useState(10000);
  const a = Math.max(0, Math.round(amount) || 0);
  // Same commission logic as /paiement (see lib/commission).
  const { rep: repShare, platform: platformShare } = commission(a);

  const published = (db?.missions ?? []).filter(m => (m.status ?? "publiée") === "publiée");
  // Real missions first; demo examples last and always labelled.
  const featured = [...published]
    .sort((x, y) => Number(!!x.demo) - Number(!!y.demo) || y.createdAt.localeCompare(x.createdAt))
    .slice(0, 6);
  const realMissions = published.filter(m => !m.demo).length;
  const realAgents = (db?.users ?? []).filter(u => u.role === "rep" && !u.demo).length;
  const realCompanies = (db?.users ?? []).filter(u => u.role === "company" && !u.demo).length;

  const wheelAgents = [...(db?.users ?? [])].filter(u => u.role === "rep")
    .sort((x, y) => Number(!!x.demo) - Number(!!y.demo)).slice(0, 4);
  const wheelCards: WheelCard[] = [];
  featured.slice(0, 5).forEach((m, i) => {
    wheelCards.push({ id: "m" + m.id, href: `/missions/${m.id}`, kind: "mission", title: m.title,
      meta: m.sector, city: m.city, demo: m.demo, accent: m.commission });
    const ag = wheelAgents[i];
    if (ag) wheelCards.push({ id: "a" + ag.id, href: `/agents/${ag.id}`, kind: "agent", title: ag.name,
      meta: ag.sector, city: ag.city, demo: ag.demo, accent: "Commission / vente confirmée" });
  });

  return (
    <div className="surface-dark">
      {/* ============ A · HERO — Satsuma wheel structure ============ */}
      <section className="hero-bg relative overflow-hidden">
        <CinematicLayer />
        <div className="absolute inset-0 hero-grid" aria-hidden="true" />
        <div className="container-x relative pt-12 pb-10 lg:pt-16 text-center cine-dolly">
          <p className="cui-enter inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest bg-white/5 border border-white/15 rounded-full px-3.5 py-1.5">
            <span className="pulse-dot w-2 h-2 rounded-full bg-[#38BDF8]" aria-hidden="true" />{t.badge}
          </p>
          <h1 className="text-[length:var(--text-display)] font-extrabold mt-6 max-w-4xl mx-auto">
            <WordReveal text={t.h1a} /><br />
            <WordReveal text={t.h1b} delay={0.22} className="grad-anim bg-gradient-to-r from-[#38BDF8] via-[#2563EB] to-[#7DD3FC] bg-clip-text text-transparent" />
          </h1>
          <p className="mt-5 text-slate-300 text-lg leading-relaxed max-w-2xl mx-auto">{t.sub}</p>
          <p className="mt-3 text-slate-400 leading-relaxed max-w-2xl mx-auto">{t.note}</p>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <Link href="/inscription?role=company" className="btn btn-p cui-hover cui-press !px-6 !py-3.5">{t.ctaPublish} <ArrowRight size={17} className="rtl:rotate-180" /></Link>
            <Link href="/missions" className="btn btn-o-dark cui-hover cui-press !px-6 !py-3.5">{t.ctaFind}</Link>
            <Link href="/commande/nouvelle?mission=demo-m1" className="btn btn-o-dark cui-hover cui-press !px-6 !py-3.5">Commander en COD — démo, 1 clic</Link>
          </div>
          <p className="mt-4 text-sm text-slate-400 flex flex-wrap justify-center items-center gap-x-2 gap-y-1">
            <Check size={15} className="text-sky-400" aria-hidden="true" /> Inscription gratuite
            <span aria-hidden="true">·</span> Sans carte bancaire
            <span aria-hidden="true">·</span>
            <Link href="/comment-ca-marche" className="underline font-bold text-slate-200 hover:text-white">Comment ça marche</Link>
          </p>
        </div>
        <div className="relative pb-8">
          {!db && !error && <div className="container-x" aria-busy="true" aria-label="Chargement de la marketplace"><div className="skeleton-dark h-56 rounded-3xl" /></div>}
          {db && wheelCards.length > 0 && <MarketplaceWheel cards={wheelCards} label="Missions et commerciaux sur la marketplace Sellink" />}
          {db && wheelCards.length === 0 && (
            <p className="container-x text-center text-slate-300">Les premières missions arrivent bientôt. <Link href="/inscription?role=company" className="font-bold text-[#7DD3FC] underline">Publiez la vôtre gratuitement.</Link></p>
          )}
          <dl className="container-x grid grid-cols-3 gap-2 max-w-xl mx-auto mt-6 text-center" aria-label="La plateforme en direct, hors exemples démo">
            {[
              [db ? String(realMissions) : "—", "missions publiées"],
              [db ? String(realAgents) : "—", "agents inscrits"],
              [db ? String(realCompanies) : "—", "entreprises"],
            ].map(([value, label]) => (
              <div key={label} className="rounded-2xl bg-white/[.04] border border-white/10 px-2 py-3">
                <dd className="font-extrabold text-xl text-white leading-none">{value}</dd>
                <dt className="text-[11px] text-slate-400 mt-1 leading-tight">{label}</dt>
              </div>
            ))}
          </dl>
          <HeroAnimated cities={MOROCCAN_CITIES.slice(0, 10)} />
        </div>
      </section>

      {/* ============ C · MARKETPLACE PREVIEW ============ */}
      <section className="border-y border-white/10 bg-white/[.02]" aria-labelledby="missions-h">
        <div className="container-x section-pad">
          <SectionHead dark eyebrow="Marketplace" title={t.missions} sub={t.missionsSub}
            action={<Link href="/missions" className="btn btn-o-dark">{t.allMissions} <ArrowRight size={16} className="rtl:rotate-180" /></Link>} />
          {!db && !error && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-9" aria-busy="true" aria-label="Chargement des missions">
              {[1, 2, 3].map(i => (
                <div key={i} className="card-dark p-5 space-y-3">
                  <div className="h-4 w-1/3 rounded skeleton-dark" />
                  <div className="h-5 w-4/5 rounded skeleton-dark" />
                  <div className="h-4 w-full rounded skeleton-dark" />
                  <div className="h-10 w-full rounded-xl skeleton-dark" />
                </div>
              ))}
            </div>
          )}
          {error && (
            <div className="empty-state-dark mt-9" role="alert">
              <p className="font-bold text-white">Impossible de charger les missions pour le moment.</p>
              <button onClick={retry} className="btn btn-p mt-4">Réessayer</button>
            </div>
          )}
          {db && featured.length > 0 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-9">
                {featured.map(m => <MissionCard key={m.id} m={m} dark />)}
              </div>
              {featured.some(m => m.demo) && (
                <p className="text-sm text-slate-400 mt-4">Les missions marquées « démo » sont des exemples. Les vraies missions apparaissent dès qu'une entreprise publie.</p>
              )}
            </>
          )}
          {db && featured.length === 0 && (
            <div className="empty-state-dark mt-9">
              <h3 className="text-xl font-extrabold text-white">Les prochaines opportunités arrivent bientôt.</h3>
              <p className="text-slate-300 mt-2 max-w-md mx-auto">Entreprise : publiez la première mission gratuitement. Commercial : créez votre profil pour être prêt dès l'ouverture.</p>
              <div className="flex flex-wrap justify-center gap-3 mt-5">
                <Link href="/inscription?role=company" className="btn btn-p">{t.ctaPublish}</Link>
                <Link href="/inscription?role=rep" className="btn btn-o-dark">Créer mon profil commercial</Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ============ D · HOW IT WORKS ============ */}
      <section className="container-x section-pad" aria-labelledby="how-h">
        <SectionHead dark eyebrow="Processus" title={t.how}
          action={<Link href="/comment-ca-marche" className="btn btn-o-dark">Le détail complet <ArrowRight size={16} className="rtl:rotate-180" /></Link>} />
        <Reveal>
          <ol className="stagger journey mt-9">
            {STEPS.map(([n, title, d]) => (
              <li key={n} className="card-dark card-dark-hover p-6">
                <p className="step-num text-4xl font-extrabold bg-gradient-to-br from-[#38BDF8] via-[#60A5FA] to-[#7DD3FC] bg-clip-text text-transparent">{n}</p>
                <h3 className="font-bold text-white mt-3 leading-snug">{title}</h3>
                <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">{d}</p>
              </li>
            ))}
          </ol>
        </Reveal>
        <p className="mt-5 text-sm font-bold text-slate-300">{t.matching}</p>
      </section>

      {/* ============ D2 · LA MACHINE À VENTES (créatif interactif) ============ */}
      <section className="container-x section-pad" aria-labelledby="machine-h">
        <SectionHead dark eyebrow="En mouvement" title="La machine à ventes"
          sub="Tirez le levier : une mission entre, une vente confirmée sort, la commission se partage. Simulation illustrative, montants en dirhams." />
        <div className="mt-9"><SalesMachine /></div>
      </section>

      {/* ============ B · VALUE ============ */}
      <section className="container-x section-pad" aria-labelledby="value-h">
        <SectionHead dark eyebrow="La proposition" title={t.value} sub="Un modèle basé sur la performance, pensé pour les entreprises qui veulent vendre plus sans alourdir leur structure — et pour les commerciaux qui veulent plus d'opportunités." />
        <Reveal>
          <div className="stagger bento mt-9">
            {VALUE.map(([Icon, title, d]) => (
              <article key={title} className="card-dark card-dark-hover spotlight p-6 sm:p-7">
                <span className="glass-icon glass-icon-accent w-12 h-12"><Icon size={23} /></span>
                <h3 className="font-extrabold text-lg text-white mt-4">{title}</h3>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">{d}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ============ E · FOR COMPANIES ============ */}
      <section className="container-x pb-5" aria-labelledby="companies-h">
        <article className="panel-dark relative overflow-hidden p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-[1.25fr_.75fr] gap-8 items-center">
          <div className="absolute inset-0 hero-grid opacity-50" aria-hidden="true" />
          <div className="relative">
            <p className="eyebrow-light">{t.companies}</p>
            <h2 id="companies-h" className="text-[length:var(--text-title)] font-extrabold text-white mt-2 leading-tight">Développez vos ventes sans recruter une équipe permanente.</h2>
            <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-slate-200 text-[0.95rem]">
              {[
                "Commerciaux indépendants, par ville et secteur",
                "Missions publiées gratuitement, conditions écrites",
                "Vous choisissez les candidatures qui vous conviennent",
                "Nouvelles villes ouvertes sans ouvrir de poste",
                "Chaque vente confirmée par vous, avec preuve",
                "Vous payez après la vente, jamais avant",
              ].map(x => <li key={x} className="flex gap-2.5"><Check className="text-[#38BDF8] shrink-0 mt-0.5" size={18} />{x}</li>)}
            </ul>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link href="/inscription?role=company" className="btn btn-p">{t.ctaPublish} <ArrowRight size={16} className="rtl:rotate-180" /></Link>
              <Link href="/entreprises" className="btn btn-o-dark">Découvrir l'espace entreprise</Link>
            </div>
          </div>
          <div className="relative grid grid-cols-2 lg:grid-cols-1 gap-3">
            <div className="card-dark p-5 text-center">
              <p className="font-extrabold text-3xl text-white">0 MAD</p>
              <p className="text-xs text-slate-400 font-semibold mt-1">à l'inscription et à la publication</p>
            </div>
            <div className="card-dark p-5 text-center">
              <p className="font-extrabold text-3xl text-[#38BDF8]">Après vente</p>
              <p className="text-xs text-slate-400 font-semibold mt-1">commission seulement si vente confirmée</p>
            </div>
          </div>
        </article>
      </section>

      {/* ============ F · FOR AGENTS ============ */}
      <section className="container-x pb-5" aria-labelledby="agents-h">
        <article className="panel-dark relative overflow-hidden p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-[1.25fr_.75fr] gap-8 items-center">
          <div className="absolute inset-0 hero-grid opacity-50" aria-hidden="true" />
          <div className="relative">
            <p className="eyebrow-light">{t.agents}</p>
            <h2 id="agents-h" className="text-[length:var(--text-title)] font-extrabold text-white mt-2 leading-tight">Votre talent commercial mérite plus d'opportunités.</h2>
            <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-slate-200 text-[0.95rem]">
              {[
                "Missions terrain, à distance ou hybride",
                "Conditions et commission connues avant de postuler",
                "Plusieurs entreprises, plusieurs secteurs",
                "Un profil professionnel qui vous représente",
                "Ventes déclarées avec preuve, suivi sur la plateforme",
                "Votre part sur chaque vente confirmée éligible",
              ].map(x => <li key={x} className="flex gap-2.5"><Check className="text-sky-400 shrink-0 mt-0.5" size={18} />{x}</li>)}
            </ul>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link href="/missions" className="btn btn-p">{t.ctaFind} <ArrowRight size={16} className="rtl:rotate-180" /></Link>
              <Link href="/inscription?role=rep" className="btn btn-o-dark">Créer mon profil</Link>
            </div>
          </div>
          <div className="relative grid grid-cols-2 lg:grid-cols-1 gap-3">
            <div className="card-dark p-5 text-center">
              <p className="font-extrabold text-3xl text-sky-400">Votre part</p>
              <p className="text-xs text-slate-400 font-semibold mt-1">par vente confirmée, en MAD</p>
            </div>
            <div className="card-dark p-5 text-center">
              <p className="font-extrabold text-3xl text-white">15 jours</p>
              <p className="text-xs text-slate-400 font-semibold mt-1">délai de virement après confirmation</p>
            </div>
          </div>
        </article>
      </section>

      {/* ============ G · SIMULATOR ============ */}
      <section className="border-y border-white/10 bg-white/[.02] mt-14" aria-labelledby="calc-h">
        <div className="container-x section-pad">
          <SectionHead dark eyebrow="Simulateur" title={t.calc} sub={t.calcSub} />
          <div className="panel-dark p-6 sm:p-8 mt-9 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <label htmlFor="amount" className="label-dark flex items-center gap-2">
                <Calculator size={16} className="text-[#38BDF8]" />Montant d'une vente confirmée (MAD)
              </label>
              <input id="amount" type="number" min="0" max="10000000" step="100" value={amount}
                onChange={e => setAmount(Number(e.target.value))}
                className="input-dark mt-2.5 text-xl font-extrabold !py-3.5" />
              <div className="flex flex-wrap gap-2 mt-4" role="group" aria-label="Montants prédéfinis">
                {PRESETS.map(p => (
                  <button key={p} type="button" aria-pressed={a === p} onClick={() => setAmount(p)} className="chip-toggle-dark">
                    {fmtMAD(p)}
                  </button>
                ))}
              </div>
              <input type="range" min="0" max="100000" step="500" value={Math.min(a, 100000)}
                aria-label="Montant (curseur)" onChange={e => setAmount(Number(e.target.value))}
                className="w-full mt-5" />
              <div className="flex justify-between text-xs font-bold text-slate-500 mt-1"><span>0</span><span>100 000 MAD</span></div>
              <p className="text-sm text-slate-400 mt-4 leading-relaxed">
                Exemple illustratif, pas un revenu garanti. L'entreprise paie la commission ; le prix payé par le client ne change pas, sauf mention contraire dans la mission.{" "}
                <Link href="/paiement" className="text-[#7DD3FC] font-bold">Comment le paiement fonctionne</Link> ·{" "}
                <Link href="/tarifs" className="text-[#7DD3FC] font-bold">Tarifs</Link>
              </p>
            </div>
            <div>
              <dl className="space-y-3.5 text-base" aria-live="polite">
                <div className="flex justify-between items-center border-b border-white/10 pb-3.5">
                  <dt className="font-semibold text-slate-300">Vente confirmée</dt>
                  <dd className="font-extrabold text-lg text-white">{fmtMAD(a)}</dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="font-semibold text-slate-300">Part du commercial</dt>
                  <dd className="font-extrabold text-lg text-[#38BDF8]">{fmtMAD(repShare)}</dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="font-semibold text-slate-300">Part Sellink</dt>
                  <dd className="font-extrabold text-lg text-[#7DD3FC]">{fmtMAD(platformShare)}</dd>
                </div>
                <div className="flex justify-between items-center border-t border-white/10 pt-3.5">
                  <dt className="font-bold text-white">Commission totale</dt>
                  <dd className="font-extrabold text-lg text-white">{fmtMAD(repShare + platformShare)}</dd>
                </div>
              </dl>
              <div className="split-anim flex h-4 rounded-full overflow-hidden mt-6" aria-hidden="true">
                <div className="bg-gradient-to-r from-[#60A5FA] to-[#38BDF8]" style={{ width: "70%" }} />
                <div className="bg-[#475569]" style={{ width: "30%" }} />
              </div>
              <div className="flex justify-between text-xs font-bold mt-2">
                <span className="text-[#7DD3FC]">Commercial</span>
                <span className="text-[#7DD3FC]">Sellink</span>
              </div>
              <p className="flex items-center gap-2 text-xs font-bold text-slate-400 mt-5">
                <TrendingUp size={14} className="text-sky-400" aria-hidden="true" />
                Aucun frais avant la première vente confirmée.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============ H · TRUST ============ */}
      <section className="container-x section-pad" aria-labelledby="trust-h">
        <SectionHead dark eyebrow="Transparence" title={t.trust}
          sub="Sellink démarre : aucun avis inventé, aucun témoignage fictif. À la place, des règles écrites que vous pouvez vérifier avant de vous inscrire." />
        <Reveal>
          <div className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-9">
            {TRUST.map(([Icon, title, d]) => (
              <article key={title} className="card-dark card-dark-hover p-6">
                <span className="glass-icon glass-icon-dark w-11 h-11"><Icon size={21} /></span>
                <h3 className="font-bold text-white mt-4">{title}</h3>
                <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">{d}</p>
              </article>
            ))}
          </div>
        </Reveal>
        <nav aria-label="Politiques" className="flex flex-wrap gap-2 mt-7 text-sm font-bold">
          {[
            ["/conditions", "Conditions d'utilisation"],
            ["/confidentialite", "Confidentialité"],
            ["/remboursement", "Annulation et remboursement"],
            ["/mentions-legales", "Mentions légales"],
            ["/faq", "FAQ"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="rounded-md border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:border-sky-500 hover:text-[#60A5FA] transition">{label}</Link>
          ))}
        </nav>
        <p className="flex items-center gap-2 text-sm text-slate-400 mt-6">
          <Users size={15} className="text-[#38BDF8]" aria-hidden="true" />
          Email, téléphone et identifiants d'entreprise ne sont jamais publics.
        </p>
      </section>

      {/* ============ H2 · OUTILS (valeur ajoutée) ============ */}
      <section className="container-x section-pad" aria-labelledby="tools-h">
        <SectionHead dark eyebrow="Outils inclus, gratuits" title="Plus qu'une marketplace : vos outils de vente"
          sub="Pipeline, anti-doublon, certificat vérifiable, simulateur et guides — inclus dans le compte gratuit, calculés sur des données réelles." />
        <Reveal>
          <div className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-9">
            {TOOLS.map(([Icon, title, d, href]) => (
              <Link key={title} href={href} className="card-dark card-dark-hover motion-card p-6 block group">
                <span className="glass-icon glass-icon-accent w-11 h-11"><Icon size={21} /></span>
                <h3 className="font-bold text-white mt-4">{title}</h3>
                <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">{d}</p>
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#38BDF8] mt-3.5">Ouvrir <ArrowRight size={14} className="rtl:rotate-180 group-hover:translate-x-0.5 transition" /></span>
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="container-x section-pad" aria-labelledby="where-h">
        <SectionHead dark eyebrow="Transparence" title="Où se vend, où se paie ?" sub="Le produit est commandé sur Sellink, livré par l'entreprise, payé à la livraison (COD) au livreur ou à l'entreprise. Sellink ne détient aucun fonds : pas d'escrow, pas de paiement en ligne." />
        <div className="overflow-hidden mt-8 rounded-2xl motion-gradient text-white py-3" aria-hidden="true"><div className="motion-ticker font-bold text-sm">{["Commander (COD)","Entreprise confirme","Livraison","Paiement à la livraison","Commission après confirmation","Commander (COD)","Entreprise confirme","Livraison","Paiement à la livraison","Commission après confirmation"].map((x,i)=><span key={i}>{x} ✦</span>)}</div></div>
        <div className="grid sm:grid-cols-3 gap-4 mt-6">
          {[["1 · Commande","Le client commande depuis la mission, avec suivi public par référence."],["2 · Livraison COD","L'entreprise confirme, livre, et le client paie à la livraison."],["3 · Commission","Après livraison payée confirmée, la commission est suivie dans le tableau de bord."]].map(([t2,d])=>(
            <div key={t2} className="card-dark motion-card p-6"><h3 className="font-bold text-white">{t2}</h3><p className="text-sm text-slate-300 mt-1.5">{d}</p></div>))}
        </div>
      </section>

      {/* ============ H3 · WOW vs concurrents + différenciateurs ============ */}
      <section className="container-x section-pad" aria-labelledby="wow-h">
        <SectionHead dark id="wow-h" eyebrow="Pourquoi Sellink gagne" title="Ce que les autres plateformes ne font pas"
          sub="Pas de promesses : des mécanismes visibles dans le produit, vérifiables en démo. Aucun chiffre inventé, aucun « premier au Maroc »." />
        <Reveal>
          <div className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-9">
            {DIFFS.map(([Icon, title, d, href]) => (
              <Link key={title} href={href} className="card-dark card-dark-hover motion-card p-6 block group">
                <span className="glass-icon glass-icon-accent w-11 h-11"><Icon size={21} /></span>
                <h3 className="font-bold text-white mt-4">{title}</h3>
                <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">{d}</p>
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#38BDF8] mt-3.5">Voir <ArrowRight size={14} className="rtl:rotate-180 group-hover:translate-x-0.5 transition" /></span>
              </Link>
            ))}
          </div>
        </Reveal>
        <div className="panel-dark p-6 sm:p-8 mt-8 overflow-x-auto">
          <h3 className="font-extrabold text-white text-lg">Sellink face aux alternatives</h3>
          <p className="text-sm text-slate-400 mt-1">Comparaison honnête : Commercial.ma est un concurrent direct et 100 % gratuit pour publier. Sellink se différencie sur le suivi de la vente confirmée, pas sur le prix d'entrée.</p>
          <table className="table-sellink w-full mt-5 text-sm min-w-[34rem]">
            <thead><tr><th scope="col">Critère</th><th scope="col">Sellink</th><th scope="col">Annonces / recrutement classique</th></tr></thead>
            <tbody>
              {COMPARE.map(([c, a, b]) => (
                <tr key={c}><th scope="row" className="text-left font-bold text-white">{c}</th><td>{a}</td><td>{b}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ============ H4 · Tableaux de bord visibles (aperçus démo) ============ */}
      <section className="container-x section-pad" aria-labelledby="dash-h">
        <SectionHead dark id="dash-h" eyebrow="Tableaux de bord" title="Trois espaces, visibles avant inscription"
          sub="Aperçus étiquetés démo, alimentés par les données de démonstration réelles de la plateforme. Cliquez : connexion, puis retour automatique à l'espace demandé." />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-9">
          {[
            { icon: Building2, title: "Espace Entreprise", href: "/connexion?next=%2Fdashboard", cta: "Ouvrir l'espace entreprise",
              rows: [["Missions démo publiées", String(published.filter(m => m.demo).length)], ["Candidatures", "reçues + décision"], ["Ventes à confirmer", "sous 7 jours, avec preuve"], ["Commandes COD", "suivi par référence"]] },
            { icon: UserRound, title: "Espace Commercial", href: "/connexion?next=%2Fdashboard%23prospects", cta: "Ouvrir l'espace commercial",
              rows: [["Profils démo", String((db?.users ?? []).filter(u => u.demo).length)], ["Pipeline prospects", "anti-doublon inclus"], ["Territoire protégé", "ville + secteur, durée écrite"], ["Certificat", "lien vérifiable, données réelles"]] },
            { icon: ShieldCheck, title: "Espace Admin", href: "/connexion?next=%2Fadmin", cta: "Ouvrir l'administration",
              rows: [["Utilisateurs / missions", "vue complète, modération"], ["Ventes & litiges", "preuves des deux parties"], ["Support", "tickets SUP-… de l'assistant"], ["Trafic", "pages vues, sans cookie"]] },
          ].map(card => (
            <article key={card.title} className="card-dark card-dark-hover motion-card p-6 flex flex-col">
              <p className="flex items-center gap-2.5 font-extrabold text-white text-lg">
                <span className="glass-icon glass-icon-accent w-10 h-10"><card.icon size={19} /></span>{card.title}
                <span className="badge badge-amber ms-auto">aperçu démo</span>
              </p>
              <dl className="mt-5 space-y-2.5 text-sm flex-1">
                {card.rows.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 border-b border-white/10 pb-2.5">
                    <dt className="text-slate-400 font-semibold">{k}</dt><dd className="font-bold text-white text-right">{v}</dd>
                  </div>
                ))}
              </dl>
              <Link href={card.href} className="btn btn-p mt-6 w-full">{card.cta} <ArrowRight size={15} className="rtl:rotate-180" /></Link>
            </article>
          ))}
        </div>
        <p className="text-sm text-slate-400 mt-4">Besoin d'aide pour vous connecter ou publier ? <Link href="/aide-technique" className="font-bold text-[#38BDF8] underline">Aide technique pas à pas</Link> — ou l'assistant, en bas à droite.</p>
      </section>

      {/* ============ I · FINAL CTA ============ */}
      <section className="container-x pb-20" aria-labelledby="final-h">
        <div className="panel-dark relative overflow-hidden p-8 sm:p-12">
          <div className="absolute inset-0 hero-grid opacity-60" aria-hidden="true" />
          <div className="relative">
            <h2 id="final-h" className="text-[length:var(--text-title)] font-extrabold text-white leading-tight max-w-2xl">{t.final}</h2>
            <p className="mt-3 text-slate-300 max-w-xl">{t.finalSub}</p>
            <p className="flex flex-wrap gap-2 mt-5" aria-hidden="true">
              <span className="float-chip badge badge-accent-dark">Commission partagée</span>
              <span className="float-chip float-chip-d badge badge-accent-dark">Après vente confirmée</span>
              <span className="float-chip badge badge-green">15 jours virement</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-9">
              <div className="card-dark p-6">
                <p className="font-extrabold text-lg text-white flex items-center gap-2"><Building2 size={20} className="text-[#38BDF8]" />Entreprise</p>
                <p className="text-slate-300 text-sm mt-1.5">Publiez votre première mission et recevez des candidatures de commerciaux indépendants.</p>
                <Link href="/inscription?role=company" className="btn btn-p mt-5">{t.ctaPublish}</Link>
              </div>
              <div className="card-dark p-6">
                <p className="font-extrabold text-lg text-white flex items-center gap-2"><UserRound size={20} className="text-sky-400" />Commercial</p>
                <p className="text-slate-300 text-sm mt-1.5">Créez votre profil et postulez aux missions qui correspondent à votre ville et votre secteur.</p>
                <Link href="/inscription?role=rep" className="btn btn-o-dark mt-5">Créer mon profil commercial</Link>
              </div>
            </div>
            {loc !== "fr" && <p className="text-xs text-slate-500 mt-6">Titres et appels à l'action traduits ; le contenu détaillé reste en français pour le moment.</p>}
          </div>
        </div>
      </section>
    </div>
  );
}
