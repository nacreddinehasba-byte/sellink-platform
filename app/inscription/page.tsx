"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Building2, UserRound, Eye, EyeOff, Check, ArrowLeft, ArrowRight, ShieldCheck, BadgePercent, Users } from "lucide-react";
import { useDB, useLocale } from "@/components/ui";
import { MOROCCAN_CITIES, type Role } from "@/lib/store";
import { OAuthButtons } from "@/components/oauth-buttons";
const SECTORS=["E-commerce","Technologie","Télécommunications","Immobilier","Automobile","Mode","Cosmétiques","Agroalimentaire","Agriculture","Éducation","Finance","Santé","Tourisme","Commerce de détail","Autre"];
const SKILLS=["Prospection","Négociation","Closing","Relation client","Génération de leads","Vente B2B","Vente B2C","Télémarketing","Vente terrain","Vente digitale","Fidélisation"];
const LANGS=["Arabe","Darija","Français","Anglais","Amazigh","Espagnol","Autre"];
const EXP=["Débutant","Moins d'1 an","1–3 ans","3–5 ans","Plus de 5 ans"];
const T={
 fr:{headline:"Construisez votre avenir commercial avec Sellink.",sub:"La marketplace marocaine qui connecte entreprises et commerciaux indépendants.",free:"Inscription gratuite. Commission de 10% uniquement après une vente confirmée.",b1:"Trouvez des commerciaux indépendants",b2:"Publiez des missions commerciales",b3:"Payez seulement après une vente confirmée",co:"Je suis une entreprise",coD:"Développez votre réseau commercial et trouvez des commerciaux indépendants pour vendre vos produits.",rep:"Je suis commercial indépendant",repD:"Découvrez des opportunités commerciales, représentez des entreprises et générez des revenus grâce à vos compétences.",next:"Continuer",back:"Retour",login:"Déjà un compte ? Se connecter",step:"Étape",of:"sur",review:"Vérifiez vos informations",terms:"J'accepte les conditions d'utilisation et la politique de confidentialité.",marketing:"Je souhaite recevoir les nouveautés Sellink (optionnel).",createCo:"Créer mon compte entreprise",createRep:"Créer mon compte commercial",welcomeCo:"Bienvenue sur Sellink !",welcomeCoD:"Votre espace entreprise est prêt à être configuré.",welcomeRep:"Bienvenue dans l'écosystème Sellink !",welcomeRepD:"Votre profil commercial est créé. Découvrez les opportunités qui correspondent à vos compétences.",verify:"Vérification email : le fournisseur d'envoi n'est pas encore configuré, aucun email n'a été envoyé. Votre compte n'est pas marqué comme vérifié.",goCo:"Accéder à mon espace entreprise",goRep:"Découvrir les missions"},
 en:{headline:"Build your commercial future with Sellink.",sub:"The Moroccan marketplace connecting companies with independent sales representatives.",free:"Free registration. 10% commission only after a confirmed sale.",b1:"Find independent sales representatives",b2:"Publish commercial missions",b3:"Pay only after a confirmed sale",co:"I am a company",coD:"Grow your sales network and find independent representatives to sell your products.",rep:"I am an independent sales rep",repD:"Discover commercial opportunities, represent companies and earn from your skills.",next:"Continue",back:"Back",login:"Already have an account? Log in",step:"Step",of:"of",review:"Review your information",terms:"I accept the terms of use and privacy policy.",marketing:"I want Sellink news (optional).",createCo:"Create my company account",createRep:"Create my rep account",welcomeCo:"Welcome to Sellink!",welcomeCoD:"Your company space is ready to configure.",welcomeRep:"Welcome to the Sellink ecosystem!",welcomeRepD:"Your profile is created. Discover opportunities matching your skills.",verify:"Email verification: the sending provider is not configured yet, no email was sent. Your account is not marked verified.",goCo:"Go to my company space",goRep:"Discover missions"},
 ar:{headline:"ابنِ مستقبلك التجاري مع Sellink.",sub:"السوق المغربية التي تربط الشركات بالمندوبين التجاريين المستقلين.",free:"التسجيل مجاني. عمولة 10% فقط بعد بيع مؤكد.",b1:"ابحث عن مندوبين تجاريين مستقلين",b2:"انشر مهام تجارية",b3:"ادفع فقط بعد بيع مؤكد",co:"أنا شركة",coD:"طوّر شبكتك التجارية وابحث عن مندوبين مستقلين لبيع منتجاتك.",rep:"أنا مندوب تجاري مستقل",repD:"اكتشف فرصًا تجارية ومثّل شركات وحقق دخلًا بمهاراتك.",next:"متابعة",back:"رجوع",login:"لديك حساب؟ تسجيل الدخول",step:"الخطوة",of:"من",review:"تحقق من معلوماتك",terms:"أوافق على شروط الاستخدام وسياسة الخصوصية.",marketing:"أرغب في تلقي مستجدات Sellink (اختياري).",createCo:"إنشاء حساب شركتي",createRep:"إنشاء حسابي التجاري",welcomeCo:"مرحبًا بك في Sellink!",welcomeCoD:"فضاء شركتك جاهز للإعداد.",welcomeRep:"مرحبًا بك في منظومة Sellink!",welcomeRepD:"تم إنشاء ملفك. اكتشف الفرص المناسبة لمهاراتك.",verify:"التحقق من البريد: مزود الإرسال غير مهيأ بعد، لم يتم إرسال أي بريد. حسابك غير موثّق.",goCo:"الذهاب إلى فضاء شركتي",goRep:"اكتشف المهام"},
} as const;
type F=Record<string,string|string[]|boolean>;
const init:F={name:"",firstName:"",lastName:"",email:"",phone:"",city:"Casablanca",sector:"",website:"",contactFirst:"",contactLast:"",position:"",bio:"",products:"",targetCustomers:"",targetCities:[],preferredProfiles:"",title:"",experience:"",skills:[],languages:["Darija","Français"],industries:[],prefCities:[],workMode:"Hybride",availability:"Flexible",marketing:false};
function Field({label,children}:{label:string;children:React.ReactNode}){return <div><label className="block mb-1">{label}{children}</label></div>;}
function Chips({options,value,onChange,label}:{options:string[];value:string[];onChange:(v:string[])=>void;label:string}){
 return <fieldset><legend className="text-sm font-semibold text-slate-700 mb-2">{label}</legend><div className="flex flex-wrap gap-2">
 {options.map(o=>{const on=value.includes(o);return <button type="button" key={o} aria-pressed={on} onClick={()=>onChange(on?value.filter(x=>x!==o):[...value,o])} className={`rounded-full border px-3 py-1.5 text-sm transition max-w-full whitespace-normal break-words text-start ${on?"bg-[#C2410C] text-white border-[#FB923C]":"bg-white hover:border-[#FB923C]"}`}>{o}</button>;})}
 </div></fieldset>;}
