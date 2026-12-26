import { randomBytes } from "crypto";
import { oauthConfig, oauthAuthorizeUrl, type OAuthProvider } from "@/lib/security";
import { rateLimited } from "@/lib/server";

// Démarrage OAuth (Authorization Code + PKCE). Sans credentials env : 501,
// jamais de faux bouton fonctionnel. État/nonce/verifier en cookies httpOnly.
const PROVIDERS = ["google", "github", "microsoft", "apple"];
export async function GET(req: Request, ctx: { params: Promise<{ provider: string }> }) {
  const { provider } = await ctx.params;
  if (!PROVIDERS.includes(provider)) return Response.json({ error: "Fournisseur inconnu." }, { status: 404 });
  if (rateLimited(req, "oauth-start", 20)) return Response.json({ error: "Trop de tentatives." }, { status: 429 });
  const cfg = oauthConfig(provider as OAuthProvider);
  if (!cfg) return Response.json(
    { error: `Connexion ${provider} non configurée sur cet environnement.`, blocked: "missing-credentials" },
    { status: 501 });
  const origin = new URL(req.url).origin;
  const redirectUri = `${origin}/api/auth/callback/${provider}`;
  const state = randomBytes(24).toString("hex");
  const nonce = randomBytes(24).toString("hex");
  const verifier = randomBytes(32).toString("base64url");
  const secure = process.env.NODE_ENV === "production" || process.env.VERCEL ? "; Secure" : "";
  const cookie = (name: string, value: string) =>
    `${name}=${value}; Path=/api/auth; HttpOnly; SameSite=Lax; Max-Age=600${secure}`;
  const headers = new Headers({ Location: oauthAuthorizeUrl(cfg, redirectUri, state, nonce, verifier) });
  headers.append("Set-Cookie", cookie("oauth_state", state));
  headers.append("Set-Cookie", cookie("oauth_nonce", nonce));
  headers.append("Set-Cookie", cookie("oauth_verifier", verifier));
  return new Response(null, { status: 303, headers });
}
