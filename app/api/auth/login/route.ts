import { z } from "zod";
import { db, checkPw, cookieHeader, rateLimited, view, crossOrigin, hashPw, dbReady, persist, needsRehash } from "@/lib/server";
let DUMMY="";
const S=z.object({email:z.string().trim().toLowerCase().email(),password:z.string().min(1).max(200)});
export async function POST(req:Request){ await dbReady(); if(crossOrigin(req)) return Response.json({error:"Origine non autorisée."},{status:403}); if(rateLimited(req,"login",15)) return Response.json({error:"Trop de tentatives. Réessayez dans une minute."},{status:429});
 const p=S.safeParse(await req.json().catch(()=>null));
 if(!p.success) return Response.json({error:"Email ou mot de passe incorrect."},{status:400});
 const u=db().users.find(x=>x.email===p.data.email);
 if(!u){ DUMMY=DUMMY||hashPw("compte-inexistant"); checkPw(p.data.password,DUMMY); return Response.json({error:"Email ou mot de passe incorrect."},{status:401}); } if(u.demo||!checkPw(p.data.password,u.passwordHash)) return Response.json({error:"Email ou mot de passe incorrect."},{status:401});
 if(needsRehash(u.passwordHash)){ u.passwordHash=hashPw(p.data.password); } persist();
 return Response.json(view(u),{headers:{"Set-Cookie":cookieHeader(u.id,req)}}); }
