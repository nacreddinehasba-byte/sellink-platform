import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { argon2id, argon2Verify } from "hash-wasm";

// Argon2id (OWASP : m=19 MiB, t=2, p=1) via hash-wasm (MIT, WASM embarqué,
// aucune dépendance native). Format stocké : chaîne PHC standard
// $argon2id$v=19$m=19456,t=2,p=1$<sel>$<hash>.
// Les anciens hash scrypt restent vérifiables et sont migrés au login
// (needsRehash) — jamais de mot de passe en clair, jamais de downgrade.
const ARGON = { parallelism: 1, iterations: 2, memorySize: 19456, hashLength: 32 };

export async function hashPw(pw: string): Promise<string> {
  return argon2id({ password: pw, salt: randomBytes(16), ...ARGON, outputType: "encoded" });
}

/** Hash synchrone de secours (seed démo uniquement, migré au premier login). */
export function hashPwSync(pw: string): string {
  const s = randomBytes(16).toString("hex");
  return `scrypt$32768$8$1$${s}$` +
    scryptSync(pw, s, 64, { N: 32768, r: 8, p: 1, maxmem: 128 * 1024 * 1024 }).toString("hex");
}

export async function checkPw(pw: string, stored: string): Promise<boolean> {
  if (stored.startsWith("$argon2id$")) {
    try { return await argon2Verify({ password: pw, hash: stored }); }
    catch { return false; }
  }
  if (stored.startsWith("scrypt$")) {
    const [, N, r, p, s, h] = stored.split("$");
    if (!s || !h) return false;
    const a = scryptSync(pw, s, 64, { N: Number(N), r: Number(r), p: Number(p), maxmem: 256 * 1024 * 1024 });
    const b = Buffer.from(h, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
  }
  const [s, h] = stored.split(":"); // format historique
  if (!s || !h) return false;
  const a = scryptSync(pw, s, 64), b = Buffer.from(h, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

export const needsRehash = (stored: string) => !stored.startsWith("$argon2id$");