export default function Page(){
 const {auth}=useDB(); const {loc}=useLocale(); const t=T[loc];
 const [role,setRole]=useState<Role|null>(null); const [step,setStep]=useState(0);
 const [f,setF]=useState<F>(init); const [pw,setPw]=useState(""); const [pw2,setPw2]=useState("");
 const [show,setShow]=useState(false); const [err,setErr]=useState(""); const [busy,setBusy]=useState(false);
 const [done,setDone]=useState(false); const [terms,setTerms]=useState(false); const [touched,setTouched]=useState(false);
 const total=role==="company"?5:6;
 useEffect(()=>{try{const s=localStorage.getItem("sellink-signup");if(s){const d=JSON.parse(s);if(d.f)setF({...init,...d.f});if(d.role)setRole(d.role);if(typeof d.step==="number")setStep(d.step);}const r=new URLSearchParams(location.search).get("role");if(r==="company"||r==="rep"){setRole(r);setStep(0);}}catch{}},[]);
 useEffect(()=>{try{localStorage.setItem("sellink-signup",JSON.stringify({role,step,f}));}catch{}},[role,step,f]);
 const set=(k:string,v:string|string[]|boolean)=>setF(p=>({...p,[k]:v}));
 const s=(k:string)=>String(f[k]??""); const arr=(k:string)=>(f[k] as string[])??[];
 const strength=useMemo(()=>{let n=0;if(pw.length>=8)n++;if(pw.length>=12)n++;if(/[A-Z]/.test(pw)&&/[a-z]/.test(pw))n++;if(/\d/.test(pw))n++;if(/[^A-Za-z0-9]/.test(pw))n++;return n;},[pw]);
 const emailOk=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s("email"));
 const phoneOk=s("phone")===""||/^(\+212|0)([5-7]\d{8})$/.test(s("phone").replace(/[\s-]/g,""));
 function stepError():string{
  if(!role)return "";
  if(role==="company"){
   if(step===0){if(s("name").trim().length<2)return "Nom de l'entreprise requis.";if(!emailOk)return "Email invalide.";if(!phoneOk)return "Téléphone marocain invalide (+212…).";if(!s("sector"))return "Choisissez un secteur.";}
   if(step===1&&(!s("contactFirst")||!s("contactLast")))return "Nom du contact requis.";
   if(step===3){if(pw.length<8)return "Mot de passe : 8 caractères minimum.";if(pw!==pw2)return "Les mots de passe ne correspondent pas.";}
  }else{
   if(step===0){if(!s("firstName")||!s("lastName"))return "Prénom et nom requis.";if(!emailOk)return "Email invalide.";if(!phoneOk)return "Téléphone marocain invalide (+212…).";}
   if(step===1){if(!s("title"))return "Titre professionnel requis.";if(!s("experience"))return "Choisissez votre expérience.";}
   if(step===4){if(pw.length<8)return "Mot de passe : 8 caractères minimum.";if(pw!==pw2)return "Les mots de passe ne correspondent pas.";}
  } return "";}
 async function submit(){
  if(!terms){setErr(t.terms);return;} setBusy(true); setErr("");
  const name=role==="company"?s("name"):`${s("firstName")} ${s("lastName")}`.trim();
  const x=await auth("/api/auth/register",{role,name,email:s("email"),password:pw,city:s("city"),
   sector:role==="company"?s("sector"):(arr("industries").join(", ")||"Commerce"),bio:s("bio"),
   skills:arr("skills").join(", "),languages:arr("languages").join(", "),experience:s("experience"),
   phone:s("phone").replace(/[\s-]/g,""),contactName:`${s("contactFirst")} ${s("contactLast")}`.trim(),
   position:s("position"),website:s("website"),products:s("products"),targetCustomers:s("targetCustomers"),
   targetCities:arr("targetCities").join(", "),preferredProfiles:s("preferredProfiles"),title:s("title"),
   preferences:[s("workMode"),s("availability"),arr("prefCities").join("/")].filter(Boolean).join(" · "),
   marketingConsent:!!f.marketing});
  setBusy(false); if(x){setErr(x);return;}
  try{localStorage.removeItem("sellink-signup");}catch{} setDone(true);}
 const input=(k:string,props:React.InputHTMLAttributes<HTMLInputElement>={})=><input className="input mt-1" value={s(k)} onChange={e=>set(k,e.target.value)} {...props}/>;
 const citySelect=(k:string)=><><input className="input mt-1" list="villes-ma" value={s(k)} onChange={e=>set(k,e.target.value)} aria-label="Ville"/><datalist id="villes-ma">{MOROCCAN_CITIES.map(c=><option key={c} value={c}/>)}</datalist></>;
 const passwordStep=<div className="grid gap-4">
  <Field label="Mot de passe *"><span className="relative block"><input className="input mt-1 pe-11" type={show?"text":"password"} value={pw} onChange={e=>setPw(e.target.value)} autoComplete="new-password"/>
  <button type="button" aria-label={show?"Masquer le mot de passe":"Afficher le mot de passe"} onClick={()=>setShow(!show)} className="absolute end-1 top-1/2 -translate-y-1/2 w-10 h-10 grid place-items-center rounded-xl text-slate-400 hover:text-white">{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></span></Field>
  <div aria-label={`Force du mot de passe ${strength} sur 5`} className="flex gap-1">{[1,2,3,4,5].map(i=><span key={i} className={`h-1.5 flex-1 rounded ${i<=strength?(strength<3?"bg-amber-500":"bg-emerald-500"):"bg-slate-200"}`}/>)}</div>
  <p className="text-xs text-slate-500">8 caractères minimum. Lettres, chiffres et symbole renforcent le mot de passe.</p>
  <Field label="Confirmer le mot de passe *"><input className="input mt-1" type={show?"text":"password"} value={pw2} onChange={e=>setPw2(e.target.value)} autoComplete="new-password"/></Field></div>;
 const reviewRows:[string,string][]=role==="company"
  ?[["Entreprise",s("name")],["Email",s("email")],["Téléphone",s("phone")],["Ville",s("city")],["Secteur",s("sector")],["Contact",`${s("contactFirst")} ${s("contactLast")}`],["Produits / services",s("products")]]
  :[["Nom",`${s("firstName")} ${s("lastName")}`],["Email",s("email")],["Téléphone",s("phone")],["Ville",s("city")],["Titre",s("title")],["Expérience",s("experience")],["Compétences",arr("skills").join(", ")],["Langues",arr("languages").join(", ")]];
 const review=<div className="grid gap-4">
  <dl className="divide-y divide-slate-100">{reviewRows.filter(([,v])=>v.trim()).map(([k,v])=><div key={k} className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 py-2 text-sm min-w-0"><dt className="text-slate-500 shrink-0">{k}</dt><dd className="font-medium text-end break-all min-w-0">{v}</dd></div>)}</dl>
  <label className="flex gap-2 text-sm font-normal"><input type="checkbox" checked={terms} onChange={e=>setTerms(e.target.checked)}/>{t.terms}</label>
  <p className="text-xs text-slate-500"><Link className="underline" href="/conditions">Conditions</Link> · <Link className="underline" href="/confidentialite">Confidentialité</Link></p>
  <label className="flex gap-2 text-sm font-normal"><input type="checkbox" checked={!!f.marketing} onChange={e=>set("marketing",e.target.checked)}/>{t.marketing}</label></div>;
 function stepBody(){
  if(!role)return <div className="grid gap-4" role="radiogroup" aria-label="Type de compte">
   {([["company",t.co,t.coD,Building2],["rep",t.rep,t.repD,UserRound]] as const).map(([r,title,desc,Icon])=>
   <button key={r} role="radio" aria-checked={false} onClick={()=>{setRole(r);setStep(0);}} className="text-start border border-slate-200 rounded-2xl p-5 hover:border-[#FB923C] hover:shadow-md hover:-translate-y-0.5 transition bg-white">
    <Icon className="text-[#FB923C]" size={26}/><span className="block font-bold text-lg mt-2">{title}</span><span className="block text-sm text-slate-600 mt-1">{desc}</span></button>)}</div>;
  if(role==="company"){
   if(step===0)return <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <Field label="Nom de l'entreprise *">{input("name",{autoComplete:"organization"})}</Field>
    <Field label="Email entreprise *">{input("email",{type:"email",autoComplete:"email"})}</Field>
    <Field label="Téléphone (+212)">{input("phone",{placeholder:"+212612345678",autoComplete:"tel"})}</Field>
    <Field label="Ville">{citySelect("city")}</Field>
    <Field label="Secteur *"><select className="input mt-1" value={s("sector")} onChange={e=>set("sector",e.target.value)}><option value="">Choisir…</option>{SECTORS.map(x=><option key={x}>{x}</option>)}</select></Field>
    <Field label="Site web (optionnel)">{input("website",{placeholder:"https://…"})}</Field></div>;
   if(step===1)return <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <Field label="Prénom du contact *">{input("contactFirst")}</Field><Field label="Nom du contact *">{input("contactLast")}</Field>
    <Field label="Fonction">{input("position",{placeholder:"Directeur commercial…"})}</Field></div>;
   if(step===2)return <div className="grid gap-4">
    <Field label="Description de l'entreprise"><textarea className="input mt-1" rows={3} value={s("bio")} onChange={e=>set("bio",e.target.value)}/></Field>
    <Field label="Produits ou services">{input("products")}</Field><Field label="Clients cibles">{input("targetCustomers")}</Field>
    <Chips label="Villes / régions cibles" options={MOROCCAN_CITIES.slice(0,12)} value={arr("targetCities")} onChange={v=>set("targetCities",v)}/>
    <Field label="Profils commerciaux recherchés">{input("preferredProfiles")}</Field></div>;
   if(step===3)return passwordStep; return review;}
  if(step===0)return <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
   <Field label="Prénom *">{input("firstName",{autoComplete:"given-name"})}</Field><Field label="Nom *">{input("lastName",{autoComplete:"family-name"})}</Field>
   <Field label="Email *">{input("email",{type:"email",autoComplete:"email"})}</Field>
   <Field label="Téléphone (+212)">{input("phone",{placeholder:"+212612345678",autoComplete:"tel"})}</Field>
   <Field label="Ville">{citySelect("city")}</Field></div>;
  if(step===1)return <div className="grid gap-4">
   <Field label="Titre professionnel *">{input("title",{placeholder:"Commercial terrain B2B…"})}</Field>
   <Field label="Expérience commerciale *"><select className="input mt-1" value={s("experience")} onChange={e=>set("experience",e.target.value)}><option value="">Choisir…</option>{EXP.map(x=><option key={x}>{x}</option>)}</select></Field>
   <Chips label="Secteurs préférés" options={SECTORS} value={arr("industries")} onChange={v=>set("industries",v)}/>
   <Field label="Présentation courte"><textarea className="input mt-1" rows={3} value={s("bio")} onChange={e=>set("bio",e.target.value)}/></Field></div>;
  if(step===2)return <div className="grid gap-5">
   <Chips label="Compétences commerciales" options={SKILLS} value={arr("skills")} onChange={v=>set("skills",v)}/>
   <Chips label="Langues" options={LANGS} value={arr("languages")} onChange={v=>set("languages",v)}/></div>;
  if(step===3)return <div className="grid gap-5">
   <Chips label="Villes préférées" options={MOROCCAN_CITIES.slice(0,12)} value={arr("prefCities")} onChange={v=>set("prefCities",v)}/>
   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <Field label="Mode de travail"><select className="input mt-1" value={s("workMode")} onChange={e=>set("workMode",e.target.value)}>{["Terrain","Remote","Hybride"].map(x=><option key={x}>{x}</option>)}</select></Field>
    <Field label="Disponibilité"><select className="input mt-1" value={s("availability")} onChange={e=>set("availability",e.target.value)}>{["Temps plein","Temps partiel","Flexible"].map(x=><option key={x}>{x}</option>)}</select></Field></div></div>;
  if(step===4)return passwordStep; return review;}
 if(done)return <div className="max-w-xl mx-auto px-4 py-10 sm:py-16"><div className="card auth-card p-5 sm:p-8 text-center">
  <span className="mx-auto w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 grid place-items-center"><Check size={28}/></span>
  <h1 className="text-2xl font-extrabold mt-4">{role==="company"?t.welcomeCo:t.welcomeRep}</h1>
  <p className="text-slate-600 mt-2">{role==="company"?t.welcomeCoD:t.welcomeRepD}</p>
  <p className="text-sm bg-amber-50 border border-amber-200 rounded-xl p-3 mt-5 text-start">{t.verify}</p>
  <div className="auth-actions justify-center">
   <Link href={role==="company"?"/dashboard":"/missions"} className="btn btn-p">{role==="company"?t.goCo:t.goRep}</Link>
   <Link href="/parametres" className="btn btn-o">Compléter mon profil</Link></div></div></div>;
 return <div className="container-x pt-6 pb-28 sm:pt-8 lg:py-12 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-6 sm:gap-8 items-stretch min-w-0">
  <aside className="hidden lg:flex flex-col justify-between rounded-[1.75rem] hero-bg text-white p-10 relative overflow-hidden">
   <div><p className="font-extrabold text-2xl">sel<span className="text-[#F97316]">link</span></p>
   <h1 className="text-4xl font-extrabold leading-tight mt-10">{t.headline}</h1><p className="text-blue-100 mt-4">{t.sub}</p>
   <ul className="mt-8 space-y-4 text-sm">
    <li className="flex gap-3"><Users className="text-emerald-300 shrink-0" size={20}/>{t.b1}</li>
    <li className="flex gap-3"><BadgePercent className="text-emerald-300 shrink-0" size={20}/>{t.b2}</li>
    <li className="flex gap-3"><ShieldCheck className="text-emerald-300 shrink-0" size={20}/>{t.b3}</li></ul></div>
   <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mt-10"><p className="font-semibold">{t.free}</p>
   <p className="text-sm text-blue-100 mt-2">7% commercial · 3% Sellink. Une vente confirmée = vente déclarée par le commercial, puis confirmée par l'entreprise.</p></div></aside>
  <section className="card auth-card p-5 sm:p-8 min-w-0" aria-label="Inscription">
   <p className="lg:hidden font-extrabold text-xl mb-4">sel<span className="text-[#F97316]">link</span></p>
   {role&&<div className="mb-6"><div className="flex justify-between text-xs text-slate-500 mb-2"><span>{t.step} {step+1} {t.of} {total}</span><span>{role==="company"?t.co:t.rep}</span></div>
   <div className="h-2 bg-slate-100 rounded-full overflow-hidden" role="progressbar" aria-valuenow={step+1} aria-valuemin={1} aria-valuemax={total}>
   <div className="h-full bg-[#C2410C] rounded-full transition-all motion-reduce:transition-none" style={{width:`${(step+1)/total*100}%`}}/></div></div>}
   <h2 className="text-xl font-extrabold mb-5">{!role?t.free.split(".")[0]+".":step===total-1?t.review:""}</h2>
   {stepBody()}
   {(!role||step===0)&&<OAuthButtons role={role} requireRole/>}
   {touched&&stepError()&&<p role="alert" className="auth-error">{stepError()}</p>}
   {err&&<p role="alert" className="auth-error">{err}</p>}
   {role&&<div className="auth-actions">
    <button type="button" className="btn btn-o" onClick={()=>{setTouched(false);setErr("");if(step===0)setRole(null);else setStep(step-1);}}><ArrowLeft size={16} className="rtl:rotate-180"/>{t.back}</button>
    {step<total-1
     ?<button type="button" className="btn btn-p" onClick={()=>{setTouched(true);if(!stepError()){setTouched(false);setStep(step+1);}}}>{t.next}<ArrowRight size={16} className="rtl:rotate-180"/></button>
     :<button type="button" disabled={busy} className="btn btn-p disabled:opacity-60" onClick={submit}>{busy?"…":role==="company"?t.createCo:t.createRep}</button>}
   </div>}
   <p className="text-sm text-slate-500 mt-6"><Link className="text-[#FB923C] font-semibold" href="/connexion">{t.login}</Link></p>
  </section></div>;
}
