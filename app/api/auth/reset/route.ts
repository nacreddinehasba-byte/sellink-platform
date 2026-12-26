import { z } from "zod"; import { randomBytes } from "crypto";
import { db, persist, hashPw, rateLimited, sha, crossOrigin, createEmailToken, dbReady, revokeAllSessions } from "@/lib/server";
import { sendEmail, resetEmail } from "@/lib/email";
import { passwordStrength } from "@/lib/security";
// Demande : génère un jeton (envoyé par email quand Resend est branché).
// Réponse toujours identique pour ne pas révéler les emails inscrits.
export async function POST(req:Request){ await dbReady(); if(crossOrigin(req)) return Response.json({error:"Origine non autorisée."},{status:403}); if(rateLimited(req,"reset",5)) return Response.json({ok:true});
 const p=z.object({email:z.string().trim().toLowerCase().email()}).safeParse(await req.json().catch(()=>null));
 if(p.success){ const u=db().users.find(x=>x.email===p.data.email);
  if(u){ const token=randomBytes(24).toString("hex"); u.resetHash=sha(token); u.resetExp=Date.now()+3600e3;
   createEmailToken(u.id,"reset",3600e3); persist();
   try{ await sendEmail({...resetEmail(u,token),to:u.email}); }catch{} } else { sha(randomBytes(24).toString("hex")); } }
 return Response.json({ok:true,message:"Si un compte existe avec cet email, un lien de réinitialisation sera envoyé."}); }
export async function PUT(req:Request){ await dbReady(); if(crossOrigin(req)||rateLimited(req,"reset-put",10)) return Response.json({error:"Trop de tentatives."},{status:429}); const p=z.object({token:z.string().min(10),password:z.string().min(10).max(200)}).safeParse(await req.json().catch(()=>null));
 if(!p.success) return Response.json({error:"Lien invalide ou mot de passe trop court (8 caractères minimum)."},{status:400});
 const u=db().users.find(x=>x.resetHash===sha(p.data.token)&&(x.resetExp??0)>Date.now());
 if(!u) return Response.json({error:"Lien expiré. Demandez un nouveau lien."},{status:400});
 if(!passwordStrength(p.data.password).ok) return Response.json({error:"Mot de passe trop faible : 10 caractères, majuscule, minuscule et chiffre."},{status:400});
 u.passwordHash=await hashPw(p.data.password); u.resetHash=undefined; u.resetExp=undefined;
 revokeAllSessions(u); persist();
 return Response.json({ok:true}); }
