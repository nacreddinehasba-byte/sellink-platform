import { randomBytes, timingSafeEqual, createHmac, createHash } from "crypto";
import { hashPwSync } from "./password";
import { verifyTotpFresh, recoveryIndex } from "./security";
import type { PasskeyCredential } from "./webauthn";
export { hashPw, checkPw, needsRehash } from "./password";
import type { DB, User } from "./store";
import { loadState, saveState, storageInfo, bumpPageView, pageViewSummary } from "./persist";
import { pgConfigured, pgHydrate, pgScheduleSave, pgStatus } from "./pg";
import { backfillSale, moneyPhase } from "./money";

// Base serveur. Sans DATABASE_URL (Supabase), stockage JSON sur le serveur :
// - en local : ./data/sellink.json (ignoré par git)
// - sur Vercel : /tmp (éphémère — brancher Supabase pour la production réelle,
//   voir docs/INTEGRATIONS.md et supabase/rls.sql)
export interface ServerUser extends User { passwordHash:string; resetHash?:string; resetExp?:number;
  sessionVersion?:number; totpSecret?:string; totpPendingSecret?:string; totpEnabled?:boolean; totpLastStep?:number; recoveryHashes?:string[];
  oauthProviders?:{provider:string;sub:string;linkedAt:string}[]; passkeys?:PasskeyCredential[] }
