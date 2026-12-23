"use client"; import { useState } from "react"; import Link from "next/link";
import { useDB, AgentCard, Empty, Pager, Skeleton } from "@/components/ui";
import { matchScore, MATCH_CRITERIA } from "@/lib/match";
const PER=9;
export default function Page(){ const {db,error,retry}=useDB();
 const [q,setQ]=useState(""); const [city,setCity]=useState(""); const [sector,setSector]=useState("");
 const [skill,setSkill]=useState(""); const [lang,setLang]=useState(""); const [avail,setAvail]=useState(""); const [exp,setExp]=useState("");
 const [missionId,setMissionId]=useState(""); const [page,setPage]=useState(1);
 if(!db&&!error) return <div className="max-w-7xl mx-auto px-4 py-10"><div className="listing-hero p-7 sm:p-10"><p className="section-eyebrow">Marketplace de talents</p><h1 className="text-3xl sm:text-4xl font-extrabold mt-2">Agents commerciaux</h1><p className="text-gray-600 mt-2">Trouver le bon agent selon votre secteur et votre zone.</p></div><Skeleton/></div>;
 if(error) return <div className="max-w-3xl mx-auto px-4 py-14"><div className="card p-10 text-center" role="alert">
  <p className="font-semibold">Impossible de charger les agents.</p><button onClick={retry} className="btn btn-p mt-4">Réessayer</button></div></div>;
 const me=db?.users.find(u=>u.id===db.session);
 const all=(db?.users??[]).filter(u=>u.role==="rep");
 const cities=[...new Set(all.map(u=>u.city))]; const sectors=[...new Set(all.map(u=>u.sector))];
 const skills=[...new Set(all.flatMap(u=>u.skills.split(",").map(x=>x.trim()).filter(Boolean)))].sort((a,b)=>a.localeCompare(b));
 const langs=[...new Set(all.flatMap(u=>u.languages.split(",").map(x=>x.trim()).filter(Boolean)))];
 const myMissions=(db?.missions??[]).filter(m=>m.companyId===me?.id);
 const mission=myMissions.find(m=>m.id===missionId);
 const years=(u:typeof all[number])=>parseInt(u.experience)||0;
 const filtered=all.filter(u=>(!city||u.city===city)&&(!sector||u.sector===sector)
  &&(!skill||u.skills.split(",").some(s=>s.trim().toLowerCase()===skill.toLowerCase()))
  &&(!lang||u.languages.toLowerCase().includes(lang.toLowerCase()))
  &&(!avail||(u.availability??"").toLowerCase().includes(avail.toLowerCase()))
  &&(!exp||years(u)>=Number(exp))
  &&(u.name+" "+u.title+" "+u.city+" "+u.sector+" "+u.skills+" "+u.languages).toLowerCase().includes(q.toLowerCase()));
 const scored=filtered.map(u=>({u,...(mission?matchScore(u,mission):{score:undefined,reasons:undefined})}))
  .sort((a,b)=>(b.score??0)-(a.score??0)||a.u.name.localeCompare(b.u.name));
 const pages=Math.max(1,Math.ceil(scored.length/PER)); const cur=Math.min(page,pages);
 const reset=()=>{setQ("");setCity("");setSector("");setSkill("");setLang("");setAvail("");setExp("");setPage(1);};
 return <div className="max-w-7xl mx-auto px-4 py-10">
  <div className="listing-hero p-7 sm:p-10">
   <p className="section-eyebrow">Marketplace de talents</p>
   <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">Agents commerciaux</h1>
   <p className="text-gray-600 mt-2 max-w-2xl">Trouver le bon agent parmi des profils indépendants au Maroc, par ville, secteur, compétences et expérience. {scored.length} profil(s) — les profils « démo » sont des exemples. Email et téléphone ne sont jamais publics.</p>
  </div>
  {me?.role==="company"&&myMissions.length>0&&<div className="card p-5 mt-6 max-w-3xl">
   <label>Comparer les agents à une de vos missions
    <select className="input mt-1" value={missionId} onChange={e=>{setMissionId(e.target.value);setPage(1);}}>
     <option value="">— Choisir une mission —</option>{myMissions.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select></label>
   <p className="text-xs text-gray-500 mt-2">{MATCH_CRITERIA}</p></div>}
  <div className="filter-panel p-4 sm:p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
   <input className="input" placeholder="Nom ou mot-clé…" aria-label="Rechercher un agent" value={q} onChange={e=>{setQ(e.target.value);setPage(1);}}/>
   <select className="input" aria-label="Ville" value={city} onChange={e=>{setCity(e.target.value);setPage(1);}}><option value="">Toutes les villes</option>{cities.map(c=><option key={c}>{c}</option>)}</select>
   <select className="input" aria-label="Secteur" value={sector} onChange={e=>{setSector(e.target.value);setPage(1);}}><option value="">Tous les secteurs</option>{sectors.map(s=><option key={s}>{s}</option>)}</select>
   <select className="input" aria-label="Compétence" value={skill} onChange={e=>{setSkill(e.target.value);setPage(1);}}><option value="">Toutes les compétences</option>{skills.map(s=><option key={s}>{s}</option>)}</select>
   <select className="input" aria-label="Langue" value={lang} onChange={e=>{setLang(e.target.value);setPage(1);}}><option value="">Toutes les langues</option>{langs.map(l=><option key={l}>{l}</option>)}</select>
   <select className="input" aria-label="Disponibilité" value={avail} onChange={e=>{setAvail(e.target.value);setPage(1);}}><option value="">Toute disponibilité</option><option value="disponible">Disponible</option></select>
   <select className="input" aria-label="Expérience minimum" value={exp} onChange={e=>{setExp(e.target.value);setPage(1);}}><option value="">Toute expérience</option><option value="2">2 ans et +</option><option value="5">5 ans et +</option></select>
  </div>
  {(q||city||sector||skill||lang||avail||exp)&&<button onClick={reset} className="btn btn-o !py-1.5 text-sm mt-3">Effacer les filtres</button>}
  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
   {scored.slice((cur-1)*PER,cur*PER).map(({u,score,reasons})=><AgentCard key={u.id} u={u} score={score} reasons={reasons}/>)}
  </div>
  {scored.length===0&&<div className="mt-6"><Empty text="Aucun agent pour ces critères. Élargissez la recherche ou publiez une mission : les agents postuleront." cta="Publier une mission" href="/inscription?role=company"/></div>}
  <Pager page={cur} pages={pages} setPage={setPage}/>
  <div className="card p-6 mt-10 flex flex-wrap justify-between items-center gap-3">
   <div><h2 className="font-extrabold text-lg">Vous êtes agent commercial ?</h2>
   <p className="text-sm text-gray-500">Créez votre profil gratuitement et postulez aux missions qui vous correspondent.</p></div>
   <Link href="/inscription?role=rep" className="btn btn-p">Créer mon profil agent</Link></div>
 </div>; }
