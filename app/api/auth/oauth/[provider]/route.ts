import { randomBytes } from "crypto";
import { oauthConfig, oauthAuthorizeUrl, type OAuthProvider } from "@/lib/security";
import { rateLimited } from "@/lib/server";

// Démarrage OAuth (Authorization Code + PKCE). Sans credentials env :
// redirection claire vers la connexion (jamais un 501 brut, jamais un faux bouton).
// État/nonce/verifier/rôle en cookies httpOnly.
const PROVIDERS = ["google", "github", "microsoft", "apple"];
export async function GET(req: Request, ctx: { params: Promise<{ provider: string }> }) {
  const { provider } = await ctx.params;
  const origin = new URL(req.url).origin;
  if (!PROVIDERS.includes(provider)) return Response.redirect(`${origin}/connexion?oauth=inconnu`, 303);
  if (rateLimited(req, "oauth-start", 20)) return Response.redirect(`${origin}/connexion?oauth=trop-de-tentatives`, 303);
  const cfg = provider === "apple" ? null : oauthConfig(provider as OAuthProvider);
  if (!cfg) return Response.redirect(`${origin}/connexion?oauth=non-configure-${provider}`, 303);
  const role = new URL(req.url).searchParams.get("role");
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
  if (role === "company" || role === "rep") headers.append("Set-Cookie", cookie("oauth_role", role));
  return new Response(null, { status: 303, headers });
}
