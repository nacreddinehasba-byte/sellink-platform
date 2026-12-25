import { db, persist, consumeEmailToken, crossOrigin, rateLimited } from "@/lib/server";
// Confirmation d'adresse e-mail : lien à usage unique envoyé à l'inscription.
// GET → redirection vers les paramètres (parcours humain) ; JSON si demandé.
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  if (rateLimited(req, "verify", 30)) return Response.json({ error: "Trop de tentatives." }, { status: 429 });
  const url = new URL(req.url);
  const token = url.searchParams.get("token") ?? "";
  const wantsJson = (req.headers.get("accept") ?? "").includes("application/json");
  if (!token) return wantsJson ? Response.json({ error: "Jeton manquant." }, { status: 400 }) : Response.redirect(new URL("/parametres?email=invalide", url), 303);
  const user = consumeEmailToken(token, "verify");
  if (!user) return wantsJson ? Response.json({ error: "Lien expiré ou déjà utilisé." }, { status: 400 }) : Response.redirect(new URL("/parametres?email=expire", url), 303);
  user.emailVerified = true;
  persist();
  return wantsJson ? Response.json({ ok: true, email: user.email, emailVerified: true }) : Response.redirect(new URL("/parametres?email=verifie", url), 303);
}

// POST (JSON) : permet aux tests et aux clients API de vérifier sans redirection.
export async function POST(req: Request) {
  if (crossOrigin(req)) return Response.json({ error: "Origine non autorisée." }, { status: 403 });
  if (rateLimited(req, "verify-post", 30)) return Response.json({ error: "Trop de tentatives." }, { status: 429 });
  const body = await req.json().catch(() => ({})) as { token?: string };
  const user = body.token ? consumeEmailToken(body.token, "verify") : null;
  if (!user) return Response.json({ error: "Lien expiré ou déjà utilisé." }, { status: 400 });
  user.emailVerified = true;
  persist();
  return Response.json({ ok: true, email: user.email, emailVerified: true });
}

// Utilitaire interne : existence d'un compte (jamais exposé publiquement).
export function OPTIONS() { return new Response(null, { status: 204, headers: { Allow: "GET, POST" } }); }
void db;
