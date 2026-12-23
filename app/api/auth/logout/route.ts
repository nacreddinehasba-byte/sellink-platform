import { cookieHeader, view } from "@/lib/server";
export async function POST(){ return Response.json(view(null),{headers:{"Set-Cookie":cookieHeader(null)}}); }
