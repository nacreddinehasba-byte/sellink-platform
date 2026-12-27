import { z } from "zod";
import { db, persist, hashPw, cookieHeader, rateLimited, view, crossOrigin, now, notify, dbReady } from "@/lib/server";
import { timingEqual } from "@/lib/security";
import { saleMoney, confirmDeadline, transferDeadline, returnDeadline } from "@/lib/money";
// Comptes de démonstration pour la soutenance : étiquetés démo, aucun email réel,
// données d'exemple visibles dans les deux tableaux de bord.
// Gate serveur = même flag que l'UI (/connexion) : sans SELLINK_DEMO_PASSWORD,
// l'endpoint est fermé en production (403), pas seulement masqué dans l'UI.
export async function POST(req:Request){
 if(!process.env.SELLINK_DEMO_PASSWORD) return Response.json({error:"Comptes de démonstration désactivés sur cet environnement."},{status:403});
 await dbReady();
 if(crossOrigin(req)) return Response.json({error:"Origine non autorisée."},{status:403});
 if(rateLimited(req,"demo",20)) return Response.json({error:"Trop de tentatives."},{status:429});
 const p=z.object({role:z.enum(["company","rep"]),password:z.string().max(200)}).safeParse(await req.json().catch(()=>null));
 if(!p.success||!timingEqual(p.data.password,process.env.SELLINK_DEMO_PASSWORD)) return Response.json({error:"Accès démo refusé."},{status:401});
 const d=db();
 const ensure=async(id:string,fields:Record<string,unknown>)=>{ let u=d.users.find(x=>x.id===id);
  if(u){ u.passwordHash=await hashPw(process.env.SELLINK_DEMO_PASSWORD!); } if(!u){ u={id,passwordHash:await hashPw(process.env.SELLINK_DEMO_PASSWORD!),demo:true,...fields} as never; d.users.push(u); } return u; };
 const co=await ensure("demo-co1",{name:"Entreprise démo — Cosmétiques",email:"demo-entreprise@sellink.local",role:"company",city:"Casablanca",sector:"Cosmétiques",bio:"Profil de démonstration.",skills:"",languages:"Français, Darija",experience:""});
 const rep=await ensure("demo-rep1",{name:"Commercial démo — Casablanca",email:"demo-commercial@sellink.local",role:"rep",city:"Casablanca",sector:"Cosmétiques",bio:"Profil de démonstration : prospection terrain.",skills:"Prospection, négociation",languages:"Darija, Français",experience:"3 ans",availability:"Disponible",title:"Agent commercial terrain"});
 if(!d.missions.some(m=>m.id==="demo-m1")) d.missions.unshift({id:"demo-m1",companyId:co.id,companyName:co.name,title:"Mission démo : vendre une crème aux boutiques",sector:"Cosmétiques",city:"Casablanca",description:"Exemple de mission. Commission après vente confirmée : commission partagée.",commission:"commission après vente confirmée",contract:"Indépendant",createdAt:"2026-12-23",status:"publiée",mode:"Terrain",demo:true});
 if(!d.applications.some(a=>a.id==="demo-app1")) d.applications.push({id:"demo-app1",missionId:"demo-m1",repId:rep.id,repName:rep.name,message:"Candidature de démonstration : je peux commencer lundi.",status:"acceptée",experience:"3 ans terrain",skills:"Prospection",createdAt:now()});
 if(!d.sales.some(s=>s.id==="demo-sale1")) d.sales.unshift({id:"demo-sale1",missionId:"demo-m1",missionTitle:"Mission démo : vendre une crème aux boutiques",companyId:co.id,repId:rep.id,repName:rep.name,amount:10000,clientRef:"Boutique démo — facture 001",evidence:"Facture de démonstration",status:"confirmée",paymentStatus:"à payer",commissionPayer:"entreprise",...saleMoney(10000),createdAt:now(),confirmedAt:now(),confirmDeadline:confirmDeadline(now()),transferDeadline:transferDeadline(now()),returnDeadline:returnDeadline(now())});
 if(!d.messages.some(m=>m.id==="demo-msg1")) d.messages.push({id:"demo-msg1",fromId:co.id,toId:rep.id,text:"Message de démonstration : bienvenue, on commence lundi.",at:now(),read:false});
 notify(p.data.role==="company"?co.id:rep.id,"Démonstration : vente confirmée de 10 000 DH — commission 1 000 DH (700 commercial + 300 Sellink), paiement sous 15 jours.","/dashboard#paiements");
 persist();
 const me=p.data.role==="company"?co:rep;
 if(me.totpEnabled) return Response.json({error:"Accès démo refusé."},{status:403}); // un compte démo ne contourne jamais la double authentification
 return Response.json(view(me),{headers:{"Set-Cookie":cookieHeader(me.id,req)}});
}
