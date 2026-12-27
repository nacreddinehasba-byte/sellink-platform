import { oauthConfig, type OAuthProvider } from "@/lib/security";

// État public des fournisseurs OAuth : configuré ou non, jamais de secret.
// Apple reste « bientôt » même avec des clés : l'échange exige un JWT client
// signé + vérification JWKS, pas encore implémentés (honnête, pas de faux bouton).
export async function GET() {
  const providers = Object.fromEntries(
    (["google", "github", "microsoft", "apple"] as OAuthProvider[]).map(p => [
      p,
      p !== "apple" && oauthConfig(p) !== null,
    ]),
  );
  return Response.json({ providers }, { headers: { "Cache-Control": "no-store" } });
}
