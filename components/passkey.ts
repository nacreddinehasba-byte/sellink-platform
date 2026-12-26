"use client";
// Client WebAuthn : conversion base64url <-> ArrayBuffer + appels API passkey.
const toBuf = (s: string) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(s.length / 4) * 4, "="));
  return Uint8Array.from(bin, c => c.charCodeAt(0)).buffer;
};
const toB64 = (b: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function post(body: unknown) {
  const r = await fetch("/api/auth/passkey", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error ?? "Erreur passkey.");
  return d;
}

export const passkeySupported = () =>
  typeof window !== "undefined" && "PublicKeyCredential" in window && !!navigator.credentials;

export async function registerPasskey(name: string) {
  const o = await post({ action: "register-options" });
  const cred = await navigator.credentials.create({
    publicKey: {
      challenge: toBuf(o.challenge), rp: o.rp,
      user: { id: toBuf(o.user.id), name: o.user.name, displayName: o.user.displayName },
      pubKeyCredParams: o.pubKeyCredParams, timeout: o.timeout, attestation: o.attestation,
      authenticatorSelection: o.authenticatorSelection,
      excludeCredentials: (o.excludeCredentials ?? []).map((c: { id: string; transports?: string[] }) =>
        ({ id: toBuf(c.id), type: "public-key" as const, transports: c.transports as AuthenticatorTransport[] })),
    },
  }) as PublicKeyCredential | null;
  if (!cred) throw new Error("Création annulée.");
  const res = cred.response as AuthenticatorAttestationResponse;
  return post({
    action: "register-verify", name,
    attestationObject: toB64(res.attestationObject),
    clientDataJSON: toB64(res.clientDataJSON),
    transports: res.getTransports?.() ?? [],
  });
}

export async function loginPasskey(email?: string) {
  const o = await post({ action: "login-options", email: email || undefined });
  const cred = await navigator.credentials.get({
    publicKey: {
      challenge: toBuf(o.challenge), rpId: o.rpId, timeout: o.timeout,
      userVerification: o.userVerification,
      allowCredentials: (o.allowCredentials ?? []).map((c: { id: string; transports?: string[] }) =>
        ({ id: toBuf(c.id), type: "public-key" as const, transports: c.transports as AuthenticatorTransport[] })),
    },
  }) as PublicKeyCredential | null;
  if (!cred) throw new Error("Connexion annulée.");
  const res = cred.response as AuthenticatorAssertionResponse;
  return post({
    action: "login-verify", credentialId: cred.id,
    authenticatorData: toB64(res.authenticatorData),
    clientDataJSON: toB64(res.clientDataJSON),
    signature: toB64(res.signature),
  });
}

export const listPasskeys = () => post({ action: "list" });
export const deletePasskey = (credentialId: string, password: string) =>
  post({ action: "delete", credentialId, password });
