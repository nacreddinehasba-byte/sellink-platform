import { NextResponse } from "next/server";
import { trackView, rateLimited, crossOrigin, dbReady } from "@/lib/server";

// Compteur de pages maison : aucune adresse IP, aucun cookie, aucun identifiant.
// On n'enregistre qu'un couple (chemin normalisé, jour) et son nombre de vues.
export const dynamic = "force-dynamic";

const ALLOWED = /^\/[\w\-/]{0,80}$/;

export async function POST(req: Request) {
  await dbReady();
  if (crossOrigin(req)) return NextResponse.json({ ok: false }, { status: 403 });
  if (rateLimited(req, "track", 90)) return NextResponse.json({ ok: true, throttled: true });

  const body = (await req.json().catch(() => null)) as { path?: unknown } | null;
  const raw = typeof body?.path === "string" ? body.path : "";
  // Normalisation : chemin seul, pas de requête, pas de ressources techniques.
  const path = raw.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";
  if (!ALLOWED.test(path) || /^\/(api|_next|favicon|icon|manifest|robots|sitemap)/.test(path)) {
    // 204 : rien à stocker, et aucun corps de réponse (interdit avec ce statut).
    return new NextResponse(null, { status: 204 });
  }

  const stored = trackView(path.slice(0, 80));
  return NextResponse.json({ ok: true, stored });
}
