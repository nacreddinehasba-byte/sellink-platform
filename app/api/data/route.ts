import { sessionUser, view, dbReady } from "@/lib/server";
export const dynamic="force-dynamic";
export async function GET(req:Request){ await dbReady(); return Response.json(view(sessionUser(req))); }
