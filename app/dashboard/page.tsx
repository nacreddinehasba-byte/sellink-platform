"use client"; import { useState } from "react"; import Link from "next/link";
import { useDB, Empty, MissionCard, UserCard, Skeleton, StatusBadge, ApplicationTracker } from "@/components/ui";
import { matchScore, MATCH_CRITERIA } from "@/lib/match";
import { profileCompletion } from "@/lib/store";
export default function Page(){ const {db,act}=useDB();
 const [f,setF]=useState({title:"",sector:"",city:"Casablanca",description:"",commissionPayer:"entreprise",mode:"Terrain"});
 const [sale,setSale]=useState({missionId:"",amount:"",clientRef:"",evidence:""});
 const [err,setErr]=useState(""); const [ok,setOk]=useState("");
 if(!db) return <Skeleton/>; const me=db.users.find(u=>u.id===db.session);
 if(!me) return <div className="max-w-md mx-auto px-4 py-14"><Empty text="Connectez-vous pour voir votre tableau de bord." cta="Connexion" href="/connexion"/></div>;
 const run=async(type:string,payload:Record<string,unknown>={},done="")=>{ const x=await act(type,payload);
  if(x){setErr(x);setOk("");return false;} setErr(""); setOk(done); return true; };
 const myMissions=db.missions.filter(m=>m.companyId===me.id);
 const received=db.applications.filter(a=>myMissions.some(m=>m.id===a.missionId));
 const mine=db.applications.filter(a=>a.repId===me.id);
 const accepted=mine.filter(a=>a.status==="acceptée");
 const savedUsers=db.users.filter(u=>db.saved.includes(u.id));
 const unread=db.messages.filter(m=>m.toId===me.id&&!m.read).length;
 const confirmed=db.sales.filter(s=>s.status==="confirmée");
 const payDue=confirmed.filter(s=>s.paymentStatus==="à payer");
 const payDeclared=db.sales.filter(s=>s.paymentStatus==="paiement déclaré");
 const payDone=db.sales.filter(s=>s.paymentStatus==="payée");
 const myShare=(s:typeof db.sales[number])=>me.role==="company"?s.commissionTotal:s.repShare;
 const deadline=(s:typeof db.sales[number])=>new Date(new Date(s.confirmedAt??s.createdAt).getTime()+15*864e5).toISOString().slice(0,10);
 const nextActions:{label:string;href:string}[]=[];
 if(profileCompletion(me)<100) nextActions.push({label:"Compléter votre profil ("+profileCompletion(me)+"%)",href:"/parametres"});
 if(me.role==="company"&&myMissions.length===0) nextActions.push({label:"Publier votre première mission (gratuit)",href:"#publier"});
 if(me.role==="company"&&received.some(a=>a.status==="en attente")) nextActions.push({label:"Répondre aux candidatures en attente",href:"#candidatures"});
 if(me.role==="company"&&db.sales.some(x=>x.status==="déclarée")) nextActions.push({label:"Confirmer ou refuser les ventes déclarées (7 jours)",href:"#ventes"});
 if(me.role==="company"&&payDue.length) nextActions.push({label:"Payer les commissions confirmées sous 15 jours",href:"#paiements"});
 if(me.role==="rep"&&mine.length===0) nextActions.push({label:"Postuler à votre première mission",href:"/missions"});
 if(me.role==="rep"&&accepted.length&&db.sales.length===0) nextActions.push({label:"Déclarer votre première vente avec preuve",href:"#vente"});
 if(me.role==="rep"&&payDeclared.length) nextActions.push({label:"Confirmer la réception du paiement déclaré",href:"#paiements"});
 if(unread>0) nextActions.push({label:"Lire vos messages non lus",href:"/messages"});
 const checklist=me.role==="company"
  ?[["Profil complété",profileCompletion(me)>=80],["Première mission publiée",myMissions.length>0],["Candidature reçue",received.length>0],["Vente confirmée",confirmed.length>0],["Commission payée",payDone.length>0]]
  :[["Profil complété",profileCompletion(me)>=80],["Première candidature",mine.length>0],["Candidature acceptée",accepted.length>0],["Vente déclarée",db.sales.length>0],["Commission reçue",payDone.length>0]];
 const recommended=me.role==="rep"?db.missions.filter(m=>(m.status??"publiée")==="publiée"&&!mine.some(a=>a.missionId===m.id&&a.status!=="retirée"))
  .map(m=>({m,...matchScore(me,m)})).filter(x=>x.score>0).sort((x,y)=>y.score-x.score).slice(0,3):[];
 return <div className="max-w-7xl mx-auto px-4 py-10 grid lg:grid-cols-[220px_1fr] gap-8 items-start">
 <aside className="card p-4 lg:sticky lg:top-24" aria-label="Sections du tableau de bord">
  <p className="font-extrabold">Sell<span className="text-[#2563EB]">ink</span></p>
  <p className="text-xs text-gray-500 mt-0.5">{me.role==="company"?"Espace entreprise":"Espace agent"}</p>
  <nav className="flex lg:flex-col gap-1 mt-4 text-sm font-medium overflow-x-auto">
   {[["#apercu","Aperçu"],["#notifications","Notifications"],...(me.role==="company"?[["#publier","Publier une mission"],["#mes-missions","Mes missions"],["#candidatures","Candidatures reçues"],["/agents","Trouver le bon agent"]]:[["#candidatures","Mes candidatures"],["#vente","Déclarer une vente"],["/missions","Découvrir des missions"]]),["#ventes","Ventes"],["#paiements","Paiements"],["/messages","Messages"],["/parametres","Profil et paramètres"],...(db.admin?[["/admin","Administration"]]:[])].map(([h,label])=>
    <Link key={h+label} href={h} className="px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-[#2563EB] whitespace-nowrap">{label}</Link>)}
  </nav></aside>
 <div id="apercu" className="min-w-0"><h1 className="text-3xl font-extrabold">Bonjour, {me.name}</h1>
 <p className="text-gray-500">{me.role==="company"?"Compte entreprise":"Compte commercial"} · {me.city} · {me.sector}</p>
 <div className="card p-4 mt-4 max-w-xl"><div className="flex justify-between text-sm font-semibold"><span>Profil complété</span><span>{profileCompletion(me)}%</span></div>
 <div className="h-2 bg-gray-100 rounded-full mt-2"><div className="h-2 bg-[#10B981] rounded-full" style={{width:profileCompletion(me)+"%"}}/></div>
 {profileCompletion(me)<100&&<Link href="/parametres" className="text-sm text-[#2563EB] font-semibold mt-2 inline-block">Compléter mon profil</Link>}</div>
 {me.demo&&<p className="card p-4 mt-4 bg-amber-50 border-amber-200 text-sm font-semibold">Compte de démonstration — données d'exemple pour la soutenance, pas de vrais utilisateurs ni de vrais paiements.</p>}
 <div className="grid md:grid-cols-2 gap-4 mt-6">
  <section className="card p-5" aria-label="Prochaines actions"><h2 className="font-extrabold">Prochaines actions</h2>
   {nextActions.length?nextActions.map(a=><Link key={a.label} href={a.href} className="block mt-2 text-sm font-semibold text-[#2563EB] hover:underline">→ {a.label}</Link>)
   :<p className="text-sm text-gray-500 mt-2">Tout est à jour. Parcourez {me.role==="company"?"les agents":"les missions"} pour la suite.</p>}</section>
  <section className="card p-5" aria-label="Parcours de démarrage"><h2 className="font-extrabold">Votre parcours Sellink</h2>
   <ol className="mt-2 space-y-1.5 text-sm">{checklist.map(([label,done])=><li key={label as string} className={done?"text-emerald-700 font-semibold":"text-gray-500"}>{done?"✓":"○"} {label}</li>)}</ol></section>
 </div>
 {err&&<p className="text-red-600 font-semibold mt-3" role="alert">{err}</p>}
 {ok&&<p className="text-emerald-600 font-semibold mt-3">{ok}</p>}
 <div className="grid sm:grid-cols-4 gap-4 mt-6">
  <div className="card p-5"><p className="text-sm text-gray-500">{me.role==="company"?"Missions publiées":"Candidatures"}</p><p className="text-3xl font-extrabold">{me.role==="company"?myMissions.length:mine.length}</p></div>
  <div className="card p-5"><p className="text-sm text-gray-500">Candidatures {me.role==="company"?"reçues":"acceptées"}</p><p className="text-3xl font-extrabold">{me.role==="company"?received.length:accepted.length}</p></div>
  <div className="card p-5"><p className="text-sm text-gray-500">Messages non lus</p><p className="text-3xl font-extrabold">{unread}</p></div>
  <div className="card p-5"><p className="text-sm text-gray-500">{me.role==="company"?"Commissions dues (10%)":"Commissions gagnées (7%)"}</p>
   <p className="text-3xl font-extrabold">{confirmed.reduce((s,x)=>s+(me.role==="company"?x.commissionTotal:x.repShare),0)} DH</p></div></div>

 <section id="notifications" className="card p-6 mt-8"><div className="flex justify-between items-center gap-3 flex-wrap">
  <h2 className="font-extrabold text-xl">Notifications</h2>
  {db.notifications.some(n=>!n.read)&&<button className="btn btn-o !py-1.5 text-sm" onClick={()=>run("markNotificationsRead")}>Tout marquer comme lu</button>}</div>
  <div className="space-y-2 mt-4">{db.notifications.slice(0,10).map(n=>
   <Link key={n.id} href={n.link} className={`block rounded-xl px-4 py-3 text-sm ${n.read?"bg-gray-50 text-gray-600":"bg-blue-50 font-semibold"}`}>{n.text}</Link>)}
  {db.notifications.length===0&&<p className="text-gray-500 text-sm">Aucune notification pour le moment.</p>}</div></section>

 {me.role==="company"&&<><section id="publier" className="card p-6 mt-8"><h2 className="font-extrabold text-xl">Publier une mission</h2>
  <form className="grid sm:grid-cols-2 gap-4 mt-4" onSubmit={async e=>{e.preventDefault();
   if(await run("publishMission",f,"Mission publiée.")) setF({title:"",sector:"",city:"Casablanca",description:"",commissionPayer:"entreprise",mode:"Terrain"});}}>
  <div className="sm:col-span-2"><label>Titre<input required className="input mt-1" value={f.title} onChange={e=>setF({...f,title:e.target.value})}/></label></div>
  <div><label>Secteur<input required className="input mt-1" value={f.sector} onChange={e=>setF({...f,sector:e.target.value})}/></label></div>
  <div><label>Ville<input required className="input mt-1" value={f.city} onChange={e=>setF({...f,city:e.target.value})}/></label></div>
  <div className="sm:col-span-2"><label>Description<textarea required rows={3} className="input mt-1" value={f.description} onChange={e=>setF({...f,description:e.target.value})}/></label></div>
  <div><label>Qui paie la commission de 10% ?<select className="input mt-1" value={f.commissionPayer} onChange={e=>setF({...f,commissionPayer:e.target.value})}>
   <option value="entreprise">L'entreprise (10% : 7% commercial + 3% Sellink)</option>
   <option value="partagée">Partagée selon contrat (détail dans la description)</option></select></label></div>
  <div><label>Mode de travail<select className="input mt-1" value={f.mode} onChange={e=>setF({...f,mode:e.target.value})}><option>Terrain</option><option>À distance</option><option>Hybride</option></select></label></div><button className="btn btn-p">Publier la mission</button></form></section>
  <h2 id="mes-missions" className="font-extrabold text-xl mt-8">Mes missions</h2>
  <div className="space-y-3 mt-4">{myMissions.map(m=><div key={m.id} className="card p-5">
   <p className="font-bold">{m.title}</p><p className="text-sm text-gray-500">{m.city} · {m.sector} · Statut : {m.status??"publiée"}</p>
   <div className="flex gap-2 mt-3 flex-wrap"><Link href={`/missions/${m.id}`} className="btn btn-o !py-1.5 text-sm">Voir</Link>
   {(m.status??"publiée")==="publiée"
    ?<><button className="btn btn-o !py-1.5 text-sm" onClick={()=>run("missionStatus",{id:m.id,status:"en pause"},"Mission en pause.")}>Mettre en pause</button>
      <button className="btn btn-o !py-1.5 text-sm" onClick={()=>run("missionStatus",{id:m.id,status:"fermée"},"Mission fermée.")}>Fermer</button></>
    :<button className="btn btn-p !py-1.5 text-sm" onClick={()=>run("missionStatus",{id:m.id,status:"publiée"},"Mission rouverte.")}>Rouvrir</button>}
   </div></div>)}</div>
  {myMissions.length===0&&<div className="mt-4"><Empty text="Aucune mission publiée. Publiez la première ci-dessus."/></div>}
  <h2 id="candidatures" className="font-extrabold text-xl mt-8">Candidatures reçues</h2><div className="space-y-3 mt-4">
  {received.map(a=>{const m=db.missions.find(x=>x.id===a.missionId); return <div key={a.id} className="card p-5">
   <p className="font-bold">{a.repName}</p><p className="text-sm text-gray-500">{m?.title}</p><div className="mt-1"><StatusBadge status={a.status}/></div><ApplicationTracker status={a.status}/><p className="mt-2 text-sm">{a.message}</p>{a.experience&&<p className="text-sm text-gray-600 mt-1"><b>Expérience :</b> {a.experience}</p>}{a.skills&&<p className="text-sm text-gray-600"><b>Compétences :</b> {a.skills}</p>}
   <div className="flex gap-2 mt-3 flex-wrap">
   {a.status==="en attente"&&<><button className="btn btn-p !py-1.5 text-sm" onClick={()=>run("decideApplication",{id:a.id,status:"acceptée"},"Candidature acceptée.")}>Accepter</button>
   <button className="btn btn-o !py-1.5 text-sm" onClick={()=>run("decideApplication",{id:a.id,status:"refusée"})}>Refuser</button></>}
   <Link href={`/messages?to=${a.repId}`} className="btn btn-o !py-1.5 text-sm">Message</Link></div></div>;})}
  {received.length===0&&<Empty text="Aucune candidature reçue pour le moment." cta="Voir les commerciaux" href="/commerciaux"/>}</div></>}

 {me.role==="rep"&&<><h2 id="candidatures" className="font-extrabold text-xl mt-8">Mes candidatures</h2><div className="space-y-3 mt-4">
  {mine.map(a=>{const m=db.missions.find(x=>x.id===a.missionId); return <div key={a.id} className="card p-5">
   <p className="font-bold">{m?.title}</p><p className="text-sm text-gray-500">{m?.companyName}</p><div className="mt-1"><StatusBadge status={a.status}/></div><ApplicationTracker status={a.status}/>
   {a.status==="en attente"&&<button className="btn btn-o !py-1.5 text-sm mt-3" onClick={()=>run("withdrawApplication",{id:a.id},"Candidature retirée.")}>Retirer ma candidature</button>}</div>;})}
  {mine.length===0&&<Empty text="Aucune candidature. Parcourez les missions et postulez." cta="Voir les missions" href="/missions"/>}</div>
  <h2 className="font-extrabold text-xl mt-8">Missions recommandées pour vous</h2>
  <p className="text-sm text-gray-500 mt-1">{MATCH_CRITERIA}</p>
  {recommended.length>0?<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
   {recommended.map(({m,score,reasons})=><div key={m.id} className="space-y-2"><MissionCard m={m}/>
    <div className="card p-4"><div className="flex justify-between text-xs font-bold"><span>Correspondance (démo)</span><span>{score}/100</span></div>
    <div className="h-2 bg-gray-200 rounded-full mt-1.5" role="progressbar" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100}><div className="h-2 bg-[#10B981] rounded-full" style={{width:score+"%"}}/></div>
    {reasons.length>0&&<ul className="text-xs text-gray-600 mt-2 space-y-0.5">{reasons.map(r=><li key={r}>• {r}</li>)}</ul>}</div></div>)}
  </div>:<div className="mt-4"><Empty text="Aucune recommandation pour le moment. Complétez votre profil (secteur, ville, compétences, langues) ou parcourez toutes les missions." cta="Voir les missions" href="/missions"/></div>}
  <section id="vente" className="card p-6 mt-8"><h2 className="font-extrabold text-xl">Déclarer une vente</h2>
  <p className="text-sm text-gray-500 mt-1">Après une candidature acceptée. L'entreprise confirme, puis la commission de 10% est calculée : 7% pour vous, 3% pour Sellink.</p>
  {accepted.length===0?<p className="text-sm mt-3">Aucune mission acceptée pour le moment.</p>:
  <form className="grid sm:grid-cols-2 gap-4 mt-4" onSubmit={async e=>{e.preventDefault();
   if(await run("declareSale",{missionId:sale.missionId||accepted[0].missionId,amount:Number(sale.amount),clientRef:sale.clientRef,evidence:sale.evidence},"Vente déclarée. L'entreprise doit la confirmer."))
    setSale({missionId:"",amount:"",clientRef:"",evidence:""});}}>
   <div><label>Mission<select className="input mt-1" value={sale.missionId} onChange={e=>setSale({...sale,missionId:e.target.value})}>
    {accepted.map(a=><option key={a.id} value={a.missionId}>{db.missions.find(m=>m.id===a.missionId)?.title}</option>)}</select></label></div>
   <div><label>Montant de la vente (DH)<input required type="number" min="1" step="0.01" className="input mt-1" value={sale.amount} onChange={e=>setSale({...sale,amount:e.target.value})}/></label></div>
   <div><label>Référence client<input required className="input mt-1" value={sale.clientRef} onChange={e=>setSale({...sale,clientRef:e.target.value})} placeholder="Nom boutique, n° facture…"/></label></div>
   <div><label>Preuve / détail<input required className="input mt-1" value={sale.evidence} onChange={e=>setSale({...sale,evidence:e.target.value})} placeholder="Facture, bon de livraison…"/></label></div>
   <button className="btn btn-p">Déclarer la vente</button></form>}</section></>}

 <h2 id="ventes" className="font-extrabold text-xl mt-8">Ventes et commissions</h2>
  {db.sales.length>0&&<div className="card p-6 mt-4"><h3 className="font-bold">Montants des ventes déclarées</h3>
   <div className="flex items-end gap-2 h-32 mt-4" role="img" aria-label="Graphique des montants de ventes">
    {db.sales.slice(0,12).map(s=><div key={s.id} className="flex-1 min-w-6 flex flex-col items-center gap-1">
     <span className="text-[11px] font-bold">{s.amount}</span>
     <div className={`w-full rounded-t-lg ${s.status==="confirmée"?"bg-[#10B981]":s.status==="litige"?"bg-red-400":"bg-[#2563EB]"}`}
      style={{height:Math.max(8,Math.round(s.amount/Math.max(...db.sales.map(x=>x.amount))*90))+"px"}}/>
     <span className="text-[10px] text-gray-400">{s.createdAt.slice(5,10)}</span></div>)}
   </div><p className="text-xs text-gray-500 mt-2">Vert : confirmée · bleu : déclarée · rouge : litige. Commissions estimées tant que la vente n'est pas confirmée ; payées seulement après confirmation de réception.</p></div>}
  <div className="space-y-3 mt-4">
  {db.sales.map(s=><div key={s.id} className="card p-5">
   <p className="font-bold">{s.missionTitle}</p>
   <p className="text-sm text-gray-500">{s.repName} · Client : {s.clientRef} · {s.createdAt.slice(0,10)}</p>
   <p className="mt-2 text-sm">Vente : <b>{s.amount} DH</b> · Statut : <b>{s.status}</b> · Paiement : <b>{s.paymentStatus}</b></p>
   <p className="text-sm">Payeur commission : {s.commissionPayer} · Commission 10% : <b>{s.commissionTotal} DH</b> — commercial 7% : {s.repShare} DH · Sellink 3% : {s.platformShare} DH</p>
   <p className="text-sm text-gray-500 mt-1">Preuve : {s.evidence}</p>
   <div className="flex gap-2 mt-3 flex-wrap">
   {me.role==="company"&&s.status==="déclarée"&&<>
    <button className="btn btn-p !py-1.5 text-sm" onClick={()=>run("decideSale",{id:s.id,status:"confirmée"},"Vente confirmée.")}>Confirmer la vente</button>
    <button className="btn btn-o !py-1.5 text-sm" onClick={()=>run("decideSale",{id:s.id,status:"litige"})}>Ouvrir un litige</button>
    <button className="btn btn-o !py-1.5 text-sm" onClick={()=>run("decideSale",{id:s.id,status:"refusée"})}>Refuser</button></>}
   {me.role==="company"&&s.status==="confirmée"&&s.paymentStatus==="à payer"&&
    <button className="btn btn-p !py-1.5 text-sm" onClick={()=>run("declarePayment",{id:s.id},"Paiement déclaré. Le commercial confirme la réception.")}>Déclarer le paiement</button>}
   {me.role==="rep"&&(s.status==="refusée"||s.status==="confirmée")&&s.paymentStatus==="à payer"&&
    <button className="btn btn-o !py-1.5 text-sm" onClick={()=>run("disputeSale",{id:s.id},"Litige ouvert. Sellink médie avec les preuves des deux parties.")}>Ouvrir un litige</button>}
   {me.role==="rep"&&s.paymentStatus==="paiement déclaré"&&
    <button className="btn btn-p !py-1.5 text-sm" onClick={()=>run("confirmPayment",{id:s.id},"Réception confirmée. Commission payée.")}>Confirmer la réception</button>}
   </div></div>)}
  {db.sales.length===0&&<Empty text="Aucune vente pour le moment. Les commissions apparaîtront ici après confirmation." cta={me.role==="company"?"Publier une mission":"Voir les missions"} href={me.role==="company"?"#publier":"/missions"}/>}</div>

 <section id="paiements" className="card p-6 mt-8"><h2 className="font-extrabold text-xl">Paiements et commissions</h2>
  <p className="text-sm text-gray-500 mt-1">Règle Sellink : après confirmation de la vente, l'entreprise paie par virement sous <b>15 jours</b> — 7% au commercial, 3% à Sellink. Sellink ne détient pas les fonds. « Payée » seulement après confirmation de réception par le commercial.</p>
  <div className="grid sm:grid-cols-3 gap-4 mt-4">
   <div className="card p-4"><p className="text-sm text-gray-500">À payer (confirmées)</p><p className="text-2xl font-extrabold">{payDue.reduce((t,x)=>t+myShare(x),0)} DH</p><p className="text-xs text-gray-400">{payDue.length} vente(s)</p></div>
   <div className="card p-4"><p className="text-sm text-gray-500">Paiement déclaré, en attente de réception</p><p className="text-2xl font-extrabold">{payDeclared.reduce((t,x)=>t+myShare(x),0)} DH</p><p className="text-xs text-gray-400">{payDeclared.length} vente(s)</p></div>
   <div className="card p-4"><p className="text-sm text-gray-500">Payé et reçu</p><p className="text-2xl font-extrabold text-emerald-600">{payDone.reduce((t,x)=>t+myShare(x),0)} DH</p><p className="text-xs text-gray-400">{payDone.length} vente(s)</p></div></div>
  <div className="space-y-3 mt-5">
  {db.sales.filter(x=>x.status==="confirmée"||x.paymentStatus!=="à payer").map(s=><div key={s.id} className="border rounded-xl p-4">
   <p className="font-bold text-sm">{s.missionTitle} — vente {s.amount} DH</p>
   <p className="text-sm mt-1">Commercial 7% : <b>{s.repShare} DH</b> · Sellink 3% : <b>{s.platformShare} DH</b> · Total 10% : <b>{s.commissionTotal} DH</b></p>
   <p className="text-sm text-gray-500">Statut paiement : <b>{s.paymentStatus}</b>{s.paymentStatus==="à payer"&&<> · échéance (confirmation + 15 jours) : <b>{deadline(s)}</b></>}{s.paidAt&&<> · reçu le {s.paidAt.slice(0,10)}</>}</p>
   <div className="flex gap-2 mt-2 flex-wrap">
   {me.role==="company"&&s.status==="confirmée"&&s.paymentStatus==="à payer"&&<button className="btn btn-p !py-1.5 text-sm" onClick={()=>run("declarePayment",{id:s.id},"Paiement déclaré. Le commercial confirme la réception.")}>J'ai payé par virement</button>}
   {me.role==="rep"&&s.paymentStatus==="paiement déclaré"&&<button className="btn btn-p !py-1.5 text-sm" onClick={()=>run("confirmPayment",{id:s.id},"Réception confirmée. Commission payée.")}>J'ai reçu le paiement</button>}
   </div></div>)}
  {confirmed.length===0&&<p className="text-sm text-gray-500">Aucune vente confirmée pour le moment — les paiements apparaîtront ici dès la première confirmation. {me.role==="company"?<Link href="#publier" className="text-[#2563EB] font-semibold">Publier une mission</Link>:<Link href="/missions" className="text-[#2563EB] font-semibold">Voir les missions</Link>}</p>}
  </div></section>

 {db.savedMissions.length>0&&<><h2 className="font-extrabold text-xl mt-8">Missions sauvegardées</h2>
  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">{db.missions.filter(m=>db.savedMissions.includes(m.id)).map(m=><MissionCard key={m.id} m={m}/>)}</div></>}
 {savedUsers.length>0&&<><h2 className="font-extrabold text-xl mt-8">Favoris</h2>
  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">{savedUsers.map(u=><UserCard key={u.id} u={u}/>)}</div></>}
 </div></div>; }
