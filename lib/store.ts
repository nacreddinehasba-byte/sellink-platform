// Types partagés client/serveur. Aucun mot de passe ici : l'auth est côté serveur.
export type Role = "company" | "rep";
export interface User { id:string; name:string; email:string; role:Role; city:string; sector:string; bio:string; skills:string; languages:string; experience:string; phone?:string; ice?:string; rc?:string; contactName?:string; position?:string; website?:string; products?:string; targetCustomers?:string; targetCities?:string; preferredProfiles?:string; title?:string; preferences?:string; marketingConsent?:boolean; availability?:string; isAdmin?:boolean; emailVerified?:boolean; demo?:boolean; verificationStatus?:"unverified"|"submitted"|"under_review"|"verified"|"rejected"|"expired" }
export interface Mission { id:string; companyId:string; companyName:string; title:string; sector:string; city:string; description:string; commission:string; contract:string; commissionPayer?:string; mode?:"Terrain"|"À distance"|"Hybride"; status?:"publiée"|"en pause"|"fermée"|"archivée"; createdAt:string; demo?:boolean }
export interface Application { id:string; missionId:string; repId:string; repName:string; message:string; status:"en attente"|"acceptée"|"refusée"|"retirée"; experience?:string; skills?:string; createdAt:string }
export interface Msg { id:string; fromId:string; toId:string; text:string; at:string; read:boolean }
export interface Sale { id:string; missionId:string; missionTitle:string; companyId:string; repId:string; repName:string; amount:number; clientRef:string; evidence:string;
  status:"déclarée"|"confirmée"|"refusée"|"litige"; paymentStatus:"à payer"|"paiement déclaré"|"payée";
  commissionPayer:string; commissionTotal:number; repShare:number; platformShare:number; createdAt:string; confirmedAt?:string; paymentDeclaredAt?:string; paidAt?:string }
export interface Notif { id:string; userId:string; text:string; link:string; read:boolean; at:string }
export interface DB { users:User[]; missions:Mission[]; applications:Application[]; messages:Msg[]; saved:string[]; savedMissions:string[]; sales:Sale[]; notifications:Notif[]; session:string|null; admin?:{users:User[];missions:Mission[];applications:Application[];sales:Sale[];contact:{id?:string;name?:string;email?:string;phone?:string;subject?:string;message?:string;status?:string;at:string}[]} }
export const MOROCCAN_CITIES=["Casablanca","Rabat","Marrakech","Agadir","Tanger","Fès","Meknès","Oujda","Kénitra","Tétouan","Mohammedia","El Jadida","Béni Mellal","Nador","Khouribga","Settat","Laâyoune","Dakhla"];
export function profileCompletion(u:User){ const fields=[u.name,u.city,u.sector,u.bio,u.languages,u.phone,
 ...(u.role==="rep"?[u.skills,u.experience]:[u.ice,u.rc])];
 return Math.round(fields.filter(x=>x&&String(x).trim()).length/fields.length*100); }
export const emptyDB: DB = { users:[], missions:[], applications:[], messages:[], saved:[], savedMissions:[], sales:[], notifications:[], session:null };

export const SECTORS=["Immobilier","Automobile","Technologie","Télécommunications","E-commerce","Finance","Assurance","Mode","Cosmétiques","Éducation","Agriculture","Tourisme","Services aux entreprises","Énergie","Santé"];
