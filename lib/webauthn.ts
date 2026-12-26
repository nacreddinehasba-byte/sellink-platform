import { createHash, createPublicKey, createVerify, timingSafeEqual, type KeyObject } from "crypto";

// WebAuthn / passkeys — vérification serveur sans dépendance.
// - Attestation "none" uniquement (aucune confiance d'attestation requise :
//   la clé publique est liée au compte authentifié qui enregistre).
// - Algorithmes : ES256 (-7, P-256) et RS256 (-257).
// - Challenge à usage unique, expiration courte, vérifications : type,
//   challenge, origin, rpIdHash, flags UP (+UV exigé), compteur de signature.
// Seule la clé publique est stockée (JWK), jamais de secret.

export interface PasskeyCredential {
  id: string; // credentialId base64url
  publicKeyJwk: Record<string, string>;
  alg: number;
  signCount: number;
  transports?: string[];
  name: string;
  createdAt: string;
  lastUsedAt?: string;
}

export const b64url = (b: Buffer | Uint8Array) => Buffer.from(b).toString("base64url");
export const fromB64url = (s: string) => Buffer.from(s, "base64url");
const sha256 = (b: Buffer | string) => createHash("sha256").update(b).digest();

/* ---------- CBOR minimal (sous-ensemble WebAuthn) ---------- */
type Cbor = number | string | Buffer | Cbor[] | Map<number | string, Cbor> | boolean | null;
export function cborDecode(buf: Buffer, offset = 0): { value: Cbor; next: number } {
  const ib = buf[offset];
  const major = ib >> 5;
  const ai = ib & 31;
  let pos = offset + 1;
  const readLen = (): number => {
    if (ai < 24) return ai;
    if (ai === 24) return buf[pos++];
    if (ai === 25) { const v = buf.readUInt16BE(pos); pos += 2; return v; }
    if (ai === 26) { const v = buf.readUInt32BE(pos); pos += 4; return v; }
    if (ai === 27) { const v = Number(buf.readBigUInt64BE(pos)); pos += 8; return v; }
    throw new Error("cbor: longueur non supportée");
  };
  switch (major) {
    case 0: return { value: readLen(), next: pos };
    case 1: return { value: -1 - readLen(), next: pos };
    case 2: { const n = readLen(); return { value: buf.subarray(pos, pos + n), next: pos + n }; }
    case 3: { const n = readLen(); return { value: buf.subarray(pos, pos + n).toString("utf8"), next: pos + n }; }
    case 4: {
      const n = readLen(); const arr: Cbor[] = [];
      for (let i = 0; i < n; i++) { const r = cborDecode(buf, pos); arr.push(r.value); pos = r.next; }
      return { value: arr, next: pos };
    }
    case 5: {
      const n = readLen(); const map = new Map<number | string, Cbor>();
      for (let i = 0; i < n; i++) {
        const k = cborDecode(buf, pos); pos = k.next;
        const v = cborDecode(buf, pos); pos = v.next;
        map.set(k.value as number | string, v.value);
      }
      return { value: map, next: pos };
    }
    case 7: {
      if (ai === 20) return { value: false, next: pos };
      if (ai === 21) return { value: true, next: pos };
      if (ai === 22) return { value: null, next: pos };
      if (ai === 25) return { value: 0, next: pos + 2 }; // float16 ignoré
      if (ai === 26) return { value: 0, next: pos + 4 };
      if (ai === 27) return { value: 0, next: pos + 8 };
      return { value: ai, next: pos };
    }
    default: throw new Error("cbor: type non supporté");
  }
}

interface AuthData {
  rpIdHash: Buffer; flags: number; signCount: number;
  credentialId?: Buffer; coseKey?: Map<number | string, Cbor>;
}
export function parseAuthData(buf: Buffer): AuthData {
  if (buf.length < 37) throw new Error("authData trop court");
  const rpIdHash = buf.subarray(0, 32);
  const flags = buf[32];
  const signCount = buf.readUInt32BE(33);
  const out: AuthData = { rpIdHash, flags, signCount };
  if (flags & 0x40) { // AT : attested credential data
    const credIdLen = buf.readUInt16BE(53);
    out.credentialId = buf.subarray(55, 55 + credIdLen);
    const { value } = cborDecode(buf, 55 + credIdLen);
    if (!(value instanceof Map)) throw new Error("clé COSE invalide");
    out.coseKey = value;
  }
  return out;
}

