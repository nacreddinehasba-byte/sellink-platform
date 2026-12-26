import { z } from "zod";
import { db, persist, hashPw, newId, cookieHeader, rateLimited, view, crossOrigin, createEmailToken, dbReady } from "@/lib/server";
import { sendEmail, welcomeEmail, verifyEmail } from "@/lib/email";
import { passwordStrength } from "@/lib/security";
const S=z.object({role:z.enum(["company","rep"]),name:z.string().trim().min(2).max(120),
 email:z.string().trim().toLowerCase().email(),password:z.string().min(10).max(200),
 city:z.string().trim().min(1).max(80),sector:z.string().trim().min(1).max(80),
 bio:z.string().max(2000).default(""),skills:z.string().max(500).default(""),
 languages:z.string().max(200).default(""),experience:z.string().max(80).default(""),
 phone:z.string().trim().regex(/^(\+212|0)([5-7]\d{8})$/,"Numéro marocain invalide (+212…).").optional().or(z.literal("")),
 ice:z.string().trim().regex(/^\d{15}$/).optional().or(z.literal("")),
 rc:z.string().trim().max(30).optional().or(z.literal("")),
 contactName:z.string().max(120).default(""),position:z.string().max(120).default(""),
 website:z.string().max(300).default(""),products:z.string().max(1000).default(""),
 targetCustomers:z.string().max(500).default(""),targetCities:z.string().max(500).default(""),
 preferredProfiles:z.string().max(500).default(""),title:z.string().max(160).default(""),
 preferences:z.string().max(500).default(""),marketingConsent:z.boolean().default(false)});
export async function POST(req:Request){ await dbReady(); if(crossOrigin(req)) return Response.json({error:"Origine non autorisée."},{status:403}); if(rateLimited(req,"register",15)) return Response.json({error:"Trop de tentatives. Réessayez dans une minute."},{status:429});
 const p=S.safeParse(await req.json().catch(()=>null));
 if(!p.success) return Response.json({error:"Vérifiez les champs : email valide, mot de passe de 8 caractères minimum, téléphone marocain (+212…), ICE de 15 chiffres si renseigné."},{status:400});
 const strength=passwordStrength(p.data.password);
 if(!strength.ok) return Response.json({error:"Mot de passe trop faible : "+strength.reason},{status:400});
 const d=db(); if(d.users.some(u=>u.email===p.data.email)){ await hashPw(p.data.password);
   return Response.json({error:"Inscription impossible avec ces informations. Si vous avez déjà un compte, connectez-vous ou réinitialisez votre mot de passe."},{status:400}); }
 const {password,...rest}=p.data; const user={id:newId(),...rest,verificationStatus:"unverified" as const,emailVerified:false,isAdmin:false,createdAt:new Date().toISOString(),passwordHash:await hashPw(password)};
 d.users.push(user);
 const token=createEmailToken(user.id,"verify",24*3600e3);
 persist();
 // Emails transactionnels : Resend en production, outbox locale sinon.
 // On attend l'envoi (en serverless, une promesse non attendue peut être coupée).
 try{ await Promise.all([welcomeEmail(user),verifyEmail(user,token)].map(m=>sendEmail({...m,to:user.email}))); }catch{}
 return Response.json(view(user),{headers:{"Set-Cookie":cookieHeader(user.id,req)}}); }
