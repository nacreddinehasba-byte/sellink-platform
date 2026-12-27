import { createHash, createHmac, randomBytes, timingSafeEqual } from "crypto";

/** JSON-LD sûr : empêche la sortie de </script> via un nom/bio utilisateur. */
export function jsonLdSafe(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function passwordStrength(pw: string): { ok: boolean; reason?: string } {
  if (pw.length < 10) return { ok: false, reason: "10 caractères minimum." };
  if (!/[a-z]/.test(pw) || !/[A-Z]/.test(pw) || !/\d/.test(pw))
    return { ok: false, reason: "Majuscule, minuscule et chiffre requis." };
  if (/^(password|motdepasse|sellink|123456|azerty|qwerty)/i.test(pw))
    return { ok: false, reason: "Mot de passe trop prévisible." };
  return { ok: true };
}

export function timingEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/* ---------- TOTP RFC 6238 ---------- */
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export function base32Encode(buf: Buffer): string {
  let bits = 0, val = 0, out = "";
  for (const byte of buf) {
    val = (val << 8) | byte; bits += 8;
    while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) out += B32[(val << (5 - bits)) & 31];
  return out;
}
export function base32Decode(s: string): Buffer {
  const clean = s.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0, val = 0; const bytes: number[] = [];
  for (const ch of clean) {
    val = (val << 5) | B32.indexOf(ch); bits += 5;
    if (bits >= 8) { bytes.push((val >>> (bits - 8)) & 255); bits -= 8; }
  }
  return Buffer.from(bytes);
}
export function newTotpSecret(): string { return base32Encode(randomBytes(20)); }
export function totpCode(secret: string, atMs = Date.now()): string {
  const counter = Math.floor(atMs / 30000);
  const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(counter));
  const mac = createHmac("sha1", base32Decode(secret)).update(msg).digest();
  const off = mac[mac.length - 1] & 15;
  const code = ((mac[off] & 127) << 24) | (mac[off + 1] << 16) | (mac[off + 2] << 8) | mac[off + 3];
  return String(code % 1_000_000).padStart(6, "0");
}
export function verifyTotp(secret: string, code: string, atMs = Date.now()): boolean {
  return totpStep(secret, code, atMs) !== null;
}
/** Étape TOTP (fenêtre ±30 s) ayant produit le code, ou null.
 *  Sert à l'anti-rejeu : un code déjà accepté (étape <= dernière) est refusé. */
export function totpStep(secret: string, code: string, atMs = Date.now()): number | null {
  if (!/^\d{6}$/.test(code)) return null;
  for (const d of [-30000, 0, 30000]) {
    if (timingEqual(totpCode(secret, atMs + d), code)) return Math.floor((atMs + d) / 30000);
  }
  return null;
}
/** Vérifie un code en refusant tout rejeu d'une étape déjà consommée. */
export function verifyTotpFresh(secret: string, code: string, lastStep: number | undefined, atMs = Date.now()): number | null {
  const step = totpStep(secret, code, atMs);
  if (step === null) return null;
  if (lastStep !== undefined && step <= lastStep) return null;
  return step;
}
export function newRecoveryCodes(n = 8): string[] {
  return Array.from({ length: n }, () =>
    randomBytes(5).toString("hex").toUpperCase().replace(/(.{5})/, "$1-"));
}
export const hashRecovery = (code: string) =>
  createHash("sha256").update(code.toUpperCase().replace(/[^A-Z0-9]/g, "")).digest("hex");
/** Index du code de récupération correspondant (comparaison constante), ou -1.
 *  L'appelant DOIT retirer ce hash : usage unique strict. */
export function recoveryIndex(hashes: string[] | undefined, code: string): number {
  if (!hashes?.length || !code) return -1;
  const h = hashRecovery(code);
  let found = -1;
  hashes.forEach((x, i) => { if (timingEqual(x, h)) found = i; });
  return found;
}

/* ---------- OAuth 2.0 / OIDC framework (env-gated) ---------- */
export type OAuthProvider = "google" | "github" | "microsoft" | "apple";
export interface OAuthConfig {
  provider: OAuthProvider; clientId: string; clientSecret: string;
  authorizeUrl: string; tokenUrl: string; scopes: string; oidc: boolean;
}
const PROVIDERS: Record<OAuthProvider, Omit<OAuthConfig, "clientId" | "clientSecret">> = {
  google: { provider: "google", authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth", tokenUrl: "https://oauth2.googleapis.com/token", scopes: "openid email profile", oidc: true },
  github: { provider: "github", authorizeUrl: "https://github.com/login/oauth/authorize", tokenUrl: "https://github.com/login/oauth/access_token", scopes: "read:user user:email", oidc: false },
  microsoft: { provider: "microsoft", authorizeUrl: "https://login.microsoftonline.com/common/oauth2/v2.0/authorize", tokenUrl: "https://login.microsoftonline.com/common/oauth2/v2.0/token", scopes: "openid profile email User.Read", oidc: true },
  apple: { provider: "apple", authorizeUrl: "https://appleid.apple.com/auth/authorize", tokenUrl: "https://appleid.apple.com/auth/token", scopes: "name email", oidc: true },
};
export function oauthConfig(provider: OAuthProvider): OAuthConfig | null {
  const id = process.env[`${provider.toUpperCase()}_CLIENT_ID`];
  const secret = provider === "apple"
    ? (process.env.APPLE_PRIVATE_KEY && process.env.APPLE_TEAM_ID && process.env.APPLE_KEY_ID ? "apple-jwt-required" : "")
    : process.env[`${provider.toUpperCase()}_CLIENT_SECRET`];
  if (!id || !secret) return null;
  return { ...PROVIDERS[provider], clientId: id, clientSecret: secret };
}
/** État public serveur des boutons OAuth affichés (jamais de secret) :
 *  permet le rendu serveur sans flash « Bientôt ». */
export function oauthConfigured(): { google: boolean; github: boolean } {
  return { google: oauthConfig("google") !== null, github: oauthConfig("github") !== null };
}
export const pkceChallenge = (verifier: string) =>
  createHash("sha256").update(verifier).digest("base64url");
export function oauthAuthorizeUrl(cfg: OAuthConfig, redirectUri: string, state: string, nonce: string, verifier: string): string {
  const u = new URL(cfg.authorizeUrl);
  u.searchParams.set("client_id", cfg.clientId);
  u.searchParams.set("redirect_uri", redirectUri);
  u.searchParams.set("response_type", "code");
  u.searchParams.set("scope", cfg.scopes);
  u.searchParams.set("state", state);
  if (cfg.oidc) u.searchParams.set("nonce", nonce);
  u.searchParams.set("code_challenge", pkceChallenge(verifier));
  u.searchParams.set("code_challenge_method", "S256");
  return u.toString();
}
export function validateOAuthCallback(input: {
  state: string; expectedState: string; redirectUri: string; expectedRedirectUri: string;
  nonce?: string; expectedNonce?: string; oidc: boolean;
}): { ok: boolean; reason?: string } {
  if (!input.state || !timingEqual(input.state, input.expectedState)) return { ok: false, reason: "state" };
  if (input.redirectUri !== input.expectedRedirectUri) return { ok: false, reason: "redirect_uri" };
  if (input.oidc && (!input.nonce || !input.expectedNonce || !timingEqual(input.nonce, input.expectedNonce)))
    return { ok: false, reason: "nonce" };
  return { ok: true };
}
/** Liaison par (provider, sub) jamais par email seul ; dernier moyen protégé. */
export function canUnlink(methods: string[], removing: string): boolean {
  return methods.includes(removing) && methods.length > 1;
}