function coseToJwk(key: Map<number | string, Cbor>): { jwk: Record<string, string>; alg: number } {
  const kty = key.get(1) as number;
  const alg = key.get(3) as number;
  if (kty === 2 && alg === -7) { // EC2 P-256
    const x = key.get(-2) as Buffer, y = key.get(-3) as Buffer;
    if (!x || !y || x.length !== 32 || y.length !== 32) throw new Error("clé EC invalide");
    return { alg, jwk: { kty: "EC", crv: "P-256", x: b64url(x), y: b64url(y) } };
  }
  if (kty === 3 && alg === -257) { // RSA
    const n = key.get(-1) as Buffer, e = key.get(-2) as Buffer;
    if (!n || !e) throw new Error("clé RSA invalide");
    return { alg, jwk: { kty: "RSA", n: b64url(n), e: b64url(e) } };
  }
  throw new Error(`algorithme non supporté: kty=${kty} alg=${alg}`);
}

function checkClientData(clientDataJSON: Buffer, expected: { type: string; challenge: string; origin: string }) {
  let cd: { type?: string; challenge?: string; origin?: string };
  try { cd = JSON.parse(clientDataJSON.toString("utf8")); } catch { throw new Error("clientDataJSON invalide"); }
  if (cd.type !== expected.type) throw new Error("type WebAuthn invalide");
  const got = Buffer.from(cd.challenge ?? ""), want = Buffer.from(expected.challenge);
  if (got.length !== want.length || !timingSafeEqual(got, want)) throw new Error("challenge invalide");
  if (cd.origin !== expected.origin) throw new Error("origin invalide");
}

function checkAuthDataCommon(ad: AuthData, rpId: string) {
  const want = sha256(rpId);
  if (ad.rpIdHash.length !== want.length || !timingSafeEqual(ad.rpIdHash, want))
    throw new Error("rpIdHash invalide");
  if (!(ad.flags & 0x01)) throw new Error("présence utilisateur absente (UP)");
  if (!(ad.flags & 0x04)) throw new Error("vérification utilisateur requise (UV)");
}

export interface RegistrationInput {
  attestationObject: Buffer; clientDataJSON: Buffer;
  challenge: string; origin: string; rpId: string; name: string;
}
export function verifyRegistration(input: RegistrationInput): PasskeyCredential {
  checkClientData(input.clientDataJSON, { type: "webauthn.create", challenge: input.challenge, origin: input.origin });
  const { value } = cborDecode(input.attestationObject);
  if (!(value instanceof Map)) throw new Error("attestationObject invalide");
  const fmt = value.get("fmt") as string;
  if (fmt !== "none") throw new Error(`attestation "${fmt}" non acceptée (none uniquement)`);
  const authData = value.get("authData") as Buffer;
  if (!Buffer.isBuffer(authData)) throw new Error("authData manquant");
  const ad = parseAuthData(authData);
  checkAuthDataCommon(ad, input.rpId);
  if (!ad.credentialId || !ad.coseKey) throw new Error("données d'attestation absentes");
  const { jwk, alg } = coseToJwk(ad.coseKey);
  createPublicKey({ key: jwk as never, format: "jwk" }); // valide la clé
  return {
    id: b64url(ad.credentialId), publicKeyJwk: jwk, alg,
    signCount: ad.signCount, name: input.name.slice(0, 60) || "Passkey",
    createdAt: new Date().toISOString(),
  };
}

export interface AssertionInput {
  credential: PasskeyCredential;
  authenticatorData: Buffer; clientDataJSON: Buffer; signature: Buffer;
  challenge: string; origin: string; rpId: string;
}
export function verifyAssertion(input: AssertionInput): { signCount: number } {
  checkClientData(input.clientDataJSON, { type: "webauthn.get", challenge: input.challenge, origin: input.origin });
  const ad = parseAuthData(input.authenticatorData);
  checkAuthDataCommon(ad, input.rpId);
  if (input.credential.signCount > 0 && ad.signCount > 0 && ad.signCount <= input.credential.signCount)
    throw new Error("compteur de signature rejoué (clone possible)");
  const signed = Buffer.concat([input.authenticatorData, sha256(input.clientDataJSON)]);
  const key: KeyObject = createPublicKey({ key: input.credential.publicKeyJwk as never, format: "jwk" });
  const verifier = createVerify("SHA256");
  verifier.update(signed);
  const ok = input.credential.alg === -7
    ? verifier.verify({ key, dsaEncoding: "der" }, input.signature)
    : verifier.verify(key, input.signature);
  if (!ok) throw new Error("signature invalide");
  return { signCount: ad.signCount };
}
