"use client";
import { commission as commissionCalc } from "@/lib/commission";
import Link from "next/link";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Building2, UserRound, Megaphone, Send, BadgeCheck, Percent, ShieldCheck, FileText, Scale, Calculator, ArrowRight, Check, X } from "lucide-react";
import { useLocale } from "@/components/ui";

const fmt=(n:number)=>new Intl.NumberFormat("fr-FR",{maximumFractionDigits:0}).format(n)+" MAD";
export function commission(amount:number){ const c=commissionCalc(Math.max(0,Math.round(amount)||0)); return {amount:c.amount,rep:c.rep,sellink:c.platform,total:c.total}; }

const steps=[
 {icon:Megaphone,t:"01 — L'entreprise publie une mission",d:"Elle crée un compte gratuit, présente son produit ou service, la ville ou la zone visée, le client cible et les conditions de commission. La publication est gratuite. Plus la mission est précise, plus les candidatures sont pertinentes."},
 {icon:Send,t:"02 — Les commerciaux postulent",d:"Les commerciaux indépendants filtrent les missions par ville et secteur, lisent les conditions, puis postulent. L'entreprise compare les profils et choisit avec qui elle veut travailler. Aucun salaire fixe n'est engagé."},
 {icon:BadgeCheck,t:"03 — La vente est réalisée et confirmée",d:"Le commercial vend selon les conditions de la mission, puis déclare la vente avec une preuve (facture, bon de commande ou preuve de paiement). L'entreprise confirme ou refuse avec un motif, sous 7 jours."},
 {icon:Percent,t:"04 — La commission est calculée",d:"Sur le montant confirmé : partagée entre le commercial et Sellink, soit commission totale, payés par l'entreprise. Le prix payé par le client ne change pas, sauf si la mission le précise. Pas de vente confirmée, pas de commission."},
];
const journeys=[
 {icon:Building2,role:"company",title:"Pour les entreprises",head:"Développez vos ventes sans recruter une équipe commerciale permanente.",items:["Créez un compte gratuit","Complétez le profil de votre entreprise","Publiez votre première mission","Définissez commission et conditions","Recevez des candidatures","Choisissez vos commerciaux","Suivez les ventes déclarées","Confirmez les transactions"],benefits:["Pas de salaire fixe avant la première vente","Accès à des commerciaux indépendants","Expansion géographique sans ouvrir de poste","Réseau flexible, selon vos besoins","Coût lié au résultat confirmé"],cta:"Créer mon compte entreprise"},
 {icon:UserRound,role:"rep",title:"Pour les commerciaux indépendants",head:"Transformez vos compétences commerciales en opportunités.",items:["Créez un compte gratuit","Construisez votre profil professionnel","Découvrez les missions disponibles","Postulez aux missions adaptées","Soyez sélectionné par les entreprises","Présentez produits et services","Générez des ventes confirmées","Recevez votre commission selon les conditions convenues"],benefits:["Plusieurs missions, plusieurs secteurs","Travaillez avec différentes entreprises","Choisissez vos villes et votre rythme","Conditions de commission annoncées avant de postuler","Historique de ventes suivi sur la plateforme"],cta:"Créer mon compte commercial"},
];
const lifecycle:[string,string,boolean][]=[
 ["Mission créée","L'entreprise décrit produit, zone et conditions.",true],
 ["Mission publiée","Elle devient visible par les commerciaux.",true],
 ["Candidatures reçues","Les commerciaux postulent avec un message.",true],
 ["Commercial sélectionné","L'entreprise accepte la candidature choisie.",true],
 ["Activité commerciale","Prospection et vente sur le terrain ou en ligne.",true],
 ["Vente déclarée","Le commercial enregistre la vente avec une preuve.",true],
 ["Vente confirmée","L'entreprise confirme sous 7 jours, ou refuse avec motif.",true],
 ["Commission calculée","commission partagée, sur le montant confirmé.",true],
 ["Paiement","Virement par l'entreprise sous 15 jours après confirmation. Sellink ne détient pas les fonds.",false],
];
const trust:[LucideIcon,string,string][]=[
 [FileText,"Conditions écrites avant de commencer","Chaque mission affiche produit, zone, client cible et commission. Les deux parties savent à quoi s'attendre avant la première visite."],
 [BadgeCheck,"Preuve de vente","Le commercial déclare chaque vente avec facture, bon de commande ou preuve de paiement. L'entreprise confirme ou refuse avec un motif."],
 [ShieldCheck,"Vente confirmée, définie clairement","Le client a payé l'entreprise — ou, en B2B, a signé la commande et versé le premier paiement prévu par la mission — et l'entreprise confirme sur Sellink."],
 [Scale,"Désaccords traités avec preuves","Sans réponse 7 jours après la preuve, le dossier passe en revue de litige, sans confirmation automatique. Sellink médie sous 10 jours ouvrés et enregistre la décision."],
];
const faq:[string,string][]=[
 ["L'inscription sur Sellink est-elle gratuite ?","Oui, pour les entreprises comme pour les commerciaux. Aucun frais d'inscription."],
 ["La publication des missions est-elle gratuite ?","Oui. Publier une mission ne coûte rien."],
 ["Comment fonctionne la commission ?","Elle s'applique uniquement sur une vente confirmée, hors frais de livraison et taxes sauf mention contraire dans la mission. L'entreprise paie commission totale : partagée entre le commercial et Sellink. Le prix pour le client ne change pas."],
 ["Pourquoi le commercial reçoit-il votre part ?","C'est sa rémunération pour la prospection et la vente réalisée. Le taux est annoncé dans la mission avant qu'il postule."],
 ["Pourquoi Sellink prend-elle la part Sellink ?","Pour la plateforme, la mise en relation, le suivi des ventes et la médiation en cas de désaccord."],
 ["Quand une vente est-elle considérée comme confirmée ?","Quand le client a payé l'entreprise — ou signé la commande avec premier paiement en B2B, selon la mission — et que l'entreprise confirme sur Sellink, sous 7 jours après la déclaration avec preuve."],
 ["Comment une entreprise choisit-elle un commercial ?","Elle compare les profils et les candidatures reçues sur sa mission, échange par messagerie, puis accepte le ou les profils retenus."],
 ["Un commercial peut-il postuler à plusieurs missions ?","Oui, sans limite annoncée, tant qu'il peut réellement assurer chaque mission acceptée."],
 ["Peut-on travailler avec plusieurs entreprises ?","Oui. C'est le principe du statut indépendant, sauf exclusivité écrite dans une mission précise."],
 ["Existe-t-il un contrat entre les deux parties ?","Les conditions de la mission sont écrites sur la plateforme. Un accord écrit entre les parties est recommandé ; sa forme juridique définitive reste à valider avec un conseil au Maroc — Sellink ne certifie pas de conformité légale."],
 ["Comment sont traités les désaccords sur une vente ?","Chaque partie fournit ses preuves. Sellink médie sous 10 jours ouvrés et enregistre la décision. Une fraude avérée entraîne la suspension du compte."],
 ["Comment fonctionne le paiement des commissions ?","L'entreprise paie par virement, sous 15 jours après confirmation : partagée entre le commercial et Sellink. Sellink ne détient pas les fonds et ne propose pas de séquestre tant qu'un prestataire de paiement n'est pas validé."],
 ["Que se passe-t-il si le client annule ou retourne le produit ?","Annulation ou retour sous 14 jours après confirmation : la commission est annulée ou déduite du paiement suivant. Au-delà, le cas est traité en litige, preuves à l'appui."],
 ["Quels secteurs sont disponibles ?","Tous les secteurs de vente peuvent publier une mission : cosmétiques, e-commerce, télécoms, immobilier, agroalimentaire, éducation et autres."],
 ["Sellink est-elle disponible partout au Maroc, et comment contacter l'équipe ?","Oui, l'inscription est ouverte dans toutes les villes du Maroc. Pour nous écrire, passez par la page Contact."],
];
const T={
 fr:{hero:"Une nouvelle façon de développer vos ventes.",sub:"Sellink connecte les entreprises aux commerciaux indépendants pour transformer les opportunités commerciales en ventes réelles.",note:"Publiez vos missions gratuitement. Trouvez les bons profils. Ne payez une commission qu'après une vente confirmée.",co:"Je suis une entreprise",rep:"Je suis commercial",calc:"Combien pouvez-vous gagner avec Sellink ?",calcD:"Montant d'une vente confirmée, en dirhams. Exemple illustratif, pas un revenu garanti.",sale:"Vente confirmée",total:"Commission totale ",life:"Le parcours d'une mission",now:"Actuel",planned:"Selon accord",trust:"Confiance et transparence",why:"Pourquoi Sellink ?",faq:"Questions fréquentes",final:"Votre prochaine opportunité commerciale commence ici.",finalD:"Rejoignez Sellink et découvrez une nouvelle manière de développer votre activité commerciale."},
 en:{hero:"A new way to grow your sales.",sub:"Sellink connects companies with independent sales representatives to turn commercial opportunities into real sales.",note:"Publish missions for free. Find the right profiles. Pay commission only after a confirmed sale.",co:"I am a company",rep:"I am a sales rep",calc:"How much can you earn with Sellink?",calcD:"Confirmed sale amount in dirhams. Illustrative example, not guaranteed income.",sale:"Confirmed sale",total:"Total commission ",life:"The life of a mission",now:"Current",planned:"By agreement",trust:"Trust and transparency",why:"Why Sellink?",faq:"Frequently asked questions",final:"Your next commercial opportunity starts here.",finalD:"Join Sellink and discover a new way to grow your commercial activity."},
 ar:{hero:"طريقة جديدة لتطوير مبيعاتك.",sub:"تربط Sellink الشركات بالمندوبين التجاريين المستقلين لتحويل الفرص التجارية إلى مبيعات حقيقية.",note:"انشر مهامك مجانًا. اعثر على الملفات المناسبة. ادفع العمولة فقط بعد بيع مؤكد.",co:"أنا شركة",rep:"أنا مندوب تجاري",calc:"كم يمكنك أن تربح مع Sellink؟",calcD:"مبلغ بيع مؤكد بالدرهم. مثال توضيحي، وليس دخلًا مضمونًا.",sale:"بيع مؤكد",total:"العمولة الإجمالية ",life:"مسار المهمة",now:"حالي",planned:"حسب الاتفاق",trust:"الثقة والشفافية",why:"لماذا Sellink؟",faq:"الأسئلة الشائعة",final:"فرصتك التجارية القادمة تبدأ هنا.",finalD:"انضم إلى Sellink واكتشف طريقة جديدة لتطوير نشاطك التجاري."},
} as const;

