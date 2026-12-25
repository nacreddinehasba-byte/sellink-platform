import { sessionUser, rateLimited, crossOrigin, createEmailToken, persist, dbReady } from "@/lib/server";
import { sendEmail, verifyEmail } from "@/lib/email";
// Renvoi de l'e-mail de vérification (utilisateur connecté, 3 fois par heure).
export async function POST(req: Request) {
  await dbReady();
  if (crossOrigin(req)) return Response.json({ error: "Origine non autorisée." }, { status: 403 });
  const me = sessionUser(req);
  if (!me) return Response.json({ error: "Connexion requise." }, { status: 401 });
  if (me.emailVerified) return Response.json({ ok: true, alreadyVerified: true });
  if (rateLimited(req, "resend-verify", 3, 3600e3)) return Response.json({ error: "Trop de demandes. Réessayez dans une heure." }, { status: 429 });
  const token = createEmailToken(me.id, "verify", 24 * 3600e3);
  persist();
  const mail = await sendEmail({ ...verifyEmail(me, token), to: me.email });
  return Response.json({ ok: true, simulated: mail.simulated });
}