export interface SessionRecord { id:string; userId:string; createdAt:string; lastSeenAt:string; uaHash:string; revokedAt?:string }
export interface StoredDocument { id:string; ownerId:string; name:string; mime:string; size:number; sha256:string; at:string; saleId?:string }
export interface EmailToken { id:string; userId:string; type:"verify"|"reset"; hash:string; exp:number; usedAt?:string }
export interface ServerDB extends Omit<DB,"users"|"session"|"saved"|"savedMissions"> { users:ServerUser[]; savedBy:Record<string,string[]>; savedMissionsBy?:Record<string,string[]>; contact:{id?:string;name:string;email:string;phone?:string;accountType?:string;subject?:string;message:string;consent?:boolean;status?:string;userId?:string|null;at:string}[]; documents?:StoredDocument[]; emailTokens?:EmailToken[]; sessions?:SessionRecord[]; webauthnChallenges?:{id:string;userId:string|null;challenge:string;purpose:"register"|"login";exp:number;usedAt?:string}[]; totpChallenges?:{id:string;userId:string;exp:number;attempts:number;usedAt?:string}[] }
const uid = () => randomBytes(8).toString("hex");
export const now = () => new Date().toISOString();
const demoPw = () => process.env.SELLINK_DEMO_PASSWORD || randomBytes(12).toString("hex");
function seed(): ServerDB { const pw=hashPwSync(demoPw()); return {
  savedBy:{}, savedMissionsBy:{}, sessions:[], contact:[], applications:[], messages:[], sales:[], notifications:[], prospects:[], orders:[], documents:[], emailTokens:[],
  users:[
   {id:"demo-co1",name:"Entreprise démo — Cosmétiques",email:"demo-entreprise@sellink.local",passwordHash:pw,role:"company",city:"Casablanca",sector:"Cosmétiques",bio:"Profil de démonstration. Remplacez-le par votre vraie entreprise après inscription.",skills:"",languages:"Français, Darija",experience:"",demo:true,emailVerified:true},
   {id:"demo-co2",name:"Entreprise démo — Agroalimentaire",email:"demo-agro@sellink.local",passwordHash:pw,role:"company",city:"Agadir",sector:"Agroalimentaire",bio:"Profil de démonstration.",skills:"",languages:"Français, Arabe",experience:"",demo:true,emailVerified:true},
   {id:"demo-rep1",name:"Commercial démo — Casablanca",email:"demo-commercial@sellink.local",passwordHash:pw,role:"rep",city:"Casablanca",sector:"Cosmétiques",bio:"Profil de démonstration : prospection terrain et vente en boutique.",skills:"Prospection, négociation, suivi client",languages:"Darija, Français",experience:"3 ans",demo:true,emailVerified:true,availability:"Disponible",title:"Agent commercial terrain"},
   {id:"demo-rep2",name:"Commerciale démo — Rabat",email:"demo-commerciale@sellink.local",passwordHash:pw,role:"rep",city:"Rabat",sector:"Services B2B",bio:"Profil de démonstration : vente B2B par téléphone et rendez-vous.",skills:"Télévente, CRM, rendez-vous",languages:"Français, Anglais, Darija",experience:"5 ans",demo:true,emailVerified:true,availability:"Disponible",title:"Agent commercial B2B"},
   {id:"demo-rep3",name:"Agent démo — Marrakech",email:"demo-agent3@sellink.local",passwordHash:pw,role:"rep",city:"Marrakech",sector:"Tourisme",bio:"Profil de démonstration : vente aux hôtels et agences.",skills:"Prospection, négociation, fidélisation",languages:"Darija, Français, Anglais",experience:"7 ans",demo:true,emailVerified:true,availability:"Disponible",title:"Agent commercial tourisme"},
   {id:"demo-rep4",name:"Agente démo — Agadir",email:"demo-agent4@sellink.local",passwordHash:pw,role:"rep",city:"Agadir",sector:"Agroalimentaire",bio:"Profil de démonstration : distribution et points de vente.",skills:"Distribution, merchandising, suivi client",languages:"Darija, Arabe, Français",experience:"2 ans",demo:true,emailVerified:true,availability:"À partir du mois prochain",title:"Agente commerciale terrain"}],
  missions:[
   {id:"demo-m1",companyId:"demo-co1",companyName:"Entreprise démo — Cosmétiques",title:"Mission démo : vendre une crème aux boutiques",sector:"Cosmétiques",city:"Casablanca",description:"Exemple de mission. L'entreprise paie seulement après une vente confirmée : commission sur le montant, dont une part pour le commercial et une part pour Sellink.",commission:"commission après vente confirmée",contract:"Indépendant",createdAt:"2026-12-23",status:"publiée",mode:"Terrain",demo:true,views:128,kitText:"Argumentaire démo : crème naturelle, marge boutique 40 %, livraison 48 h, paiement à la livraison (COD).",kitLinks:"Catalogue démo : https://sellink-platform.vercel.app/missions",kitChecklist:"Lire l'argumentaire produit\nConnaître les prix et la marge boutique\nPréparer 5 boutiques cibles à Casablanca",territoryCity:"Casablanca",territorySector:"Cosmétiques",territoryDays:90},
   {id:"demo-m2",companyId:"demo-co2",companyName:"Entreprise démo — Agroalimentaire",title:"Mission démo : ouvrir des points de vente",sector:"Agroalimentaire",city:"Agadir",description:"Exemple de mission terrain auprès des épiceries et supérettes.",commission:"commission après vente confirmée",contract:"Indépendant",createdAt:"2026-12-23",status:"publiée",mode:"Hybride",demo:true,views:86},
   {id:"demo-m3",companyId:"demo-co1",companyName:"Entreprise démo — Cosmétiques",title:"Mission démo : pharmacies et parapharmacies",sector:"Cosmétiques",city:"Rabat",description:"Exemple de mission : présenter la gamme aux pharmacies de Rabat-Salé.",commission:"commission après vente confirmée",contract:"Indépendant",createdAt:"2026-12-23",status:"publiée",mode:"Terrain",demo:true,views:64}]}; }
/**
 * Fusion démo : un état persisté (blob/PG) sans les exemples démo les
 * réinjecte, étiquetés `demo:true`, sans jamais écraser une donnée réelle
 * (même id = on garde l'existant). Corrige /missions vide en production.
 */
export function mergeDemoSeed(d: ServerDB): boolean {
  const demo = seed(); let changed = false;
  d.users ??= []; d.missions ??= [];
  for (const u of demo.users) if (!d.users.some(x => x.id === u.id)) { d.users.push(u); changed = true; }
  for (const m of demo.missions) if (!d.missions.some(x => x.id === m.id)) { d.missions.push(m); changed = true; }
  return changed;
}
let cache: ServerDB|null=null;
let hydrated = false;
let hydration: Promise<void> | null = null;

/**
 * Charge l'état partagé (PostgreSQL) avant la première lecture.
 * - Sans `DATABASE_URL` : ne fait rien (stockage local).
 * - Avec `DATABASE_URL` : si un état existe côté PostgreSQL, il remplace le local.
 *   L'état local n'est jamais écrasé par les données de démonstration avant cette étape.
 */
