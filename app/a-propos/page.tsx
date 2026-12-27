"use client"; import Link from "next/link"; import { useLocale } from "@/components/ui";
const H={fr:{h:"Réinventer la collaboration commerciale.",s:"Sellink ambitionne de rapprocher les entreprises et les talents commerciaux indépendants au sein d'un écosystème fondé sur les opportunités, la performance et la collaboration.",note:""},
en:{h:"Reinventing commercial collaboration.",s:"Sellink brings businesses and independent sales talent together in an ecosystem built on opportunity, performance and collaboration.",note:"Detailed content below is currently in French."},
ar:{h:"إعادة ابتكار التعاون التجاري.",s:"تجمع Sellink بين الشركات والمواهب التجارية المستقلة في منظومة مبنية على الفرص والأداء والتعاون.",note:"المحتوى المفصل بالفرنسية حاليا."}};
const values:[string,string][]=[["Transparence","Conditions de commission et attentes écrites avant de commencer."],["Collaboration","Entreprises et commerciaux travaillent vers un objectif commercial commun."],["Accessibilité","Des opportunités pour les entreprises comme pour les indépendants, sans frais d'entrée."],["Performance","Le modèle se paie sur des ventes confirmées, pas sur des promesses."],["Confiance","Communication claire, accords documentés et interactions responsables."]];
const eco=["Entreprises","Commerciaux indépendants","Produits et services","Missions commerciales","Clients","Suivi des ventes","Commission partagée"];
export default function Page(){ const {loc}=useLocale(); const t=H[loc];
 return <div className="container-x py-12">
 <section className="hero-bg text-white rounded-[1.75rem] p-8 sm:p-14 relative overflow-hidden">
  <p className="text-emerald-300 font-bold text-xs uppercase tracking-[.18em]">À propos de Sellink</p>
  <h1 className="text-3xl sm:text-5xl font-extrabold mt-3 max-w-3xl">{t.h}</h1>
  <p className="mt-4 text-slate-300 max-w-2xl leading-relaxed">{t.s}</p>
  {t.note&&<p className="mt-3 text-amber-200 text-sm font-semibold">{t.note}</p>}
  <div className="flex flex-wrap gap-3 mt-7"><Link href="/comment-ca-marche" className="btn btn-p">Découvrir comment ça marche</Link>
  <Link href="/inscription" className="btn btn-white">Rejoindre Sellink</Link></div>
  <div className="flex flex-wrap gap-2 mt-10" aria-label="Écosystème Sellink">
   {eco.map((e,i)=><span key={e} className="flex items-center gap-2"><span className="bg-white/10 border border-white/20 rounded-full px-4 py-2 text-sm font-semibold backdrop-blur-sm">{e}</span>{i<eco.length-1&&<span aria-hidden className="text-emerald-300">→</span>}</span>)}
  </div></section>
 <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-10">
  <article className="card p-7"><h2 className="font-extrabold text-xl">Qui sommes-nous ?</h2>
   <p className="text-slate-600 mt-3 leading-relaxed">Sellink est une plateforme qui connecte les entreprises à des commerciaux indépendants afin de faciliter la création de nouvelles opportunités commerciales.</p>
   <p className="text-slate-600 mt-3 leading-relaxed">Notre objectif : un environnement où les entreprises développent leur réseau de vente et où les professionnels accèdent à des opportunités adaptées à leurs compétences.</p></article>
  <article className="card p-7"><h2 className="font-extrabold text-xl">Notre mission</h2>
   <ul className="text-slate-600 mt-3 space-y-2 list-disc ps-5"><li>Rendre les opportunités commerciales plus accessibles.</li>
   <li>Aider les entreprises à trouver des talents commerciaux indépendants pertinents.</li>
   <li>Créer un environnement transparent pour la collaboration commerciale.</li>
   <li>Connecter compétences, produits, services et marchés.</li></ul></article>
  <article className="card p-7"><h2 className="font-extrabold text-xl">Notre vision</h2>
   <p className="text-slate-600 mt-3 leading-relaxed">Construire un écosystème commercial moderne qui facilite la collaboration entre entreprises et talents indépendants, en commençant par le marché marocain.</p></article>
 </section>
 <section className="mt-12"><h2 className="text-2xl font-extrabold">Nos valeurs</h2>
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-5">{values.map(([v,d])=><article key={v} className="card p-5">
   <h3 className="font-bold text-[#A3E635]">{v}</h3><p className="text-sm text-slate-600 mt-2">{d}</p></article>)}</div></section>
 <section className="card p-8 mt-12"><h2 className="text-2xl font-extrabold">Un modèle basé sur la vente confirmée</h2>
  <p className="text-slate-600 mt-3">Inscription gratuite, publication gratuite. L'entreprise paie uniquement après une vente confirmée.</p>
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 text-center">
   <div className="bg-[#F8FAFC] rounded-2xl p-6"><p className="text-4xl font-extrabold text-[#A3E635]">700 MAD</p><p className="font-semibold mt-1">Commercial</p><p className="text-sm text-slate-500">700 MAD sur 10 000 MAD</p></div>
   <div className="bg-[#F8FAFC] rounded-2xl p-6"><p className="text-4xl font-extrabold text-emerald-600">300 MAD</p><p className="font-semibold mt-1">Sellink</p><p className="text-sm text-slate-500">300 MAD sur 10 000 MAD</p></div>
   <div className="bg-[#0E3A34] text-white rounded-2xl p-6"><p className="text-4xl font-extrabold">1 000 MAD</p><p className="font-semibold mt-1">Total sur 10 000 MAD</p><p className="text-sm text-slate-300">Exemple illustratif, selon les conditions de la mission</p></div>
  </div></section>
 <section className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-10">
  <article className="card p-7"><h2 className="font-extrabold text-xl">Pourquoi Sellink ?</h2>
   <ul className="text-slate-600 mt-3 space-y-2 list-disc ps-5">
   <li>Recrutement classique : salaire fixe, coûts et délais avant la première vente.</li>
   <li>Sellink : accès à des commerciaux indépendants, flexibilité géographique, commission liée aux ventes confirmées.</li>
   <li>Cela ne supprime pas les obligations légales éventuelles : chaque partie reste responsable de son statut.</li></ul></article>
  <article className="card p-7"><h2 className="font-extrabold text-xl">Un écosystème pensé pour le marché marocain</h2>
   <p className="text-slate-600 mt-3 leading-relaxed">Entreprises locales, talents commerciaux marocains, villes et régions du Royaume, communication en français et en arabe, téléphone +212 et montants en dirhams (MAD).</p></article>
 </section>
 <section className="rounded-[1.75rem] bg-[#065F46] text-white p-8 sm:p-12 mt-12 text-center">
  <h2 className="text-2xl sm:text-3xl font-extrabold">Faisons grandir les opportunités commerciales ensemble.</h2>
  <div className="flex flex-wrap gap-3 justify-center mt-6">
   <Link href="/inscription?role=company" className="btn btn-white">Je représente une entreprise</Link>
   <Link href="/inscription?role=rep" className="btn btn-ghost">Je suis commercial indépendant</Link></div>
 </section></div>; }
