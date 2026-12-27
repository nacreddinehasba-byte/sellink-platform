import { z } from "zod";
import { timingEqual } from "@/lib/security";
import {
  db, checkPw, cookieHeader, rateLimited, view, crossOrigin, hashPw,
  dbReady, persist, needsRehash, totpRequired, totpPendingCookie,
  verifySecondFactor, notify,
} from "@/lib/server";

let DUMMY = "";
// code optionnel : connexion en une étape pour les clients API. Sans code,
// si la double authentification est activée, on émet un défi en attente
// (cookie signé 5 min) et AUCUNE session — l'étape 2 est /api/auth/totp.
const S = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(200),
  code: z.string().trim().min(6).max(20).optional(),
});

export async function POST(req: Request) {
  await dbReady();
  if (crossOrigin(req)) return Response.json({ error: "Origine non autorisée." }, { status: 403 });
  if (rateLimited(req, "login", 15)) return Response.json({ error: "Trop de tentatives. Réessayez dans une minute." }, { status: 429 });
  const p = S.safeParse(await req.json().catch(() => null));
  if (!p.success) return Response.json({ error: "Email ou mot de passe incorrect." }, { status: 400 });
  const u = db().users.find(x => x.email === p.data.email);
  if (!u) {
    DUMMY = DUMMY || await hashPw("compte-inexistant");
    await checkPw(p.data.password, DUMMY);
    return Response.json({ error: "Email ou mot de passe incorrect." }, { status: 401 });
  }
  // Comptes démo : connexion par email uniquement si la gate démo est activée
  // (SELLINK_DEMO_PASSWORD défini) ET mot de passe = valeur de l'env. Sans env,
  // un compte démo ne peut jamais se connecter, même avec un ancien hash.
  const demoOk = !!u.demo && !!process.env.SELLINK_DEMO_PASSWORD && timingEqual(p.data.password, process.env.SELLINK_DEMO_PASSWORD);
  if (u.demo && !demoOk) return Response.json({ error: "Email ou mot de passe incorrect." }, { status: 401 });
  if (!u.demo && !(await checkPw(p.data.password, u.passwordHash)))
    return Response.json({ error: "Email ou mot de passe incorrect." }, { status: 401 });
  if (demoOk) u.passwordHash = await hashPw(process.env.SELLINK_DEMO_PASSWORD!);
  if (needsRehash(u.passwordHash)) u.passwordHash = await hashPw(p.data.password);

  // Double authentification : le mot de passe seul ne donne JAMAIS de session.
  if (totpRequired(u)) {
    if (!p.data.code) {
      persist();
      return Response.json(
        { error: "Double authentification requise : entrez le code de votre application.", totpRequired: true },
        { status: 401, headers: { "Set-Cookie": totpPendingCookie(u.id) } },
      );
    }
    const method = verifySecondFactor(u, p.data.code);
    if (!method) {
      persist();
      return Response.json(
        { error: "Code de double authentification incorrect ou déjà utilisé.", totpRequired: true },
        { status: 401, headers: { "Set-Cookie": totpPendingCookie(u.id) } },
      );
    }
    if (method === "recovery") {
      notify(u.id, `Connexion avec un code de récupération. Il vous en reste ${(u.recoveryHashes ?? []).length}.`, "/parametres");
    }
  }
  persist();
  return Response.json(view(u), { headers: { "Set-Cookie": cookieHeader(u.id, req) } });
}