export function dbReady(): Promise<void> {
  if (hydration) return hydration;
  hydration = (async () => {
    if (!pgConfigured()) { hydrated = true; return; }
    const remote = await pgHydrate<ServerDB>();
    if (remote) {
      if (!remote.documents) remote.documents = [];
      if (!remote.emailTokens) remote.emailTokens = [];
      if (!remote.sessions) remote.sessions = [];
      if (!remote.prospects) remote.prospects = []; if (!remote.orders) remote.orders = [];
      cache = remote;
      const mergedDemo = mergeDemoSeed(cache);
      saveState(cache);
      if (mergedDemo) pgScheduleSave(cache);
    }
    hydrated = true;
  })().catch((err) => {
    console.warn("[sellink] hydratation PostgreSQL impossible :", err instanceof Error ? err.message : err);
    hydrated = true;
  });
  return hydration;
}

export function db(): ServerDB { if(cache) return cache;
  const stored = loadState<ServerDB>();
  if(stored){ if(!stored.documents) stored.documents=[]; if(!stored.emailTokens) stored.emailTokens=[]; if(!stored.sessions) stored.sessions=[]; if(!stored.prospects) stored.prospects=[]; if(!stored.orders) stored.orders=[];
    cache=stored; const merged=mergeDemoSeed(cache); if(prune(cache)||merged) persist(); return cache; }
  cache=seed(); persist(); return cache; }

/** Nettoyage des données qui grossissent sans fin (jetons et notifications). */
function prune(d: ServerDB): boolean {
  let changed = false;
  const nowMs = Date.now();
  const tokens = d.emailTokens!;
  const keptTokens = tokens.filter(t => t.exp > nowMs - 3600e3 && !t.usedAt || (t.usedAt && nowMs - Date.parse(t.usedAt) < 3600e3));
  if (keptTokens.length !== tokens.length) { d.emailTokens = keptTokens; changed = true; }
  const cutoff = nowMs - 90 * 864e5;
  const keptNotifs = d.notifications.filter(n => Date.parse(n.at) > cutoff);
  if (keptNotifs.length !== d.notifications.length) { d.notifications = keptNotifs; changed = true; }
  return changed;
}
export function persist(){
  if(!cache) return;
  // Tant que l'hydratation PostgreSQL n'a pas eu lieu, on n'écrase pas l'état distant
  // avec un état local vide ou de démonstration.
  if (pgConfigured() && !hydrated) return;
  saveState(cache);
  pgScheduleSave(cache);
}
/** Informations de stockage (health, diagnostics). */
export function storage(){ return { ...storageInfo(), postgres: pgStatus() }; }
/** Compteur de pages (analytics sans cookie). */
export function trackView(path: string){ return bumpPageView(path); }
export function views(){ return pageViewSummary(); }
/** Liste des documents (initialise le tableau si absent). */
export function documents(){ return db().documents!; }
export function emailTokens(){ return db().emailTokens!; }
export function newId(){ return uid(); }
/* ---------- Jetons à usage unique (vérification e-mail, mot de passe) ---------- */
export function createEmailToken(userId:string,type:"verify"|"reset",ttlMs:number){
  const raw=randomBytes(24).toString("hex"), list=emailTokens();
  for(const t of list) if(t.userId===userId&&t.type===type&&!t.usedAt) t.usedAt=now(); // un seul jeton actif
  list.push({id:uid(),userId,type,hash:sha(raw),exp:Date.now()+ttlMs});
  return raw; }
export function consumeEmailToken(raw:string,type:"verify"|"reset"){
  const t=emailTokens().find(x=>x.type===type&&x.hash===sha(raw)&&!x.usedAt&&x.exp>Date.now());
  if(!t) return null;
  t.usedAt=now();
  return db().users.find(u=>u.id===t.userId) ?? null; }

