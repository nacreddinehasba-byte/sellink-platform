"use client";
import Link from "next/link";
import { useState } from "react";
import { useDB, useLocale, MissionCard, SectionHead, Avatar, fmtMAD } from "@/components/ui";
import { MOROCCAN_CITIES } from "@/lib/store";
import { commission } from "@/lib/commission";
import type { LucideIcon } from "lucide-react";
import { AuroraField, WordReveal, Reveal } from "@/components/cinematic";
import {
  ArrowRight, BadgeCheck, Building2, Calculator, Check, FileText, MapPin,
  Scale, ShieldCheck, Target, TrendingUp, UserRound, Users, Wallet,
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
    companies: "للشركات", agents: "للمندوبين التجاريين",
    calc: "حاكي العمولة", calcSub: "نموذج شفاف قائم على النتائج: تدفع فقط بعد بيع مؤكد.",
    trust: "الثقة والشفافية",
    final: "جاهز لتطوير شبكتك التجارية؟",
    finalSub: "اختر نقطة البداية. التسجيل مجاني للطرفين.",
  },
} as const;

const VALUE: [LucideIcon, string, string][] = [
  [Wallet, "Zéro coût fixe", "Pas de salaire, pas de poste à ouvrir. L'inscription et la publication de missions sont gratuites, pour les entreprises comme pour les commerciaux."],
  [Target, "Payez au résultat", "La commission de 10 % n'existe qu'après une vente confirmée avec preuve : 7 % pour le commercial, 3 % pour Sellink. Pas de vente, pas de commission."],
  [MapPin, "Un réseau par ville et secteur", "Des commerciaux indépendants partout au Maroc, filtrés par ville, secteur et mode de travail : terrain, à distance ou hybride."],
];

const STEPS = [
  ["01", "L'entreprise publie une mission", "Produit ou service, ville, client cible et conditions de commission. Publication gratuite."],
  ["02", "Les commerciaux postulent", "Ils filtrent par ville et secteur, lisent les conditions, puis postulent. L'entreprise choisit."],
  ["03", "La vente est réalisée", "Le commercial vend, puis déclare la vente avec une preuve : facture, bon de commande ou paiement."],
  ["04", "Vente confirmée, commission calculée", "L'entreprise confirme sous 7 jours. 7 % pour le commercial, 3 % pour Sellink, virement sous 15 jours."],
];

const TRUST: [LucideIcon, string, string][] = [
  [FileText, "Conditions écrites", "Chaque mission affiche produit, zone, client cible et commission avant toute candidature. Rien n'est négocié après coup."],
  [BadgeCheck, "Vente confirmée, avec preuve", "Déclaration avec facture ou preuve de paiement, confirmation de l'entreprise sous 7 jours. Sans réponse : revue de litige, pas de confirmation automatique."],
  [ShieldCheck, "Paiement clair, sans séquestre promis", "Virement sous 15 jours après confirmation. Sellink ne détient pas les fonds et ne collecte pas l'argent du paiement à la livraison (COD)."],
  [Scale, "Désaccords traités", "Preuves des deux parties, médiation Sellink sous 10 jours ouvrés, décision enregistrée. Annulation ou retour sous 14 jours : la commission tombe."],
];

const PRESETS = [5000, 10000, 25000, 50000];

