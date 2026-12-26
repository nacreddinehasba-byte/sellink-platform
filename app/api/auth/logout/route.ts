import { cookieHeader, view, crossOrigin, dbReady, sessionUser, currentSessionId, revokeSession, persist } from "@/lib/server";
export async function POST(req:Request){ await dbReady(); if(crossOrigin(req)) return Response.json({error:"Origine non autorisée."},{status:403});
 const me=sessionUser(req); const sid=currentSessionId(req);
 if(me&&sid) revokeSession(me.id,sid); persist();
 return Response.json(view(null),{headers:{"Set-Cookie":cookieHeader(null)}}); }