export function notify(userId:string,text:string,link:string){ db().notifications.unshift({id:uid(),userId,text,link,read:false,at:now()}); }
// Session : cookie httpOnly signé HMAC. SESSION_SECRET en production.
const secret = process.env.SESSION_SECRET || randomBytes(32).toString("hex"); // sans SESSION_SECRET : secret aléatoire par instance (sessions invalidées au redémarrage), jamais une valeur connue
export const sessionConfigured = Boolean(process.env.SESSION_SECRET);
if (!sessionConfigured && process.env.NODE_ENV === "production") {
  console.error("[sellink] SESSION_SECRET absent : les sessions seront invalidées à chaque redémarrage. Définissez SESSION_SECRET en production.");
}
export function makeSession(userId:string, req?:Request){ const d=db(); d.sessions??=[];
  const user=d.users.find(u=>u.id===userId); const ver=user?.sessionVersion??0;
  const sid=randomBytes(16).toString("hex"); const exp=Date.now()+7*864e5;
  d.sessions.push({id:sid,userId,createdAt:now(),lastSeenAt:now(),
    uaHash:sha(req?.headers.get("user-agent")??"")});
  d.sessions=d.sessions.filter(x=>!x.revokedAt||Date.now()-Date.parse(x.revokedAt)<864e5);
  const body=`${userId}.${sid}.${ver}.${exp}`;
  return body+"."+createHmac("sha256",secret).update(body).digest("hex"); }
export function readSession(v:string|undefined): string|null { if(!v) return null;
  const parts=v.split("."); if(parts.length!==5) return null; // anciens jetons invalidés
  const [id,sid,ver,exp,sig]=parts; if(Number(exp)<Date.now()) return null;
  const body=`${id}.${sid}.${ver}.${exp}`;
  const good=createHmac("sha256",secret).update(body).digest("hex");
  if(sig.length!==good.length||!timingSafeEqual(Buffer.from(sig),Buffer.from(good))) return null;
  const d=db(); const user=d.users.find(u=>u.id===id); if(!user) return null;
  if(Number(ver)!==(user.sessionVersion??0)) return null;
  const rec=(d.sessions??[]).find(x=>x.id===sid&&x.userId===id);
  if(!rec||rec.revokedAt) return null;
  rec.lastSeenAt=now(); return id; }
export function revokeSession(userId:string,sid:string){ const rec=(db().sessions??[]).find(x=>x.id===sid&&x.userId===userId);
  if(rec&&!rec.revokedAt){ rec.revokedAt=now(); return true; } return false; }
export function revokeAllSessions(user:ServerUser){ user.sessionVersion=(user.sessionVersion??0)+1;
  (db().sessions??[]).forEach(x=>{ if(x.userId===user.id&&!x.revokedAt) x.revokedAt=now(); }); }
export function listSessions(userId:string,currentSid?:string){ return (db().sessions??[])
  .filter(x=>x.userId===userId&&!x.revokedAt)
  .map(x=>({id:x.id,createdAt:x.createdAt,lastSeenAt:x.lastSeenAt,current:x.id===currentSid})); }
export function currentSessionId(req:Request): string|undefined { const c=req.headers.get("cookie")??"";
  const m=c.split(";").map(s=>s.trim()).find(s=>s.startsWith(COOKIE+"="));
  if(!m) return undefined; const parts=decodeURIComponent(m.slice(COOKIE.length+1)).split(".");
  return parts.length===5?parts[1]:undefined; }
export const COOKIE="sellink-session";
export function sessionUser(req:Request): ServerUser|null { const c=req.headers.get("cookie")??"";
  const m=c.split(";").map(s=>s.trim()).find(s=>s.startsWith(COOKIE+"="));
  const id=readSession(m?decodeURIComponent(m.slice(COOKIE.length+1)):undefined);
  return id? db().users.find(u=>u.id===id)??null : null; }
export async function sessionUserFromCookies(): Promise<ServerUser|null> {
  try {
    const { cookies } = await import("next/headers");
    const jar = await cookies();
    const id = readSession(jar.get(COOKIE)?.value);
    return id ? db().users.find(u => u.id === id) ?? null : null;
  } catch { return null; }
}
export function cookieHeader(userId:string|null, req?:Request){ const v=userId?makeSession(userId,req):""; if(userId) persist();
  // Secure systématique en production (Vercel, VPS, conteneur derrière TLS).
  return `${COOKIE}=${encodeURIComponent(v)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${userId?7*86400:0}${process.env.NODE_ENV === "production" || process.env.VERCEL ? "; Secure" : ""}`; }