export default function HowItWorks(){
 const {loc}=useLocale(); const t=T[loc];
 const [amount,setAmount]=useState(10000); const c=commission(amount);
 return <div className="overflow-x-hidden">
  <section className="bg-[#0E3A34] text-white"><div className="container-x py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
   <div><p className="text-emerald-600 font-bold text-sm">Vendez plus. Recrutez zéro.</p>
    <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight mt-3">{t.hero}</h1>
    <p className="text-slate-300 mt-5 text-lg">{t.sub}</p><p className="text-slate-300 mt-3">{t.note}</p>
    <div className="flex flex-wrap gap-3 mt-8">
     <Link href="/inscription?role=company" className="btn btn-p">{t.co}<ArrowRight className="w-4 h-4 rtl:rotate-180"/></Link>
     <Link href="/inscription?role=rep" className="btn bg-white text-[#0E3A34] hover:bg-slate-100">{t.rep}<ArrowRight className="w-4 h-4 rtl:rotate-180"/></Link></div>
    <p className="text-sm text-slate-500 mt-5">Inscription gratuite · Publication gratuite · commission seulement après vente confirmée</p>
    <Link href="/paiement" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#BEF264] hover:text-white mt-2 underline underline-offset-4">Voir le détail du paiement et des commissions <ArrowRight className="w-4 h-4"/></Link></div>
   <div className="card !bg-white/5 !border-white/10 p-6" aria-hidden="true">
    <div className="grid grid-cols-3 gap-3 text-center text-sm">
     <div className="rounded-2xl bg-white/10 p-4"><Building2 className="mx-auto w-8 h-8 text-[#BEF264]"/><p className="mt-2 font-semibold">Entreprise</p><p className="text-slate-500 text-xs">publie une mission</p></div>
     <div className="rounded-2xl bg-[#065F46] p-4"><Percent className="mx-auto w-8 h-8"/><p className="mt-2 font-extrabold">Sellink</p><p className="text-blue-100 text-xs">vente confirmée</p></div>
     <div className="rounded-2xl bg-white/10 p-4"><UserRound className="mx-auto w-8 h-8 text-emerald-600"/><p className="mt-2 font-semibold">Commercial</p><p className="text-slate-500 text-xs">vend et déclare</p></div></div>
    <div className="mt-4 rounded-2xl bg-white text-[#0E3A34] p-4 flex flex-wrap justify-between gap-2 text-sm font-semibold"><span>Vente confirmée : 10 000 MAD</span><span className="text-[#059669]">Commercial 700 MAD</span><span className="text-[#A3E635]">Sellink 300 MAD</span></div>
   </div></div></section>

  <section className="container-x py-16"><h2 className="text-3xl font-extrabold">Comment ça marche, en quatre étapes</h2>
   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">{steps.map(s=><article key={s.t} className="card p-6 hover:border-[#A3E635] transition"><s.icon className="w-8 h-8 text-[#A3E635]"/><h3 className="font-bold mt-4">{s.t}</h3><p className="text-sm text-slate-600 mt-2 leading-relaxed">{s.d}</p></article>)}</div></section>

  <section className="bg-white border-y border-slate-200"><div className="container-x py-16 grid grid-cols-1 lg:grid-cols-2 gap-6">
   {journeys.map(j=><article key={j.role} className="card p-7"><j.icon className="w-9 h-9 text-[#A3E635]"/><p className="text-sm font-bold text-[#A3E635] mt-3">{j.title}</p>
    <h2 className="text-2xl font-extrabold mt-1">{j.head}</h2>
    <ol className="mt-5 space-y-2 text-sm text-slate-700">{j.items.map((x,i)=><li key={x} className="flex gap-3"><span className="w-6 h-6 shrink-0 rounded-full bg-blue-50 text-[#A3E635] grid place-items-center text-xs font-bold">{i+1}</span>{x}</li>)}</ol>
    <ul className="mt-5 space-y-1.5 text-sm text-slate-600">{j.benefits.map(x=><li key={x} className="flex gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"/>{x}</li>)}</ul>
    <Link href={`/inscription?role=${j.role}`} className="btn btn-p mt-6">{j.cta}</Link></article>)}
  </div></section>

  <section className="container-x py-16 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
   <div><Calculator className="w-9 h-9 text-[#A3E635]"/><h2 className="text-3xl font-extrabold mt-3">{t.calc}</h2><p className="text-slate-600 mt-3">{t.calcD}</p>
    <p className="text-slate-600 mt-3 text-sm">Entreprise : vous payez la commission seulement quand la vente est confirmée. Commercial : vous touchez votre part du montant confirmé, selon les conditions de la mission.</p></div>
   <div className="card p-7"><label htmlFor="calc-amount">{t.sale} (MAD)</label>
    <input id="calc-amount" data-testid="calc-input" type="number" min={0} max={10000000} step={100} value={amount}
     onChange={e=>setAmount(Math.min(10000000,Math.max(0,Number(e.target.value)||0)))} className="input mt-2 text-2xl font-extrabold"/>
    <input aria-label={t.sale} type="range" min={0} max={100000} step={500} value={Math.min(amount,100000)} onChange={e=>setAmount(Number(e.target.value))} className="w-full mt-4 accent-[#A3E635]"/>
    <dl className="mt-6 space-y-3 text-sm">
     <div className="flex justify-between"><dt>Commercial </dt><dd data-testid="calc-rep" className="font-extrabold text-[#059669]">{fmt(c.rep)}</dd></div>
     <div className="flex justify-between"><dt>Sellink </dt><dd data-testid="calc-sellink" className="font-extrabold text-[#A3E635]">{fmt(c.sellink)}</dd></div>
     <div className="flex justify-between border-t pt-3"><dt className="font-semibold">{t.total}</dt><dd data-testid="calc-total" className="font-extrabold">{fmt(c.total)}</dd></div></dl></div>
  </section>

  <section className="bg-white border-y border-slate-200"><div className="container-x py-16">
   <h2 className="text-3xl font-extrabold">{t.life}</h2>
   <ol className="mt-8 relative border-s-2 border-slate-200 ms-3 space-y-6">
    {lifecycle.map(([a,b,now],i)=><li key={a} className="ps-8 relative"><span className={`absolute -start-[13px] top-0 w-6 h-6 rounded-full grid place-items-center text-xs font-bold text-white ${now?"bg-[#065F46]":"bg-slate-400"}`}>{i+1}</span>
     <h3 className="font-bold">{a} <span className={`text-xs rounded-full px-2 py-0.5 ms-2 ${now?"bg-emerald-50 text-emerald-700":"bg-slate-100 text-slate-600"}`}>{now?t.now:t.planned}</span></h3>
     <p className="text-sm text-slate-600 mt-1">{b}</p></li>)}
   </ol></div></section>

  <section className="container-x py-16"><h2 className="text-3xl font-extrabold">{t.trust}</h2>
   <p className="text-slate-600 mt-3 max-w-3xl">Règles Sellink v1, modifiables par la plateforme et annoncées dans chaque mission. Elles ne remplacent pas un avis juridique.</p>
   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">{trust.map(([Icon,a,b])=><article key={a} className="card p-6"><Icon className="w-8 h-8 text-emerald-600"/><h3 className="font-bold mt-3">{a}</h3><p className="text-sm text-slate-600 mt-2 leading-relaxed">{b}</p></article>)}</div></section>

  <section className="bg-white border-y border-slate-200"><div className="container-x py-16"><h2 className="text-3xl font-extrabold">{t.why}</h2>
   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
    <div className="card p-6"><h3 className="font-bold">Recrutement traditionnel</h3><ul className="mt-4 space-y-2 text-sm text-slate-600">{["Salaire fixe avant la première vente","Coûts et délais de recrutement","Engagement de long terme","Une seule zone couverte par salarié"].map(x=><li key={x} className="flex gap-2"><X className="w-4 h-4 text-red-500 shrink-0 mt-0.5"/>{x}</li>)}</ul></div>
    <div className="card p-6 !border-[#A3E635]"><h3 className="font-bold">Modèle Sellink</h3><ul className="mt-4 space-y-2 text-sm text-slate-600">{["Inscription et publication gratuites","Commerciaux indépendants, par ville et secteur","Commission seulement après vente confirmée","Vous gardez la confirmation de chaque vente"].map(x=><li key={x} className="flex gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"/>{x}</li>)}</ul></div>
   </div><p className="text-xs text-slate-500 mt-4">Sellink ne supprime pas les obligations légales qui s'appliquent à votre activité ; elle change la façon de trouver et rémunérer des commerciaux indépendants.</p></div></section>

  <section className="container-x py-16"><h2 className="text-3xl font-extrabold">{t.faq}</h2>
   <div className="mt-8 space-y-3">{faq.map(([q,a])=><details key={q} className="card p-5 group"><summary className="font-bold cursor-pointer list-none flex justify-between gap-4">{q}<span aria-hidden="true" className="text-[#A3E635] group-open:rotate-45 transition">+</span></summary><p className="text-sm text-slate-600 mt-3 leading-relaxed">{a}</p></details>)}</div></section>

  <section className="container-x pb-20"><div className="bg-[#0E3A34] text-white rounded-3xl p-8 lg:p-12 text-center">
   <h2 className="text-3xl font-extrabold">{t.final}</h2><p className="text-slate-300 mt-3">{t.finalD}</p>
   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8 text-start">
    <Link href="/inscription?role=company" className="rounded-2xl bg-white/10 hover:bg-white/15 transition p-6"><Building2 className="w-8 h-8 text-[#BEF264]"/><p className="font-bold mt-3">{t.co}</p><p className="text-sm text-slate-300 mt-1">Publiez votre première mission gratuitement.</p></Link>
    <Link href="/inscription?role=rep" className="rounded-2xl bg-white/10 hover:bg-white/15 transition p-6"><UserRound className="w-8 h-8 text-emerald-600"/><p className="font-bold mt-3">{t.rep}</p><p className="text-sm text-slate-300 mt-1">Découvrez les missions qui correspondent à vos compétences.</p></Link>
   </div></div></section>
 </div>;
}
