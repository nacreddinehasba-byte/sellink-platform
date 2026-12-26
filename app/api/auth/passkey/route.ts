import { randomBytes } from "crypto";
import { z } from "zod";
import {
  db, persist, newId, now, rateLimited, sessionUser, view, crossOrigin,
  cookieHeader, dbReady, checkPw,
} from "@/lib/server";
import { b64url, fromB64url, verifyRegistration, verifyAssertion } from "@/lib/webauthn";

// Passkeys (WebAuthn) : enregistrement lié au compte authentifié,
// connexion par assertion signée. Challenge serveur à usage unique (5 min).
// Récupération si passkey perdue : mot de passe (+ TOTP/codes de récupération),
// puis suppression de l'ancienne passkey dans Paramètres > Sécurité.
const err = (error: string, status = 400) => Response.json({ error }, { status });
const b64 = z.string().min(1).max(20000);

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("register-options") }),
  z.object({
    action: z.literal("register-verify"), name: z.string().max(60).optional(),
    attestationObject: b64, clientDataJSON: b64, transports: z.array(z.string().max(30)).max(8).optional(),
  }),
  z.object({ action: z.literal("login-options"), email: z.string().trim().toLowerCase().email().optional() }),
  z.object({
    action: z.literal("login-verify"), credentialId: b64,
    authenticatorData: b64, clientDataJSON: b64, signature: b64,
  }),
  z.object({ action: z.literal("list") }),
  z.object({ action: z.literal("delete"), credentialId: b64, password: z.string().max(200) }),
]);

function issueChallenge(userId: string | null, purpose: "register" | "login"): string {
  const d = db();
  d.webauthnChallenges = (d.webauthnChallenges ?? []).filter(c => c.exp > Date.now() && !c.usedAt);
  const challenge = b64url(randomBytes(32));
  d.webauthnChallenges.push({ id: newId(), userId, challenge, purpose, exp: Date.now() + 5 * 60000 });
  persist();
  return challenge;
}
function consumeChallenge(challenge: string, purpose: "register" | "login", userId?: string) {
  const c = (db().webauthnChallenges ?? []).find(x =>
    x.challenge === challenge && x.purpose === purpose && !x.usedAt && x.exp > Date.now() &&
    (userId === undefined || x.userId === userId));
  if (!c) return null;
  c.usedAt = now();
  return c;
}
function clientChallenge(clientDataJSON: Buffer): string {
  try { return JSON.parse(clientDataJSON.toString("utf8")).challenge ?? ""; } catch { return ""; }
}

export async function POST(req: Request) {
  await dbReady();
  if (crossOrigin(req)) return err("Origine non autorisée.", 403);
  if (rateLimited(req, "passkey", 30)) return err("Trop de tentatives. Réessayez dans une minute.", 429);
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return err("Requête invalide.");
  const url = new URL(req.url);
  const rpId = url.hostname;
  const origin = url.origin;
  const a = p.data;

  if (a.action === "login-options") {
    const user = a.email ? db().users.find(u => u.email === a.email && !u.demo) : undefined;
    const challenge = issueChallenge(user?.id ?? null, "login");
    return Response.json({
      challenge, rpId, timeout: 120000, userVerification: "required",
      allowCredentials: (user?.passkeys ?? []).map(k => ({ id: k.id, type: "public-key", transports: k.transports })),
    });
  }

  if (a.action === "login-verify") {
    const clientDataJSON = fromB64url(a.clientDataJSON);
    const owner = db().users.find(u => !u.demo && (u.passkeys ?? []).some(k => k.id === a.credentialId));
    const credential = owner?.passkeys?.find(k => k.id === a.credentialId);
    if (!owner || !credential) return err("Passkey inconnue.", 401);
    if (!consumeChallenge(clientChallenge(clientDataJSON), "login")) return err("Challenge expiré ou déjà utilisé.", 401);
    try {
      const { signCount } = verifyAssertion({
        credential, authenticatorData: fromB64url(a.authenticatorData),
        clientDataJSON, signature: fromB64url(a.signature),
        challenge: clientChallenge(clientDataJSON), origin, rpId,
      });
      credential.signCount = Math.max(credential.signCount, signCount);
      credential.lastUsedAt = now();
      persist();
      return Response.json(view(owner), { headers: { "Set-Cookie": cookieHeader(owner.id, req) } });
    } catch (e) {
      return err(e instanceof Error ? e.message : "Vérification passkey échouée.", 401);
    }
  }

  const me = sessionUser(req);
  if (!me) return err("Connectez-vous d'abord.", 401);
  if (me.demo) return err("Les comptes démo ne peuvent pas enregistrer de passkey.", 403);

  if (a.action === "register-options") {
    const challenge = issueChallenge(me.id, "register");
    return Response.json({
      challenge, rp: { id: rpId, name: "Sellink" },
      user: { id: b64url(Buffer.from(me.id)), name: me.email, displayName: me.name },
      pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
      timeout: 120000, attestation: "none",
      authenticatorSelection: { residentKey: "preferred", userVerification: "required" },
      excludeCredentials: (me.passkeys ?? []).map(k => ({ id: k.id, type: "public-key", transports: k.transports })),
    });
  }

  if (a.action === "register-verify") {
    const clientDataJSON = fromB64url(a.clientDataJSON);
    if (!consumeChallenge(clientChallenge(clientDataJSON), "register", me.id))
      return err("Challenge expiré ou déjà utilisé.", 401);
    try {
      const credential = verifyRegistration({
        attestationObject: fromB64url(a.attestationObject), clientDataJSON,
        challenge: clientChallenge(clientDataJSON), origin, rpId,
        name: a.name?.trim() || "Passkey",
      });
      credential.transports = a.transports;
      me.passkeys ??= [];
      if (me.passkeys.some(k => k.id === credential.id)) return err("Cette passkey est déjà enregistrée.", 409);
      if (db().users.some(u => u.id !== me.id && (u.passkeys ?? []).some(k => k.id === credential.id)))
        return err("Cette passkey est déjà liée à un autre compte.", 409);
      me.passkeys.push(credential);
      persist();
      return Response.json({ ok: true, passkey: { id: credential.id, name: credential.name, createdAt: credential.createdAt } });
    } catch (e) {
      return err(e instanceof Error ? e.message : "Enregistrement passkey échoué.");
    }
  }

  if (a.action === "list") {
    return Response.json({
      passkeys: (me.passkeys ?? []).map(k => ({
        id: k.id, name: k.name, createdAt: k.createdAt, lastUsedAt: k.lastUsedAt ?? null,
      })),
    });
  }

  if (a.action === "delete") {
    // Opération sensible : mot de passe exigé. Le mot de passe reste toujours
    // un moyen de connexion, donc la suppression ne peut pas verrouiller le compte.
    if (!(await checkPw(a.password, me.passwordHash))) return err("Mot de passe incorrect.", 403);
    const before = (me.passkeys ?? []).length;
    me.passkeys = (me.passkeys ?? []).filter(k => k.id !== a.credentialId);
    if (me.passkeys.length === before) return err("Passkey introuvable.", 404);
    persist();
    return Response.json({ ok: true });
  }

  return err("Action inconnue.");
}
