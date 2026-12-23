import { sessionUser, view } from "@/lib/server";
export const dynamic="force-dynamic";
export async function GET(req:Request){ return Response.json(view(sessionUser(req))); }
