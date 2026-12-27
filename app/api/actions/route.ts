import { z } from "zod";
import { saleMoney, confirmDeadline, transferDeadline, returnDeadline, canReturn, moneyPhase, backfillSale } from "@/lib/money";
import { db, persist, newId, now, notify, rateLimited, sessionUser, view, checkPw, hashPw, cookieHeader, publicUser, crossOrigin, isAdminUser, dbReady, revokeAllSessions, revokeSession, listSessions, currentSessionId } from "@/lib/server";
import { sendEmail, saleEmail } from "@/lib/email";
import { normalizeContact } from "@/lib/trust";
import { sha } from "@/lib/server";
import { passwordStrength, newTotpSecret, verifyTotp, totpStep, newRecoveryCodes, hashRecovery, recoveryIndex, canUnlink } from "@/lib/security";
const str=(max:number)=>z.string().trim().min(1).max(max);
const fmt=(n:number)=>new Intl.NumberFormat("fr-FR",{maximumFractionDigits:0}).format(Math.round(n))+" MAD";
// Notification par e-mail (jamais bloquante : Resend en prod, outbox locale sinon).
function mailTo(userId:string,kind:"declared"|"confirmed"|"refused"|"disputed"|"payment-declared"|"paid",data:{saleTitle:string;amount:string;commission?:string;repShare?:string;platformShare?:string}){
  const u=db().users.find(x=>x.id===userId); if(!u?.email||u.demo) return;
  void sendEmail({...saleEmail(kind,{to:u.email,...data}),to:u.email}).catch(()=>{}); }