export default function Home() {
  const { db, error, retry } = useDB();
  const { loc } = useLocale();
  const t = T[loc];
  const [amount, setAmount] = useState(10000);
  const a = Math.max(0, Math.round(amount) || 0);
  // Same commission logic as /paiement: rounded 7% rep + 3% Sellink.
  const { rep: repShare, platform: platformShare } = commission(a);

  const published = (db?.missions ?? []).filter(m => (m.status ?? "publiée") === "publiée");
  // Real missions first; demo examples last and always labelled.
  const featured = [...published]
    .sort((x, y) => Number(!!x.demo) - Number(!!y.demo) || y.createdAt.localeCompare(x.createdAt))
    .slice(0, 6);
  const heroMission = featured[0];
  const heroAgent = [...(db?.users ?? [])]
    .filter(u => u.role === "rep")
    .sort((x, y) => Number(!!x.demo) - Number(!!y.demo))[0];
  const realMissions = published.filter(m => !m.demo).length;
  const realAgents = (db?.users ?? []).filter(u => u.role === "rep" && !u.demo).length;
  const realCompanies = (db?.users ?? []).filter(u => u.role === "company" && !u.demo).length;

  return (
    <div className="surface-dark">
      {/* ============ A · HERO ============ */}
      <section className="hero-bg relative overflow-hidden">
        <div className="absolute inset-0 hero-grid" aria-hidden="true" />
        <AuroraField />
        <div className="container-x relative pt-14 pb-16 lg:pt-20 lg:pb-24 grid grid-cols-1 lg:grid-cols-[1.05fr_.95fr] gap-12 items-center">
          <div className="anim-fade-up">
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest bg-white/5 border border-white/15 rounded-full px-3.5 py-1.5">
              <span className="pulse-dot w-2 h-2 rounded-full bg-[#FB923C]" aria-hidden="true" />{t.badge}
            </p>
            <h1 className="text-[length:var(--text-display)] font-extrabold mt-6">
              <WordReveal text={t.h1a} /><br />
              <WordReveal text={t.h1b} delay={0.22} className="grad-anim bg-gradient-to-r from-[#FB923C] via-[#F97316] to-[#FDBA74] bg-clip-text text-transparent" />
            </h1>
            <p className="mt-5 text-slate-300 text-lg leading-relaxed max-w-xl">{t.sub}</p>
            <p className="mt-3 text-slate-400 leading-relaxed max-w-xl">{t.note}</p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link href="/inscription?role=company" className="btn btn-p !px-6 !py-3.5">{t.ctaPublish} <ArrowRight size={17} className="rtl:rotate-180" /></Link>
              <Link href="/missions" className="btn btn-o-dark !px-6 !py-3.5">{t.ctaFind}</Link>
            </div>
            <p className="mt-4 text-sm text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
              <Check size={15} className="text-emerald-400" aria-hidden="true" /> Inscription gratuite
              <span aria-hidden="true">·</span> Sans carte bancaire
              <span aria-hidden="true">·</span>
              <Link href="/comment-ca-marche" className="underline font-bold text-slate-200 hover:text-white">Comment ça marche</Link>
            </p>
          </div>

          {/* Marketplace visual: one mission, one agent, the split, live counts */}
          <div className="relative anim-fade-up" style={{ animationDelay: ".12s" }} aria-label="Aperçu de la marketplace Sellink">
            <div className="absolute -inset-6 bg-gradient-to-tr from-slate-500/15 to-orange-500/15 blur-3xl rounded-full" aria-hidden="true" />
            <div className="hero-panel relative panel-dark p-5 sm:p-6">
              <span className="float-chip hidden sm:inline-flex absolute -top-4 -inset-inline-start-3 z-10 badge badge-accent-dark shadow-lg" aria-hidden="true">7 % commercial</span>
              <span className="float-chip float-chip-d hidden sm:inline-flex absolute -bottom-4 -inset-inline-end-3 z-10 badge badge-green shadow-lg" aria-hidden="true">Virement 15 jours</span>
              <div className="flex items-center justify-between gap-3">
                <p className="font-extrabold text-white">Marketplace Sellink</p>
                <span className="badge badge-accent-dark">Inscription gratuite</span>
              </div>

              <div className="mt-5">
                {!db && !error && (
                  <div className="space-y-2" aria-busy="true" aria-label="Chargement de l'aperçu">
                    <div className="skeleton-dark h-4 w-28 rounded" />
                    <div className="skeleton-dark h-5 w-full rounded" />
                    <div className="skeleton-dark h-4 w-2/3 rounded" />
                  </div>
                )}
                {heroMission && (
                  <Link href={`/missions/${heroMission.id}`} className="block rounded-2xl border border-white/10 bg-white/[.04] p-4 hover:border-orange-400/50 transition group">
                    <div className="flex gap-2 items-center text-xs text-slate-400 flex-wrap">
                      <span className="badge badge-accent-dark">{heroMission.sector}</span>
                      <span className="font-semibold inline-flex items-center gap-1"><MapPin size={12} />{heroMission.city}</span>
                      {heroMission.demo && <span className="badge badge-amber">démo</span>}
                      <span className="badge badge-green ms-auto">{heroMission.status ?? "publiée"}</span>
                    </div>
                    <p className="font-bold mt-2.5 text-white group-hover:text-[#FDBA74] transition">{heroMission.title}</p>
                    <p className="text-xs font-bold text-[#FB923C] mt-1.5">{heroMission.commission}</p>
                  </Link>
                )}
                {db && !heroMission && (
                  <p className="text-sm text-slate-300 border border-dashed border-white/20 rounded-2xl p-4">
                    Les premières missions arrivent bientôt. <Link href="/inscription?role=company" className="font-bold text-[#FDBA74] underline">Publiez la vôtre gratuitement.</Link>
                  </p>
                )}
              </div>

              {heroAgent && (
                <Link href={`/agents/${heroAgent.id}`} className="mt-3 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.04] p-3.5 hover:border-orange-400/50 transition">
                  <Avatar name={heroAgent.name} size={42} />
                  <span className="text-sm min-w-0">
                    <span className="font-bold text-white block truncate">{heroAgent.name}{heroAgent.demo && <span className="badge badge-amber ms-2">démo</span>}</span>
                    <span className="text-xs text-slate-400">{heroAgent.city} · {heroAgent.sector}</span>
                  </span>
                  <span className="ms-auto text-xs font-extrabold text-emerald-400 shrink-0">7 % / vente confirmée</span>
                </Link>
              )}

              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[.03] p-4">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <p className="font-bold text-slate-200">Commission après vente confirmée</p>
                  <p className="text-xs text-slate-400">exemple : {fmtMAD(10000)}</p>
                </div>
                <div className="split-anim flex h-3 rounded-full overflow-hidden mt-3" aria-hidden="true">
                  <div className="bg-gradient-to-r from-[#EA580C] to-[#FB923C]" style={{ width: "70%" }} />
                  <div className="bg-[#475569]" style={{ width: "30%" }} />
                </div>
                <div className="flex justify-between text-xs font-bold mt-2">
                  <span className="text-[#FDBA74]">Commercial 7 % · {fmtMAD(700)}</span>
                  <span className="text-[#FDBA74]">Sellink 3 % · {fmtMAD(300)}</span>
                </div>
              </div>

              <dl className="grid grid-cols-3 gap-2 mt-4 text-center" aria-label="La plateforme en direct, hors exemples démo">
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
            </div>
          </div>
        </div>
        {/* Coverage strip (cities, not partner logos) */}
        <div className="relative border-t border-white/10">
          <div className="container-x py-4 flex items-center gap-6 text-sm font-bold text-slate-400" aria-label="Villes couvertes">
            <span className="text-slate-500 uppercase tracking-widest text-xs shrink-0">Partout au Maroc</span>
            <div className="marquee flex-1" aria-hidden="true">
              <div className="marquee-track">
                {[...MOROCCAN_CITIES, ...MOROCCAN_CITIES].map((c, i) => <span key={`${c}-${i}`} className="shrink-0">{c} <span className="text-[#FB923C] ms-8">·</span></span>)}
              </div>
            </div>
            <span className="sr-only">{MOROCCAN_CITIES.join(", ")}</span>
          </div>
        </div>
      </section>

      {/* ============ B · VALUE ============ */}
      <section className="container-x section-pad" aria-labelledby="value-h">
        <SectionHead dark eyebrow="La proposition" title={t.value} sub="Un modèle basé sur la performance, pensé pour les entreprises qui veulent vendre plus sans alourdir leur structure — et pour les commerciaux qui veulent plus d'opportunités." />
        <Reveal>
          <div className="stagger grid grid-cols-1 md:grid-cols-3 gap-4 mt-9">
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
          <ol className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-9">
            {STEPS.map(([n, title, d]) => (
              <li key={n} className="card-dark card-dark-hover p-6">
                <p className="step-num text-4xl font-extrabold bg-gradient-to-br from-[#FB923C] via-[#EA580C] to-[#FDBA74] bg-clip-text text-transparent">{n}</p>
                <h3 className="font-bold text-white mt-3 leading-snug">{title}</h3>
                <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">{d}</p>
              </li>
            ))}
          </ol>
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
              ].map(x => <li key={x} className="flex gap-2.5"><Check className="text-[#FB923C] shrink-0 mt-0.5" size={18} />{x}</li>)}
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
              <p className="font-extrabold text-3xl text-[#FB923C]">10 %</p>
              <p className="text-xs text-slate-400 font-semibold mt-1">seulement après vente confirmée</p>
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
                "7 % sur chaque vente confirmée éligible",
              ].map(x => <li key={x} className="flex gap-2.5"><Check className="text-emerald-400 shrink-0 mt-0.5" size={18} />{x}</li>)}
            </ul>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link href="/missions" className="btn btn-p">{t.ctaFind} <ArrowRight size={16} className="rtl:rotate-180" /></Link>
              <Link href="/inscription?role=rep" className="btn btn-o-dark">Créer mon profil</Link>
            </div>
          </div>
          <div className="relative grid grid-cols-2 lg:grid-cols-1 gap-3">
            <div className="card-dark p-5 text-center">
              <p className="font-extrabold text-3xl text-emerald-400">7 %</p>
              <p className="text-xs text-slate-400 font-semibold mt-1">pour vous, par vente confirmée</p>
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
                <Calculator size={16} className="text-[#FB923C]" />Montant d'une vente confirmée (MAD)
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
                <Link href="/paiement" className="text-[#FDBA74] font-bold">Comment le paiement fonctionne</Link> ·{" "}
                <Link href="/tarifs" className="text-[#FDBA74] font-bold">Tarifs</Link>
              </p>
            </div>
            <div>
              <dl className="space-y-3.5 text-base" aria-live="polite">
                <div className="flex justify-between items-center border-b border-white/10 pb-3.5">
                  <dt className="font-semibold text-slate-300">Vente confirmée</dt>
                  <dd className="font-extrabold text-lg text-white">{fmtMAD(a)}</dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="font-semibold text-slate-300">Commercial (7 %)</dt>
                  <dd className="font-extrabold text-lg text-[#FB923C]">{fmtMAD(repShare)}</dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="font-semibold text-slate-300">Sellink (3 %)</dt>
                  <dd className="font-extrabold text-lg text-[#FDBA74]">{fmtMAD(platformShare)}</dd>
                </div>
                <div className="flex justify-between items-center border-t border-white/10 pt-3.5">
                  <dt className="font-bold text-white">Commission totale (10 %)</dt>
                  <dd className="font-extrabold text-lg text-white">{fmtMAD(repShare + platformShare)}</dd>
                </div>
              </dl>
              <div className="split-anim flex h-4 rounded-full overflow-hidden mt-6" aria-hidden="true">
                <div className="bg-gradient-to-r from-[#EA580C] to-[#FB923C]" style={{ width: "70%" }} />
                <div className="bg-[#475569]" style={{ width: "30%" }} />
              </div>
              <div className="flex justify-between text-xs font-bold mt-2">
                <span className="text-[#FDBA74]">Commercial 7 %</span>
                <span className="text-[#FDBA74]">Sellink 3 %</span>
              </div>
              <p className="flex items-center gap-2 text-xs font-bold text-slate-400 mt-5">
                <TrendingUp size={14} className="text-emerald-400" aria-hidden="true" />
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
            <Link key={href} href={href} className="rounded-md border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:border-orange-500 hover:text-[#C2410C] transition">{label}</Link>
          ))}
        </nav>
        <p className="flex items-center gap-2 text-sm text-slate-400 mt-6">
          <Users size={15} className="text-[#FB923C]" aria-hidden="true" />
          Email, téléphone et identifiants d'entreprise ne sont jamais publics.
        </p>
      </section>

      {/* ============ I · FINAL CTA ============ */}
      <section className="container-x pb-20" aria-labelledby="final-h">
        <div className="panel-dark relative overflow-hidden p-8 sm:p-12">
          <div className="absolute inset-0 hero-grid opacity-60" aria-hidden="true" />
          <AuroraField />
          <div className="relative">
            <h2 id="final-h" className="text-[length:var(--text-title)] font-extrabold text-white leading-tight max-w-2xl">{t.final}</h2>
            <p className="mt-3 text-slate-300 max-w-xl">{t.finalSub}</p>
            <p className="flex flex-wrap gap-2 mt-5" aria-hidden="true">
              <span className="float-chip badge badge-accent-dark">7 % commercial</span>
              <span className="float-chip float-chip-d badge badge-accent-dark">3 % Sellink</span>
              <span className="float-chip badge badge-green">15 jours virement</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-9">
              <div className="card-dark p-6">
                <p className="font-extrabold text-lg text-white flex items-center gap-2"><Building2 size={20} className="text-[#FB923C]" />Entreprise</p>
                <p className="text-slate-300 text-sm mt-1.5">Publiez votre première mission et recevez des candidatures de commerciaux indépendants.</p>
                <Link href="/inscription?role=company" className="btn btn-p mt-5">{t.ctaPublish}</Link>
              </div>
              <div className="card-dark p-6">
                <p className="font-extrabold text-lg text-white flex items-center gap-2"><UserRound size={20} className="text-emerald-400" />Commercial</p>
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