// Rate limit basique en mémoire (par IP + route)
const hits=new Map<string,number[]>();
export function rateLimited(req:Request,key:string,max=20,windowMs=60000){ const trusted=!!process.env.VERCEL||process.env.TRUST_PROXY==="1"; const ip=trusted?(req.headers.get("x-forwarded-for")??"local").split(",")[0].trim():"local"; if(hits.size>5000) hits.clear();
  const k=key+":"+ip, t=Date.now(), arr=(hits.get(k)??[]).filter(x=>t-x<windowMs); arr.push(t); hits.set(k,arr);
  return arr.length>max; }
/** Profil destiné au navigateur : retire identifiants de connexion ET coordonnées privées. */
export function publicProfile(u:ServerUser): User { const {passwordHash,resetHash,resetExp,sessionVersion,totpSecret,totpPendingSecret,totpLastStep,totpEnabled,recoveryHashes,oauthProviders,passkeys,email,phone,ice,rc,...rest}=u; void passwordHash; void resetHash; void resetExp; void sessionVersion; void totpSecret; void totpPendingSecret; void totpLastStep; void totpEnabled; void recoveryHashes; void oauthProviders; void passkeys; void email; void phone; void ice; void rc; return rest as User; }
export function publicUser(u:ServerUser): User { const {passwordHash,resetHash,resetExp,sessionVersion,totpSecret,totpPendingSecret,totpLastStep,recoveryHashes,passkeys,...rest}=u; void passwordHash; void resetHash; void resetExp; void sessionVersion; void totpSecret; void totpPendingSecret; void totpLastStep; void recoveryHashes; void passkeys; return rest; }
export function view(me:ServerUser|null): DB { const d=db();
  // Délais argent : backfill + bascule litige après 7 jours sans décision
  // (silence = revue de litige, jamais confirmation automatique).
  let swept=false;
  for(const s of d.sales){ backfillSale(s);
    if(moneyPhase(s)==="confirmation-overdue"){ s.status="litige"; swept=true;
      notify(s.repId,`Délai de confirmation dépassé (7 jours) : vente de ${s.amount} DH en revue de litige.`,"/dashboard");
      notify(s.companyId,`Délai de confirmation dépassé (7 jours) : vente de ${s.amount} DH en revue de litige. Fournissez vos preuves.`,"/dashboard"); } }
  if(swept) persist();
  const myMissionIds = me? d.missions.filter(m=>m.companyId===me.id).map(m=>m.id):[];
  // Vie privée : email/téléphone/ICE/RC seulement pour soi-même.
  const users=d.users.map(u=>{ const pub=publicUser(u);
    return me&&u.id===me.id? {...pub,recoveryRemaining:(u.recoveryHashes??[]).length} : {...pub,email:"",phone:undefined,ice:undefined,rc:undefined,contactName:undefined,marketingConsent:undefined,preferences:undefined,isAdmin:undefined,oauthProviders:undefined,totpEnabled:undefined,recoveryRemaining:undefined}; });
  const missions=d.missions.filter(m=>(m.status??"publiée")==="publiée"||(me&&m.companyId===me.id));
  return { users, missions, session:me?.id??null,
    saved: me? d.savedBy[me.id]??[] : [], savedMissions: me? d.savedMissionsBy?.[me.id]??[] : [],
    applications: me? d.applications.filter(a=>a.repId===me.id||myMissionIds.includes(a.missionId)) : [],
    messages: me? d.messages.filter(m=>m.fromId===me.id||m.toId===me.id) : [],
    sales: me? d.sales.filter(s=>s.companyId===me.id||s.repId===me.id) : [],
    notifications: me? d.notifications.filter(n=>n.userId===me.id).slice(0,50) : [],
    prospects: me? (d.prospects??[]).filter(p=>p.repId===me.id).map(p=>({...p,duplicate:(d.prospects??[]).some(x=>x.repId!==me.id&&x.contactHash===p.contactHash&&x.stage!=="perdu")})) : [],
    orders: me? (d.orders??[]).filter(o=>o.companyId===me.id||o.repId===me.id) : [],
    admin: (me&&isAdminUser(me))
     ? { users:d.users.map(publicUser), missions:d.missions, applications:d.applications, sales:d.sales,
         contact:d.contact.map(c=>({id:c.id,name:c.name,email:c.email,phone:c.phone,subject:c.subject,message:c.message,status:c.status,at:c.at})),
         traffic: pageViewSummary() } : undefined }; }

