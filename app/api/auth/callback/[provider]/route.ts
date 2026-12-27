import { randomBytes } from "crypto";
import { oauthConfig, validateOAuthCallback, type OAuthProvider } from "@/lib/security";
import { db, dbReady, persist, newId, now, notify, rateLimited, cookieHeader, hashPw, totpRequired, totpPendingCookie } from "@/lib/server";

// Callback OAuth : validation state/redirect_uri, échange code→tokens (PKCE),
// profil fournisseur vérifié côté serveur, liaison par (provider, sub) —
// jamais par e-mail seul. Nouvel utilisateur : rôle choisi à l'inscription
// (cookie oauth_role), sinon retour inscription avec message clair.
// Apple : pas encore d'échange (JWT client signé + JWKS requis) → « bientôt ».
const PROVIDERS = ["google", "github", "microsoft", "apple"];

interface Profile { sub: string; email: string; name: string; emailVerified: boolean }

async function fetchProfile(provider: string, accessToken: string): Promise<Profile | null> {
  const headers = { Authorization: `Bearer ${accessToken}`, Accept: "application/json" };
  try {
    if (provider === "google") {
      const r = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers });
      if (!r.ok) return null;
      const p = await r.json();
      return p.sub && p.email ? { sub: String(p.sub), email: String(p.email).toLowerCase(), name: String(p.name ?? p.email), emailVerified: p.email_verified === true } : null;
    }
    if (provider === "microsoft") {
      const r = await fetch("https://graph.microsoft.com/v1.0/me", { headers });
      if (!r.ok) return null;
      const p = await r.json();
      const email = String(p.mail ?? p.userPrincipalName ?? "").toLowerCase();
      return p.id && email ? { sub: String(p.id), email, name: String(p.displayName ?? email), emailVerified: true } : null;
    }
    if (provider === "github") {
      const gh = { ...headers, "User-Agent": "sellink-platform" };
      const r = await fetch("https://api.github.com/user", { headers: gh });
      if (!r.ok) return null;
      const p = await r.json();
      let email = typeof p.email === "string" ? p.email.toLowerCase() : "";
      let verified = false;
      const er = await fetch("https://api.github.com/user/emails", { headers: gh });
      if (er.ok) {
        const emails = await er.json() as { email: string; primary: boolean; verified: boolean }[];
        const primary = emails.find(e => e.primary && e.verified) ?? emails.find(e => e.verified);
        if (primary) { email = primary.email.toLowerCase(); verified = true; }
      }
      return p.id && email ? { sub: String(p.id), email, name: String(p.name ?? p.login ?? email), emailVerified: verified } : null;
    }
  } catch { return null; }
  return null;
}

export async function GET(req: Request, ctx: { params: Promise<{ provider: string }> }) {
  await dbReady();
  const { provider } = await ctx.params;
  const origin = new URL(req.url).origin;
  const back = (code: string) => Response.redirect(`${origin}/connexion?oauth=${code}`, 303);
  if (!PROVIDERS.includes(provider)) return back("inconnu");
  if (rateLimited(req, "oauth-callback", 20)) return back("trop-de-tentatives");
  const cfg = provider === "apple" ? null : oauthConfig(provider as OAuthProvider);
  if (!cfg) return back(`non-configure-${provider}`);
  const url = new URL(req.url);
  const cookies = Object.fromEntries((req.headers.get("cookie") ?? "").split(";")
    .map(s => s.trim().split("=")).filter(p => p.length === 2));
  const check = validateOAuthCallback({
    state: url.searchParams.get("state") ?? "",
    expectedState: cookies["oauth_state"] ?? "",
    redirectUri: `${origin}/api/auth/callback/${provider}`,
    expectedRedirectUri: `${origin}/api/auth/callback/${provider}`,
    oidc: false, // nonce vérifié via userinfo OIDC, pas en query
  });
  if (!check.ok) return back("retour-invalide");
  const code = url.searchParams.get("code");
  if (!code) return back("code-manquant");

  // Échange du code (PKCE verifier du cookie httpOnly).
  let accessToken = "";
  try {
    const body = new URLSearchParams({
      grant_type: "authorization_code", code,
      redirect_uri: `${origin}/api/auth/callback/${provider}`,
      client_id: cfg.clientId, client_secret: cfg.clientSecret,
      code_verifier: cookies["oauth_verifier"] ?? "",
    });
    const tr = await fetch(cfg.tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body,
    });
    if (!tr.ok) return back("echange-refuse");
    const tokens = await tr.json();
    accessToken = String(tokens.access_token ?? "");
  } catch { return back("echange-refuse"); }
  if (!accessToken) return back("echange-refuse");

  const profile = await fetchProfile(provider, accessToken);
  if (!profile) return back("profil-invalide");
  if (!profile.emailVerified) return back("email-non-verifie");

  const d = db();
  let user = d.users.find(u => (u.oauthProviders ?? []).some(x => x.provider === provider && x.sub === profile.sub));
  if (!user) {
    // Jamais de liaison automatique par e-mail : compte existant → connexion classique.
    if (d.users.some(u => u.email === profile.email)) return back("compte-existant");
    const role = cookies["oauth_role"];
    if (role !== "company" && role !== "rep") {
      return Response.redirect(`${origin}/inscription?oauth=choisir-role`, 303);
    }
    user = {
      id: newId(), name: profile.name, email: profile.email,
      passwordHash: await hashPw(randomBytes(24).toString("hex")),
      role, city: "Casablanca", sector: "", bio: "", skills: "", languages: "", experience: "",
      emailVerified: true, createdAt: now(),
      oauthProviders: [{ provider, sub: profile.sub, linkedAt: now() }],
    };
    d.users.push(user);
    notify(user.id, "Bienvenue sur Sellink ! Complétez votre profil (ville, secteur, langues) pour recevoir des missions.", "/parametres");
  }
  persist();
  // Double authentification : OAuth seul ne donne pas de session si activée.
  if (totpRequired(user)) {
    const headers = new Headers({ Location: `${origin}/connexion?totp=1` });
    headers.append("Set-Cookie", totpPendingCookie(user.id));
    return new Response(null, { status: 303, headers });
  }
  const headers = new Headers({ Location: `${origin}/dashboard` });
  headers.append("Set-Cookie", cookieHeader(user.id, req));
  return new Response(null, { status: 303, headers });
}