const S=z.discriminatedUnion("type",[
 z.object({type:z.literal("publishMission"),title:str(160),sector:str(80),city:str(80),description:str(3000),commissionPayer:z.enum(["entreprise","partagée"]).default("entreprise"),mode:z.enum(["Terrain","À distance","Hybride"]).default("Terrain"),kitText:z.string().max(4000).default(""),kitLinks:z.string().max(2000).default(""),kitChecklist:z.string().max(2000).default(""),territoryCity:z.string().max(80).default(""),territorySector:z.string().max(80).default(""),territoryDays:z.number().int().min(0).max(730).default(0)}),
 z.object({type:z.literal("apply"),missionId:str(60),message:str(2000),experience:z.string().max(1000).default(""),skills:z.string().max(500).default("")}),
 z.object({type:z.literal("withdrawApplication"),id:str(60)}),
 z.object({type:z.literal("adminMissionStatus"),id:str(60),status:z.enum(["publiée","en pause","fermée","archivée"])}),
 z.object({type:z.literal("adminResolveSale"),id:str(60),status:z.enum(["confirmée","refusée"])}),
 z.object({type:z.literal("decideApplication"),id:str(60),status:z.enum(["acceptée","refusée"])}),
 z.object({type:z.literal("sendMessage"),toId:str(60),text:str(2000)}),
 z.object({type:z.literal("markRead"),toId:str(60)}),
 z.object({type:z.literal("toggleSaved"),userId:str(60)}),
 z.object({type:z.literal("updateProfile"),name:str(120),city:str(80),sector:str(80),bio:z.string().max(2000),skills:z.string().max(500),languages:z.string().max(200),experience:z.string().max(80),
  phone:z.string().trim().regex(/^(\+212|0)([5-7]\d{8})$/).optional().or(z.literal("")),
  ice:z.string().trim().regex(/^\d{15}$/).optional().or(z.literal("")),rc:z.string().trim().max(30).optional().or(z.literal("")),cvUrl:z.string().trim().max(500).regex(/^https:\/\/\S+$/).optional().or(z.literal("")).default("")}),
 z.object({type:z.literal("declareSale"),missionId:str(60),amount:z.number().positive().max(1e9),clientRef:str(120),evidence:str(2000),documentId:str(60).optional()}),
 z.object({type:z.literal("decideSale"),id:str(60),status:z.enum(["confirmée","refusée","litige"])}),
 z.object({type:z.literal("disputeSale"),id:str(60)}),
 z.object({type:z.literal("declarePayment"),id:str(60)}),
 z.object({type:z.literal("confirmPayment"),id:str(60)}),
 z.object({type:z.literal("returnSale"),id:str(60),reason:z.string().trim().max(500).default("")}),
 z.object({type:z.literal("markNotificationsRead")}),
 z.object({type:z.literal("addProspect"),name:str(120),contact:str(160),stage:z.enum(["nouveau","contacte","qualifie","gagne","perdu"]).default("nouveau"),relanceAt:z.string().max(10).default(""),note:z.string().max(1000).default(""),missionId:z.string().max(60).default("")}),
 z.object({type:z.literal("moveProspect"),id:str(60),stage:z.enum(["nouveau","contacte","qualifie","gagne","perdu"])}),
 z.object({type:z.literal("updateProspect"),id:str(60),relanceAt:z.string().max(10).default(""),note:z.string().max(1000).default("")}),
 z.object({type:z.literal("deleteProspect"),id:str(60)}),
 z.object({type:z.literal("inviteRep"),repId:str(60),missionId:str(60)}),
 z.object({type:z.literal("missionStatus"),id:str(60),status:z.enum(["publiée","en pause","fermée","archivée"])}),
 z.object({type:z.literal("editMission"),id:str(60),title:str(160),sector:str(80),city:str(80),description:str(3000),kitText:z.string().max(4000).default(""),kitLinks:z.string().max(2000).default(""),kitChecklist:z.string().max(2000).default(""),territoryCity:z.string().max(80).default(""),territorySector:z.string().max(80).default(""),territoryDays:z.number().int().min(0).max(730).default(0)}),
 z.object({type:z.literal("duplicateMission"),id:str(60)}),
 z.object({type:z.literal("trackView"),missionId:str(60)}),
 z.object({type:z.literal("toggleSavedMission"),missionId:str(60)}),
 z.object({type:z.literal("changePassword"),current:str(200),next:z.string().min(10).max(200)}),
 z.object({type:z.literal("deleteAccount"),password:str(200)}),
 z.object({type:z.literal("exportData")}),
 z.object({type:z.literal("listSessions")}),
 z.object({type:z.literal("revokeSession"),id:str(60)}),
 z.object({type:z.literal("logoutAll")}),
 z.object({type:z.literal("totpEnroll")}),
 z.object({type:z.literal("totpConfirm"),code:str(10)}),
 z.object({type:z.literal("totpDisable"),password:str(200),code:str(20)}),
 z.object({type:z.literal("totpRegenerateRecovery"),password:str(200),code:str(20)}),
 z.object({type:z.literal("unlinkProvider"),provider:str(30)}),
 z.object({type:z.literal("createOrder"),missionId:str(60),customerName:str(120),phone:str(30),city:str(80),address:str(300),qty:z.number().int().min(1).max(1000),amount:z.number().positive().max(1e9),note:z.string().max(500).default(""),repId:z.string().max(60).default(""),website:z.string().max(200).optional().default("")}),
 z.object({type:z.literal("orderStatus"),id:str(60),status:z.enum(["confirmée","en livraison","livrée payée","refusée","retour"])}),
 z.object({type:z.literal("contact"),name:str(120),email:z.string().trim().toLowerCase().email(),message:str(3000),
  phone:z.string().trim().max(30).optional().default(""),accountType:z.enum(["entreprise","commercial","partenaire","autre"]).optional().default("autre"),
  subject:z.string().trim().max(80).optional().default("Information générale"),consent:z.boolean().optional().default(false),
  website:z.string().max(200).optional().default("")}),
]);
const err=(m:string,s=400)=>Response.json({error:m},{status:s});
export async function POST(req:Request){ await dbReady(); if(crossOrigin(req)) return err("Origine non autorisée.",403); if(rateLimited(req,"actions",60)) return err("Trop de requêtes. Réessayez dans une minute.",429);
 const p=S.safeParse(await req.json().catch(()=>null)); if(!p.success) return err("Données invalides. Vérifiez les champs.");
 const a=p.data, d=db();
 if(a.type==="contact"){ if(rateLimited(req,"contact",5)) return err("Trop de demandes. Réessayez dans une minute.",429);
  if(a.website) return err("Demande rejetée.",400);
  if(!a.consent) return err("Merci d'accepter le traitement de vos informations pour envoyer la demande.");
  if(a.phone&&!/^(\+212|0)([5-7]\d{8})$/.test(a.phone.replace(/[\s-]/g,""))) return err("Numéro de téléphone marocain invalide (+212...).");
  const reference="SUP-"+newId().slice(0,8).toUpperCase();
  d.contact.push({id:reference,name:a.name,email:a.email,phone:a.phone,accountType:a.accountType,subject:a.subject,
   message:a.message,consent:true,status:"nouvelle",userId:sessionUser(req)?.id??null,at:now()});
  persist(); return Response.json({ok:true,reference}); }
 if(a.type==="createOrder"){ if(rateLimited(req,"order",10)) return err("Trop de commandes. Réessayez dans une minute.",429);
  if(a.website) return err("Demande rejetée.",400);
  if(!/^(\+212|0)([5-7]\d{8})$/.test(a.phone.replace(/[\s-]/g,""))) return err("Numéro de téléphone marocain invalide (+212...).");
  const m=d.missions.find(x=>x.id===a.missionId); if(!m||(m.status??"publiée")!=="publiée") return err("Mission introuvable ou fermée.",404);
  const rep=a.repId? d.users.find(u=>u.id===a.repId&&u.role==="rep"&&d.applications.some(x=>x.missionId===m.id&&x.repId===u.id&&x.status==="acceptée")):undefined;
  d.orders??=[]; const oid=newId(); const ref="CMD-"+oid.slice(0,8).toUpperCase();
  d.orders.unshift({id:oid,ref,missionId:m.id,missionTitle:m.title,companyId:m.companyId,repId:rep?.id,repName:rep?.name,customerName:a.customerName,phone:a.phone,city:a.city,address:a.address,qty:a.qty,amount:a.amount,note:a.note||undefined,status:"nouvelle",createdAt:now(),updatedAt:now()});
  notify(m.companyId,`Nouvelle commande COD ${ref} : ${a.amount} DH (${a.city}).`,`/dashboard#commandes`);
  if(rep) notify(rep.id,`Commande COD ${ref} attribuée : ${a.amount} DH.`,`/dashboard#commandes`);
  persist(); return Response.json({ok:true,reference:ref}); }
 const me=sessionUser(req); if(!me) return err("Connectez-vous d'abord.",401);
 // Enforcement délais (à chaque action authentifiée, pas de cron requis) :
 // vente déclarée sans décision sous 7 jours -> litige (revue), jamais
 // confirmée automatiquement. Virement en retard : signalé, jamais payé
 // automatiquement (Sellink ne détient pas les fonds, pas d'escrow).
 let swept=false;
 for(const s of d.sales){ backfillSale(s);
   if(moneyPhase(s)==="confirmation-overdue"){ s.status="litige"; swept=true;
     notify(s.repId,`Délai de confirmation dépassé (7 jours) : vente de ${s.amount} DH en revue de litige.`,"/dashboard");
     notify(s.companyId,`Délai de confirmation dépassé (7 jours) : vente de ${s.amount} DH en revue de litige. Fournissez vos preuves.`,"/dashboard"); } }
 if(swept) persist();
 switch(a.type){
  case "publishMission":{ if(me.role!=="company") return err("Seules les entreprises publient des missions.",403);
   const missionId=newId();
   d.missions.unshift({id:missionId,companyId:me.id,companyName:me.name,title:a.title,sector:a.sector,city:a.city,description:a.description,
    commission:"commission après vente confirmée",contract:"Indépendant",commissionPayer:a.commissionPayer,mode:a.mode,status:"publiée",createdAt:now().slice(0,10),views:0,
    kitText:a.kitText||undefined,kitLinks:a.kitLinks||undefined,kitChecklist:a.kitChecklist||undefined,
    territoryCity:a.territoryCity||undefined,territorySector:a.territorySector||undefined,territoryDays:a.territoryDays||undefined});
   // Alertes matching : commerciaux même ville ou même secteur (plafond 100).
   const eq=(x:string,y:string)=>x.trim().toLowerCase()===y.trim().toLowerCase();
   d.users.filter(u=>u.role==="rep"&&(eq(u.city,a.city)||eq(u.sector,a.sector))).slice(0,100)
     .forEach(u=>notify(u.id,`Nouvelle mission pour vous : « ${a.title} » (${a.city} · ${a.sector}).`,`/missions/${missionId}`));
   break; }
  case "apply":{ if(me.role!=="rep") return err("Seuls les commerciaux postulent.",403);
   const m=d.missions.find(x=>x.id===a.missionId); if(!m) return err("Mission introuvable.",404);
   if((m.status??"publiée")!=="publiée") return err("Cette mission n'accepte plus de candidatures.",409);
   if(d.applications.some(x=>x.missionId===m.id&&x.repId===me.id&&x.status!=="retirée")) return err("Vous avez déjà postulé à cette mission.",409);
   d.applications.push({id:newId(),missionId:m.id,repId:me.id,repName:me.name,message:a.message,status:"en attente",experience:a.experience,skills:a.skills,createdAt:now()});
   notify(m.companyId,`Nouvelle candidature de ${me.name} pour « ${m.title} ».`,"/dashboard"); break; }
  case "withdrawApplication":{ const app=d.applications.find(x=>x.id===a.id); if(!app) return err("Candidature introuvable.",404);
   if(app.repId!==me.id) return err("Vous ne retirez que vos candidatures.",403);
   if(app.status!=="en attente") return err("Seule une candidature en attente peut être retirée.",409);
   app.status="retirée"; const m=d.missions.find(x=>x.id===app.missionId);
   if(m) notify(m.companyId,`Candidature retirée par ${me.name} pour « ${m.title} ».`,"/dashboard"); break; }
  case "adminMissionStatus":{ const isAdmin=isAdminUser(me);
   if(!isAdmin) return err("Réservé à l'administration Sellink.",403);
   const m=d.missions.find(x=>x.id===a.id); if(!m) return err("Mission introuvable.",404); m.status=a.status; break; }
  case "adminResolveSale":{ const isAdmin=isAdminUser(me);
   if(!isAdmin) return err("Réservé à l'administration Sellink.",403);
   const s=d.sales.find(x=>x.id===a.id); if(!s) return err("Vente introuvable.",404);
   if(s.status!=="litige") return err("Seul un litige peut être tranché par l'administration.",409);
   s.status=a.status; if(a.status==="confirmée"){ s.confirmedAt=now(); s.transferDeadline=transferDeadline(s.confirmedAt); s.returnDeadline=returnDeadline(s.confirmedAt); } notify(s.repId,`Litige tranché : vente ${a.status} (${s.amount} DH).`,"/dashboard");
   notify(s.companyId,`Litige tranché : vente ${a.status} (${s.amount} DH).`,"/dashboard"); break; }
  case "decideApplication":{ const app=d.applications.find(x=>x.id===a.id); if(!app) return err("Candidature introuvable.",404);
   const m=d.missions.find(x=>x.id===app.missionId);
   if(!m||m.companyId!==me.id) return err("Vous ne pouvez décider que pour vos missions.",403);
   if(app.status!=="en attente") return err("Candidature déjà décidée.",409); app.status=a.status; notify(app.repId,`Votre candidature pour « ${m.title} » est ${a.status}.`,"/dashboard"); break; }
  case "sendMessage":{ const to=d.users.find(u=>u.id===a.toId); if(!to||to.id===me.id) return err("Destinataire invalide.");
   d.messages.push({id:newId(),fromId:me.id,toId:to.id,text:a.text,at:now(),read:false});
   notify(to.id,`Nouveau message de ${me.name}.`,`/messages?to=${me.id}`); break; }
  case "markRead":{ d.messages.forEach(m=>{ if(m.fromId===a.toId&&m.toId===me.id) m.read=true; }); break; }
  case "toggleSaved":{ if(!d.users.some(u=>u.id===a.userId)) return err("Profil introuvable.",404); if(a.userId===me.id) return err("Vous ne pouvez pas vous sauvegarder.");
   const cur=d.savedBy[me.id]??[]; d.savedBy[me.id]=cur.includes(a.userId)?cur.filter(s=>s!==a.userId):[...cur,a.userId]; break; }
  case "updateProfile":{ Object.assign(me,{name:a.name,city:a.city,sector:a.sector,bio:a.bio,skills:a.skills,languages:a.languages,experience:a.experience,phone:a.phone,ice:a.ice,rc:a.rc,cvUrl:a.cvUrl||undefined});
   d.missions.forEach(m=>{ if(m.companyId===me.id) m.companyName=me.name; }); d.applications.forEach(x=>{ if(x.repId===me.id) x.repName=me.name; }); d.sales.forEach(x=>{ if(x.repId===me.id) x.repName=me.name; }); break; }
  case "declareSale":{ if(me.role!=="rep") return err("Seuls les commerciaux déclarent une vente.",403);
   const m=d.missions.find(x=>x.id===a.missionId); if(!m) return err("Mission introuvable.",404);
   const accepted=d.applications.some(x=>x.missionId===m.id&&x.repId===me.id&&x.status==="acceptée");
   if(!accepted) return err("Déclarez une vente seulement après une candidature acceptée sur cette mission.",403);
   const dup=d.sales.some(s=>s.missionId===m.id&&s.repId===me.id&&s.clientRef.toLowerCase()===a.clientRef.toLowerCase()
     &&s.amount===a.amount&&s.status!=="refusée");
   if(dup) return err("Cette vente semble déjà déclarée (même client et même montant).",409);
   const money=saleMoney(a.amount); const total=money.commissionTotal;
   // Preuve jointe (facultative mais recommandée) : le document doit appartenir au déclarant.
   const doc=a.documentId ? (d.documents??[]).find(x=>x.id===a.documentId&&x.ownerId===me.id) : undefined;
   const saleId=newId();
   // Référence de paiement lisible, à rappeler dans le libellé du virement.
   const ref=`SLK-${new Date().getFullYear()}-${saleId.slice(0,8).toUpperCase()}`; // unique : dérivé de l'id de vente
   if(doc) doc.saleId=saleId;
   d.sales.unshift({id:saleId,missionId:m.id,missionTitle:m.title,companyId:m.companyId,repId:me.id,repName:me.name,
    amount:a.amount,clientRef:a.clientRef,evidence:a.evidence,status:"déclarée",paymentStatus:"à payer",commissionPayer:m.commissionPayer??"entreprise",
    ...money,createdAt:now(),confirmDeadline:confirmDeadline(now()),ref,
    ...(doc?{evidenceDocId:doc.id,evidenceName:doc.name}:{})});
   notify(m.companyId,`Vente déclarée par ${me.name} : ${a.amount} DH (${a.clientRef}). À confirmer.`,"/dashboard");
   mailTo(m.companyId,"declared",{saleTitle:m.title,amount:fmt(a.amount),commission:fmt(total)}); break; }
  case "decideSale":{ const s=d.sales.find(x=>x.id===a.id); if(!s) return err("Vente introuvable.",404);
   if(s.companyId!==me.id) return err("Seule l'entreprise de la mission confirme la vente.",403);
   if(s.paymentStatus==="payée") return err("Vente déjà payée : statut verrouillé.",409);
   const allowed:Record<string,string[]>={"déclarée":["confirmée","refusée","litige"],"confirmée":["litige"],"refusée":[],"litige":[]};
   if(!allowed[s.status].includes(a.status)) return err(`Transition impossible : vente ${s.status} → ${a.status}.`,409);
   if(a.status==="litige"&&s.paymentStatus!=="à payer") return err("Paiement déjà déclaré : litige impossible, contactez le support.",409);
   s.status=a.status; if(a.status==="confirmée"){ s.confirmedAt=now(); s.transferDeadline=transferDeadline(s.confirmedAt); s.returnDeadline=returnDeadline(s.confirmedAt); } notify(s.repId,`Vente ${a.status} : ${s.amount} DH. Commission = ${s.commissionTotal} DH (part du commercial = ${s.repShare} DH).`,"/dashboard");
   mailTo(s.repId,a.status==="confirmée"?"confirmed":a.status==="refusée"?"refused":"disputed",{saleTitle:s.missionTitle,amount:fmt(s.amount),commission:fmt(s.commissionTotal),repShare:fmt(s.repShare),platformShare:fmt(s.platformShare)}); break; }
  case "disputeSale":{ const s=d.sales.find(x=>x.id===a.id); if(!s) return err("Vente introuvable.",404);
   if(s.repId!==me.id) return err("Seul le commercial de la vente peut ouvrir un litige.",403);
   if(s.status!=="refusée"&&s.status!=="confirmée") return err("Litige possible seulement sur une vente confirmée ou refusée.",409);
   if(s.paymentStatus!=="à payer") return err("Paiement déjà déclaré ou payé : contactez le support.",409);
   s.status="litige"; notify(s.companyId,`Litige ouvert par ${me.name} sur la vente de ${s.amount} DH.`,"/dashboard"); break; }
  case "declarePayment":{ const s=d.sales.find(x=>x.id===a.id); if(!s) return err("Vente introuvable.",404);
   if(s.companyId!==me.id) return err("Seule l'entreprise déclare le paiement.",403);
   if(s.commissionCancelled||s.returnedAt) return err("Retour client : commission annulée, aucun paiement dû.",409);
   if(s.status!=="confirmée") return err("La vente doit être confirmée avant le paiement.");
   if(s.paymentStatus!=="à payer") return err("Paiement déjà déclaré ou payé.",409); s.paymentStatus="paiement déclaré"; s.paymentDeclaredAt=now(); notify(s.repId,`Paiement déclaré pour la vente de ${s.amount} DH. Confirmez la réception.`,"/dashboard");
   mailTo(s.repId,"payment-declared",{saleTitle:s.missionTitle,amount:fmt(s.amount),repShare:fmt(s.repShare),platformShare:fmt(s.platformShare)}); break; }
  case "confirmPayment":{ const s=d.sales.find(x=>x.id===a.id); if(!s) return err("Vente introuvable.",404);
   if(s.repId!==me.id) return err("Seul le commercial confirme la réception.",403);
   if(s.paymentStatus!=="paiement déclaré") return err("Aucun paiement déclaré pour cette vente.");
   s.paymentStatus="payée"; s.paidAt=now(); notify(s.companyId,`Réception du paiement confirmée par ${me.name} (${s.amount} DH).`,"/dashboard");
   mailTo(s.companyId,"paid",{saleTitle:s.missionTitle,amount:fmt(s.amount),commission:fmt(s.commissionTotal)}); break; }
  case "returnSale":{ const s=d.sales.find(x=>x.id===a.id); if(!s) return err("Vente introuvable.",404);
   if(s.companyId!==me.id) return err("Seule l'entreprise déclare un retour client.",403);
   backfillSale(s);
   if(!canReturn(s)) return err("Retour impossible : fenêtre de 14 jours après confirmation dépassée, vente non confirmée ou déjà payée. Contactez le support.",409);
   s.returnedAt=now(); s.returnReason=a.reason; s.commissionCancelled=true;
   notify(s.repId,`Retour client sous 14 jours : commission annulée pour la vente de ${s.amount} DH.`,"/dashboard");
   break; }
  case "orderStatus":{ const o=(d.orders??[]).find(x=>x.id===a.id); if(!o) return err("Commande introuvable.",404);
   if(o.companyId!==me.id) return err("Seule l'entreprise gère ses commandes.",403);
   const allowed:Record<string,string[]>={"nouvelle":["confirmée","refusée"],"confirmée":["en livraison","refusée"],"en livraison":["livrée payée","retour"],"livrée payée":["retour"],"refusée":[],"retour":[]};
   if(!allowed[o.status].includes(a.status)) return err(`Transition impossible : ${o.status} → ${a.status}.`,409);
   o.status=a.status; o.updatedAt=now();
   if(a.status==="livrée payée"&&o.repId&&!o.saleId){ const money=saleMoney(o.amount); const saleId=newId();
     d.sales.unshift({id:saleId,missionId:o.missionId,missionTitle:o.missionTitle,companyId:o.companyId,repId:o.repId,repName:o.repName??"",amount:o.amount,clientRef:o.ref,evidence:"Commande COD livrée et payée ("+o.ref+")",status:"confirmée",paymentStatus:"à payer",commissionPayer:"entreprise",...money,createdAt:now(),confirmedAt:now(),transferDeadline:transferDeadline(now()),returnDeadline:returnDeadline(now()),ref:"SLK-"+new Date().getFullYear()+"-"+saleId.slice(0,8).toUpperCase()});
     o.saleId=saleId; notify(o.repId,`Commande ${o.ref} livrée payée : vente confirmée ${o.amount} DH.`,"/dashboard"); }
   if(a.status==="retour"&&o.saleId){ const sale=d.sales.find(x=>x.id===o.saleId); if(sale&&sale.paymentStatus!=="payée"){ sale.returnedAt=now(); sale.commissionCancelled=true; } }
   break; }
  case "inviteRep":{ if(me.role!=="company") return err("Seules les entreprises invitent des commerciaux.",403);
   const m=d.missions.find(x=>x.id===a.missionId&&x.companyId===me.id); if(!m) return err("Mission introuvable ou pas à vous.",404);
   const rep=d.users.find(u=>u.id===a.repId&&u.role==="rep"); if(!rep) return err("Commercial introuvable.",404);
   notify(rep.id,`Invitation : ${me.name} vous invite à postuler à « ${m.title} ».`,`/missions/${m.id}`); break; }
  case "missionStatus":{ const m=d.missions.find(x=>x.id===a.id); if(!m) return err("Mission introuvable.",404);
   if(m.companyId!==me.id) return err("Vous ne gérez que vos missions.",403); m.status=a.status; break; }
  case "editMission":{ const m=d.missions.find(x=>x.id===a.id); if(!m) return err("Mission introuvable.",404);
   if(m.companyId!==me.id) return err("Vous ne modifiez que vos missions.",403);
   Object.assign(m,{title:a.title,sector:a.sector,city:a.city,description:a.description,kitText:a.kitText||undefined,kitLinks:a.kitLinks||undefined,kitChecklist:a.kitChecklist||undefined,territoryCity:a.territoryCity||undefined,territorySector:a.territorySector||undefined,territoryDays:a.territoryDays||undefined}); break; }
  case "duplicateMission":{ const m=d.missions.find(x=>x.id===a.id); if(!m) return err("Mission introuvable.",404);
   if(m.companyId!==me.id) return err("Vous ne dupliquez que vos missions.",403);
   d.missions.unshift({...m,id:newId(),title:m.title+" (copie)",status:"publiée",createdAt:now().slice(0,10),views:0}); break; }
  case "trackView":{ const m=d.missions.find(x=>x.id===a.missionId); if(m&&m.companyId!==me.id){ m.views=(m.views??0)+1; } break; }
  case "toggleSavedMission":{ if(!d.missions.some(m=>m.id===a.missionId)) return err("Mission introuvable.",404);
   d.savedMissionsBy??={}; const cur=d.savedMissionsBy[me.id]??[];
   d.savedMissionsBy[me.id]=cur.includes(a.missionId)?cur.filter(s=>s!==a.missionId):[...cur,a.missionId]; break; }
  case "exportData":{ return Response.json({exportedAt:now(),profile:publicUser(me),
   missions:d.missions.filter(m=>m.companyId===me.id),
   applications:d.applications.filter(x=>x.repId===me.id),
   sales:d.sales.filter(s=>s.companyId===me.id||s.repId===me.id),
   messages:d.messages.filter(m=>m.fromId===me.id||m.toId===me.id),prospects:(d.prospects??[]).filter(x=>x.repId===me.id)}); }
  case "changePassword":{ if(!(await checkPw(a.current,me.passwordHash))) return err("Mot de passe actuel incorrect.");
   if(!passwordStrength(a.next).ok) return err("Mot de passe trop faible : 10 caractères, majuscule, minuscule et chiffre.");
   me.passwordHash=await hashPw(a.next); revokeAllSessions(me); notify(me.id,"Mot de passe mis à jour. Toutes les sessions ont été fermées.","/parametres");
   persist(); return Response.json({ok:true,reauth:true},{headers:{"Set-Cookie":cookieHeader(null)}}); }
  case "listSessions":{ return Response.json({sessions:listSessions(me.id,currentSessionId(req))}); }
  case "revokeSession":{ if(!revokeSession(me.id,a.id)) return err("Session introuvable.",404); break; }
  case "logoutAll":{ revokeAllSessions(me); persist();
   return Response.json({ok:true},{headers:{"Set-Cookie":cookieHeader(null)}}); }
  case "totpEnroll":{
   // Déjà activée : jamais d'écrasement silencieux (une session volée ne doit
   // pas pouvoir désactiver la 2FA). Désactiver d'abord (mot de passe + code).
   if(me.totpEnabled) return err("Double authentification déjà activée. Désactivez-la d'abord pour changer d'application.",409);
   if(me.demo) return err("Les comptes démo ne peuvent pas activer la double authentification.",403);
   me.totpPendingSecret=newTotpSecret(); persist();
   return Response.json({ok:true,secret:me.totpPendingSecret,otpauth:`otpauth://totp/Sellink:${encodeURIComponent(me.email)}?secret=${me.totpPendingSecret}&issuer=Sellink&digits=6&period=30`}); }
  case "totpConfirm":{ const pending=me.totpPendingSecret;
   const step=pending?totpStep(pending,a.code):null;
   if(!pending||step===null) return err("Code TOTP invalide.");
   me.totpSecret=pending; me.totpPendingSecret=undefined; me.totpEnabled=true;
   me.totpLastStep=step; // le code de confirmation ne peut pas être rejoué à la connexion
   const codes=newRecoveryCodes(); me.recoveryHashes=codes.map(hashRecovery);
   notify(me.id,"Double authentification activée : un code sera exigé à chaque connexion (mot de passe et OAuth).","/parametres");
   persist(); return Response.json({ok:true,recoveryCodes:codes,recoveryRemaining:codes.length}); }
  case "totpDisable":{ if(!(await checkPw(a.password,me.passwordHash))) return err("Mot de passe incorrect.",403);
   const codeOk=me.totpSecret&&verifyTotp(me.totpSecret,a.code);
   const recIdx=recoveryIndex(me.recoveryHashes,a.code);
   if(!codeOk&&recIdx<0) return err("Code invalide.");
   me.totpEnabled=false; me.totpSecret=undefined; me.totpPendingSecret=undefined; me.totpLastStep=undefined; me.recoveryHashes=[];
   d.totpChallenges=(d.totpChallenges??[]).filter(c=>c.userId!==me.id);
   notify(me.id,"Double authentification désactivée.","/parametres"); break; }
  case "totpRegenerateRecovery":{ if(!me.totpEnabled||!me.totpSecret) return err("Double authentification non activée.",409);
   if(!(await checkPw(a.password,me.passwordHash))) return err("Mot de passe incorrect.",403);
   if(!verifyTotp(me.totpSecret,a.code)) return err("Code TOTP invalide.");
   const codes=newRecoveryCodes(); me.recoveryHashes=codes.map(hashRecovery);
   notify(me.id,"Nouveaux codes de récupération générés : les anciens ne fonctionnent plus.","/parametres");
   persist(); return Response.json({ok:true,recoveryCodes:codes,recoveryRemaining:codes.length}); }
  case "unlinkProvider":{ const methods=["password",...(me.oauthProviders??[]).map(x=>x.provider)];
   if(!canUnlink(methods,a.provider)) return err("Impossible de retirer le dernier moyen de connexion.",409);
   me.oauthProviders=(me.oauthProviders??[]).filter(x=>x.provider!==a.provider); break; }
  case "deleteAccount":{ if(!(await checkPw(a.password,me.passwordHash))) return err("Mot de passe incorrect.",403);
   const myMissionIds=d.missions.filter(m=>m.companyId===me.id).map(m=>m.id);
   d.users=d.users.filter(u=>u.id!==me.id);
   d.missions=d.missions.filter(m=>m.companyId!==me.id);
   d.applications=d.applications.filter(x=>x.repId!==me.id&&!myMissionIds.includes(x.missionId));
   d.sales.forEach(x=>{ if(x.repId===me.id) x.repName="Compte supprimé";
     if(x.companyId===me.id){ x.clientRef="Compte supprimé"; x.evidence=""; } });
   d.documents=(d.documents??[]).filter(x=>x.ownerId!==me.id);
   d.emailTokens=(d.emailTokens??[]).filter(x=>x.userId!==me.id);
   d.sessions=(d.sessions??[]).filter(x=>x.userId!==me.id); d.totpChallenges=(d.totpChallenges??[]).filter(x=>x.userId!==me.id);
   Object.keys(d.savedBy).forEach(k=>{ d.savedBy[k]=d.savedBy[k].filter(id=>id!==me.id); });
   if(d.savedMissionsBy) Object.keys(d.savedMissionsBy).forEach(k=>{ d.savedMissionsBy![k]=d.savedMissionsBy![k].filter(id=>!myMissionIds.includes(id)); });
   d.contact.forEach(c=>{ if(c.userId===me.id) c.userId=null; });
   d.messages=d.messages.filter(m=>m.fromId!==me.id&&m.toId!==me.id);
   d.notifications=d.notifications.filter(n=>n.userId!==me.id); d.prospects=(d.prospects??[]).filter(x=>x.repId!==me.id);
   delete d.savedBy[me.id]; if(d.savedMissionsBy) delete d.savedMissionsBy[me.id];
   persist(); return Response.json({ok:true,deleted:true},{headers:{"Set-Cookie":cookieHeader(null)}}); }
  case "addProspect":{ if(me.role!=="rep") return err("Seuls les commerciaux gèrent un pipeline de prospects.",403);
   const contactHash=sha("prospect:"+normalizeContact(a.contact));
   if(!normalizeContact(a.contact)) return err("Contact invalide (téléphone ou e-mail).");
   d.prospects??=[];
   if(d.prospects.some(x=>x.repId===me.id&&x.contactHash===contactHash&&x.stage!=="perdu")) return err("Ce prospect est déjà dans votre pipeline.",409);
   d.prospects.unshift({id:newId(),repId:me.id,name:a.name,contactHash,stage:a.stage,relanceAt:a.relanceAt||undefined,note:a.note||undefined,missionId:a.missionId||undefined,createdAt:now(),updatedAt:now()});
   break; }
  case "moveProspect":{ const pr=(d.prospects??[]).find(x=>x.id===a.id); if(!pr) return err("Prospect introuvable.",404);
   if(pr.repId!==me.id) return err("Vous ne gérez que vos prospects.",403); pr.stage=a.stage; pr.updatedAt=now(); break; }
  case "updateProspect":{ const pr=(d.prospects??[]).find(x=>x.id===a.id); if(!pr) return err("Prospect introuvable.",404);
   if(pr.repId!==me.id) return err("Vous ne gérez que vos prospects.",403);
   pr.relanceAt=a.relanceAt||undefined; pr.note=a.note||undefined; pr.updatedAt=now(); break; }
  case "deleteProspect":{ const pr=(d.prospects??[]).find(x=>x.id===a.id); if(!pr) return err("Prospect introuvable.",404);
   if(pr.repId!==me.id) return err("Vous ne gérez que vos prospects.",403);
   d.prospects=(d.prospects??[]).filter(x=>x.id!==a.id); break; }
  case "markNotificationsRead":{ d.notifications.forEach(n=>{ if(n.userId===me.id) n.read=true; }); break; }
 }
 persist(); return Response.json(view(me)); }
