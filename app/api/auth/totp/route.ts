import { z } from "zod";
import {
  dbReady, persist, view, crossOrigin, rateLimited, cookieHeader,
  readTotpPending, bumpTotpAttempt, consumeTotpPending, totpPendingCookie,
  verifySecondFactor, notify,
} from "@/lib/server";

// Étape 2 de connexion quand la double authentification est activée.
// Le cookie sellink_totp_pending (signé, 5 min, 5 essais, usage unique)
// prouve que le mot de passe OU OAuth a déjà été validé. Sans lui, aucun
// code n'est même vérifié et aucune session n'est émise.
const S = z.object({ code: z.string().trim().min(6).max(20) });

export async function POST(req: Request) {
  await dbReady();
  if (crossOrigin(req)) return Response.json({ error: "Origine non autorisée." }, { status: 403 });
  if (rateLimited(req, "totp-login", 10)) return Response.json({ error: "Trop de tentatives. Réessayez dans une minute." }, { status: 429 });
  const p = S.safeParse(await req.json().catch(() => null));
  if (!p.success) return Response.json({ error: "Code invalide.", totpRequired: true }, { status: 400 });
  const pending = readTotpPending(req);
  if (!pending) {
    return Response.json(
      { error: "Session de vérification expirée : reconnectez-vous avec votre mot de passe." },
      { status: 401, headers: { "Set-Cookie": totpPendingCookie(null) } },
    );
  }
  const { user, challengeId } = pending;
  const method = verifySecondFactor(user, p.data.code);
  if (!method) {
    const attempts = bumpTotpAttempt(challengeId);
    const exhausted = attempts >= 5;
    return Response.json(
      { error: exhausted ? "Trop de codes incorrects : reconnectez-vous." : "Code incorrect ou déjà utilisé. Réessayez avec le code actuel.", totpRequired: !exhausted },
      { status: 401, headers: exhausted ? { "Set-Cookie": totpPendingCookie(null) } : undefined },
    );
  }
  consumeTotpPending(challengeId);
  if (method === "recovery") {
    notify(user.id, `Connexion avec un code de récupération. Il vous en reste ${(user.recoveryHashes ?? []).length}. Régénérez-en dans Paramètres > Sécurité si besoin.`, "/parametres");
  }
  persist();
  const headers = new Headers();
  headers.append("Set-Cookie", cookieHeader(user.id, req));
  headers.append("Set-Cookie", totpPendingCookie(null));
  return Response.json(view(user), { headers });
}