/* ---------- Double authentification (TOTP) : application stricte ----------
 * Mot de passe ou OAuth corrects ne suffisent JAMAIS si totpEnabled :
 * aucun cookie de session n'est émis avant le code. Le défi en attente est
 * un cookie httpOnly signé (5 min, 5 essais, usage unique côté serveur).
 * Passkey : exemptée car WebAuthn exige UV (empreinte/visage/PIN) — facteur
 * possession + vérification utilisateur, équivalent MFA (voir passkey route).
 * Comptes démo : totpEnabled jamais vrai (bloqué dans les routes démo/login). */
export const TOTP_COOKIE = "sellink_totp_pending";
export const totpRequired = (u: ServerUser) => Boolean(u.totpEnabled && u.totpSecret && !u.demo);
export function makeTotpPending(userId: string): string {
  const d = db(); d.totpChallenges = (d.totpChallenges ?? []).filter(c => c.exp > Date.now() && !c.usedAt);
  const id = randomBytes(16).toString("hex"); const exp = Date.now() + 5 * 60000;
  d.totpChallenges.push({ id, userId, exp, attempts: 0 });
  const body = `${userId}.${id}.${exp}`;
  return body + "." + createHmac("sha256", secret).update("totp:" + body).digest("hex");
}
export function totpPendingCookie(userId: string | null): string {
  const v = userId ? makeTotpPending(userId) : "";
  if (userId) persist();
  return `${TOTP_COOKIE}=${encodeURIComponent(v)}; Path=/api/auth; HttpOnly; SameSite=Lax; Max-Age=${userId ? 300 : 0}${process.env.NODE_ENV === "production" || process.env.VERCEL ? "; Secure" : ""}`;
}
export function readTotpPending(req: Request): { user: ServerUser; challengeId: string } | null {
  const c = req.headers.get("cookie") ?? "";
  const m = c.split(";").map(x => x.trim()).find(x => x.startsWith(TOTP_COOKIE + "="));
  if (!m) return null;
  const parts = decodeURIComponent(m.slice(TOTP_COOKIE.length + 1)).split(".");
  if (parts.length !== 4) return null;
  const [userId, id, exp, sig] = parts;
  if (Number(exp) < Date.now()) return null;
  const good = createHmac("sha256", secret).update(`totp:${userId}.${id}.${exp}`).digest("hex");
  if (sig.length !== good.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  const rec = (db().totpChallenges ?? []).find(x => x.id === id && x.userId === userId && !x.usedAt && x.exp > Date.now());
  if (!rec || rec.attempts >= 5) return null;
  const user = db().users.find(u => u.id === userId);
  return user && totpRequired(user) ? { user, challengeId: id } : null;
}
export function bumpTotpAttempt(challengeId: string): number {
  const rec = (db().totpChallenges ?? []).find(x => x.id === challengeId);
  if (!rec) return 99;
  rec.attempts += 1;
  if (rec.attempts >= 5) rec.usedAt = now();
  persist();
  return rec.attempts;
}
export function consumeTotpPending(challengeId: string) {
  const rec = (db().totpChallenges ?? []).find(x => x.id === challengeId);
  if (rec) rec.usedAt = now();
}
/** Vérifie code TOTP (anti-rejeu) ou code de récupération (usage unique).
 *  Mute l'utilisateur (totpLastStep / retrait du hash) ; appeler persist(). */
export function verifySecondFactor(u: ServerUser, code: string): "totp" | "recovery" | null {
  const clean = (code ?? "").trim();
  if (!clean || !u.totpSecret) return null;
  if (/^\d{6}$/.test(clean)) {
    const step = verifyTotpFresh(u.totpSecret, clean, u.totpLastStep);
    if (step === null) return null;
    u.totpLastStep = step;
    return "totp";
  }
  const idx = recoveryIndex(u.recoveryHashes, clean);
  if (idx < 0) return null;
  u.recoveryHashes!.splice(idx, 1);
  return "recovery";
}
export function crossOrigin(req:Request){ const o=req.headers.get("origin"); if(!o) return false;
  try{ return new URL(o).host!==new URL(req.url).host; }catch{ return true; } }
export const isAdminUser=(u:ServerUser)=>!!(process.env.SELLINK_ADMIN_EMAIL&&!u.demo&&u.emailVerified&&u.email===process.env.SELLINK_ADMIN_EMAIL.toLowerCase());
export const sha=(s:string)=>createHash("sha256").update(s).digest("hex");
