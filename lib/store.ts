// Types partagés client/serveur. Aucun mot de passe ici : l'auth est côté serveur.
export type Role = "company" | "rep";
export interface User { id:string; name:string; email:string; role:Role; city:string; sector:string; bio:string; skills:string; languages:string; experience:string; phone?:string; ice?:string; rc?:string; contactName?:string; position?:string; website?:string; products?:string; targetCustomers?:string; targetCities?:string; preferredProfiles?:string; title?:string; preferences?:string; marketingConsent?:boolean; availability?:string; cvUrl?:string; createdAt?:string; isAdmin?:boolean; emailVerified?:boolean; demo?:boolean; totpEnabled?:boolean; recoveryRemaining?:number; verificationStatus?:"unverified"|"submitted"|"under_review"|"verified"|"rejected"|"expired" }
export interface Mission { id:string; companyId:string; companyName:string; title:string; sector:string; city:string; description:string; commission:string; contract:string; commissionPayer?:string; mode?:"Terrain"|"À distance"|"Hybride"; status?:"publiée"|"en pause"|"fermée"|"archivée"; createdAt:string; demo?:boolean; views?:number; kitText?:string; kitLinks?:string; kitChecklist?:string; territoryCity?:string; territorySector?:string; territoryDays?:number }
export interface Application { id:string; missionId:string; repId:string; repName:string; message:string; status:"en attente"|"acceptée"|"refusée"|"retirée"; experience?:string; skills?:string; createdAt:string }
export interface Msg { id:string; fromId:string; toId:string; text:string; at:string; read:boolean }
export interface Sale { id:string; missionId:string; missionTitle:string; companyId:string; repId:string; repName:string; amount:number; clientRef:string; evidence:string;
  status:"déclarée"|"confirmée"|"refusée"|"litige"; paymentStatus:"à payer"|"paiement déclaré"|"payée";
  commissionPayer:string; commissionTotal:number; repShare:number; platformShare:number; createdAt:string; confirmedAt?:string; paymentDeclaredAt?:string; paidAt?:string; evidenceDocId?:string; evidenceName?:string; ref?:string;
  confirmDeadline?:string; transferDeadline?:string; returnDeadline?:string; returnedAt?:string; returnReason?:string; commissionCancelled?:boolean; vatRate?:number; vatAmount?:number; totalDue?:number }
export type ProspectStage="nouveau"|"contacte"|"qualifie"|"gagne"|"perdu";
export interface Prospect { id:string; repId:string; name:string; contactHash:string; stage:ProspectStage; relanceAt?:string; note?:string; missionId?:string; createdAt:string; updatedAt:string; duplicate?:boolean }
export interface Order { id:string; ref:string; missionId:string; missionTitle:string; companyId:string; repId?:string; repName?:string; customerName:string; phone:string; city:string; address:string; qty:number; amount:number; note?:string; status:"nouvelle"|"confirmée"|"en livraison"|"livrée payée"|"refusée"|"retour"; saleId?:string; createdAt:string; updatedAt:string }
export interface Notif { id:string; userId:string; text:string; link:string; read:boolean; at:string }
export interface DB { users:User[]; missions:Mission[]; applications:Application[]; messages:Msg[]; saved:string[]; savedMissions:string[]; sales:Sale[]; notifications:Notif[]; prospects:Prospect[]; orders:Order[]; session:string|null; admin?:{users:User[];missions:Mission[];applications:Application[];sales:Sale[];contact:{id?:string;name?:string;email?:string;phone?:string;subject?:string;message?:string;status?:string;at:string}[];traffic?:{available:boolean;total7d:number;total30d:number;top:{path:string;count:number}[];days:{day:string;count:number}[]}} }
export const MOROCCAN_CITIES=["Casablanca","Rabat","Marrakech","Agadir","Tanger","Fès","Meknès","Oujda","Kénitra","Tétouan","Mohammedia","El Jadida","Béni Mellal","Nador","Khouribga","Settat","Laâyoune","Dakhla"];
export function profileCompletion(u:User){ const fields=[u.name,u.city,u.sector,u.bio,u.languages,u.phone,
 ...(u.role==="rep"?[u.skills,u.experience,u.cvUrl]:[u.ice,u.rc])];
 return Math.round(fields.filter(x=>x&&String(x).trim()).length/fields.length*100); }
export function profileMissing(u:User):string[]{ const f:[string,unknown][]=[["Nom",u.name],["Ville",u.city],["Secteur",u.sector],["Présentation",u.bio],["Langues",u.languages],["Téléphone",u.phone],...(u.role==="rep"?[["Compétences",u.skills],["Expérience",u.experience],["Lien CV",u.cvUrl]] as [string,unknown][]:[["ICE",u.ice],["RC",u.rc]] as [string,unknown][])]; return f.filter(([,v])=>!v||!String(v).trim()).map(([k])=>k); }
export const emptyDB: DB = { users:[], missions:[], applications:[], messages:[], saved:[], savedMissions:[], sales:[], notifications:[], prospects:[], orders:[], session:null };

export const SECTORS=["Immobilier","Automobile","Technologie","Télécommunications","E-commerce","Finance","Assurance","Mode","Cosmétiques","Éducation","Agriculture","Tourisme","Services aux entreprises","Énergie","Santé"];

/** Format MAD compact et lisible : 10 000 MAD */
export function fmtMAD(n:number){ return new Intl.NumberFormat("fr-FR",{maximumFractionDigits:0}).format(Math.round(n))+" MAD"; }
/** Date relative en français : "il y a 3 jours" */
export function timeAgo(iso:string){
  const d=new Date(iso).getTime(); if(Number.isNaN(d)) return iso;
  const s=Math.max(0,Math.floor((Date.now()-d)/1000));
  if(s<60) return "à l'instant";
  const m=Math.floor(s/60); if(m<60) return `il y a ${m} min`;
  const h=Math.floor(m/60); if(h<24) return `il y a ${h} h`;
  const days=Math.floor(h/24); if(days<30) return `il y a ${days} jour${days>1?"s":""}`;
  const months=Math.floor(days/30); if(months<12) return `il y a ${months} mois`;
  return new Date(iso).toLocaleDateString("fr-FR");
}
/** Initiales pour avatar */
export function initials(name:string){ return name.replace(/[—–-].*$/,"").trim().split(/\s+/).slice(0,2).map(w=>w.charAt(0)).join("").toUpperCase()||"S"; }
/** Couleur d'avatar déterministe (dégradés pro) */
export function avatarGradient(name:string){
  const palette=["from-slate-700 to-slate-900","from-sky-700 to-blue-700","from-violet-700 to-indigo-700","from-amber-700 to-orange-700","from-rose-600 to-pink-700","from-orange-800 to-amber-800"]; // white initials AA
  let h=0; for(let i=0;i<name.length;i++) h=(h*31+name.charCodeAt(i))>>>0;
  return palette[h%palette.length];
}
