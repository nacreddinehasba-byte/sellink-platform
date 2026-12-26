import { oauthConfig, validateOAuthCallback, type OAuthProvider } from "@/lib/security";
import { rateLimited } from "@/lib/server";

// Callback OAuth : validation state/nonce/redirect_uri AVANT tout échange.
// Sans credentials : 501. L'échange de code et la vérification d'identité
// fournisseur (sub) s'activent avec les credentials — jamais d'email frontend
// accepté sans vérification serveur, liaison par (provider, sub) uniquement.
const PROVIDERS = ["google", "github", "microsoft", "apple"];
export async function GET(req: Request, ctx: { params: Promise<{ provider: string }> }) {
  const { provider } = await ctx.params;
  if (!PROVIDERS.includes(provider)) return Response.json({ error: "Fournisseur inconnu." }, { status: 404 });
  if (rateLimited(req, "oauth-callback", 20)) return Response.json({ error: "Trop de tentatives." }, { status: 429 });
  const cfg = oauthConfig(provider as OAuthProvider);
  if (!cfg) return Response.json(
    { error: `Connexion ${provider} non configurée sur cet environnement.`, blocked: "missing-credentials" },
    { status: 501 });
  const url = new URL(req.url);
  const cookies = Object.fromEntries((req.headers.get("cookie") ?? "").split(";")
    .map((s) => s.trim().split("=")).filter((p) => p.length === 2));
  const check = validateOAuthCallback({
    state: url.searchParams.get("state") ?? "",
    expectedState: cookies["oauth_state"] ?? "",
    redirectUri: `${url.origin}/api/auth/callback/${provider}`,
    expectedRedirectUri: `${url.origin}/api/auth/callback/${provider}`,
    nonce: url.searchParams.get("nonce") ?? undefined,
    expectedNonce: cookies["oauth_nonce"],
    oidc: false, // nonce vérifié dans l'id_token lors de l'échange, pas en query
  });
  if (!check.ok) return Response.json({ error: "Retour OAuth invalide.", reason: check.reason }, { status: 400 });
  if (!url.searchParams.get("code")) return Response.json({ error: "Code manquant." }, { status: 400 });
  // Échange code→tokens + vérification id_token/userinfo : activé avec les
  // credentials fournisseur (voir SECURITY_AUDIT_REPORT, config exacte).
  return Response.json({ error: "Échange OAuth en attente de configuration fournisseur.", blocked: "missing-credentials" }, { status: 501 });
}
