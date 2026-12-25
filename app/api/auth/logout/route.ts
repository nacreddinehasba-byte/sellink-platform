import { cookieHeader, view, crossOrigin, dbReady } from "@/lib/server";
export async function POST(req:Request){ await dbReady(); if(crossOrigin(req)) return Response.json({error:"Origine non autorisée."},{status:403}); return Response.json(view(null),{headers:{"Set-Cookie":cookieHeader(null)}}); }
