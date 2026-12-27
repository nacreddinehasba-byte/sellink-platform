// Tests unitaires (node:test) — aucune dépendance, exécutés par `npm run test:unit`.
// Les modules TypeScript sont compilés au préalable par `tsc -p tsconfig.unit.json`.
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { matchScore, MATCH_CRITERIA } = require("../.unit-build/lib/match.js");
const { answerChat, CHAT_FALLBACK, QUICK_ACTIONS } = require("../.unit-build/lib/chatbot.js");
const { fmtMAD } = require("../.unit-build/lib/store.js");

const agent = (over = {}) => ({
  id: "a1", name: "Yasmine", email: "y@example.test", role: "rep", city: "Casablanca",
  sector: "Cosmétiques", bio: "", skills: "Négociation, terrain", languages: "Français, Arabe",
  experience: "3-5 ans", ...over,
});
const mission = (over = {}) => ({
  id: "m1", companyId: "c1", companyName: "Atlas", title: "Vendre une crème à Casablanca",
  sector: "Cosmétiques", city: "Casablanca", description: "Prospection terrain, négociation en boutique.",
  commission: "10 %", contract: "Indépendant", createdAt: "2026-12-01", ...over,
});

test("matchScore : secteur + ville + compétences + langues = 100", () => {
  const { score, reasons } = matchScore(agent(), mission());
  assert.equal(score, 100);
  assert.equal(reasons.length, 4);
});

test("matchScore : aucun critère commun → seul le fait d'avoir renseigné ses langues compte (10)", () => {
  // Comportement voulu et affiché dans l'interface : « langues renseignées = 10 points ».
  // Le score ne compare donc pas les langues à celles de la mission (la mission n'en déclare pas).
  const { score, reasons } = matchScore(
    agent({ city: "Tanger", sector: "Agroalimentaire", skills: "Logistique", languages: "Anglais" }),
    mission({ city: "Agadir", sector: "Immobilier", title: "Vente de lots", description: "Prospection." }),
  );
  assert.equal(score, 10);
  assert.deepEqual(reasons, ["Langues : Anglais"]);
});

test("matchScore : profil sans langues ni ville ni secteur commun = 0", () => {
  const { score, reasons } = matchScore(
    agent({ city: "Tanger", sector: "Agroalimentaire", skills: "Logistique", languages: "" }),
    mission({ city: "Agadir", sector: "Immobilier", title: "Vente de lots", description: "Prospection." }),
  );
  assert.equal(score, 0);
  assert.deepEqual(reasons, []);
});

test("matchScore : la ville seule vaut 30, le secteur seul 40", () => {
  assert.equal(matchScore(agent({ sector: "Autre", skills: "", languages: "" }), mission()).score, 30);
  assert.equal(matchScore(agent({ city: "Rabat", skills: "", languages: "" }), mission()).score, 40);
});

test("matchScore : insensible à la casse et aux accents", () => {
  // Saisie dégradée côté profil (« cosmetiques », « casablanca ») : même score qu'avec les accents.
  assert.equal(matchScore(agent({ sector: "cosmetiques", city: "casablanca" }), mission()).score, 100);
  assert.equal(
    matchScore(agent({ sector: "COSMÉTIQUES", city: "Casablanca" }), mission()).score,
    matchScore(agent(), mission()).score,
  );
});

test("matchScore : le score reste borné entre 0 et 100", () => {
  for (const city of ["Casablanca", "Rabat", "Fès"]) {
    const { score } = matchScore(agent({ city }), mission({ city }));
    assert.ok(score >= 0 && score <= 100, `score hors bornes : ${score}`);
  }
});

test("MATCH_CRITERIA explique le calcul (transparence)", () => {
  assert.match(MATCH_CRITERIA, /40 points/);
  assert.match(MATCH_CRITERIA, /pas une évaluation par IA/);
});

test("chatbot : question sur la commission renvoie un texte et des liens", () => {
  const a = answerChat("combien vous prenez de commission ?");
  assert.notEqual(a.intent, CHAT_FALLBACK.intent);
  assert.ok(a.text.length > 40);
  assert.ok(a.links.length >= 1);
  assert.ok(a.links.every((l) => l.href.startsWith("/")));
});

test("chatbot : variantes FR/EN/Darija comprennent la même intention", () => {
  const fr = answerChat("comment publier une mission ?");
  const en = answerChat("how do I post a mission?");
  const darija = answerChat("kifach n9ayed mission");
  assert.equal(fr.intent, en.intent);
  assert.equal(fr.intent, darija.intent);
});

test("chatbot : faute de frappe tolérée", () => {
  const ok = answerChat("commision");
  assert.equal(ok.intent, answerChat("commission").intent);
});

test("chatbot : question hors sujet → repli honnête, jamais d'invention", () => {
  const a = answerChat("quelle est la météo à Oslo demain ?");
  assert.equal(a.intent, "fallback");
  assert.ok(a.links.some((l) => l.href === "/contact"));
});

test("chatbot : entrée vide gérée sans exception", () => {
  for (const q of ["", "   ", "?", "....."]) {
    const a = answerChat(q);
    assert.equal(typeof a.text, "string");
    assert.ok(a.text.length > 0);
  }
});

test("chatbot : aucune réponse ne promet un paiement immédiat", () => {
  const questions = ["quand suis-je payé ?", "paiement", "facture", "remboursement"];
  for (const q of questions) {
    const a = answerChat(q);
    assert.doesNotMatch(a.text, /paiement immédiat|instant payment/i, q);
  }
});

test("chatbot : raccourcis cohérents (libellé + question)", () => {
  assert.ok(QUICK_ACTIONS.length >= 4);
  for (const a of QUICK_ACTIONS) {
    assert.ok(a.label && a.query, "raccourci incomplet");
    assert.ok(answerChat(a.query).text.length > 20, `raccourci sans réponse : ${a.query}`);
  }
});

// Intl utilise une espace fine insécable (U+202F) : on normalise avant de comparer.
const plain = (v) => v.replace(/[\u202f\u00a0]/g, " ");

test("fmtMAD : format marocain, arrondi, sans décimale", () => {
  assert.equal(plain(fmtMAD(0)), "0 MAD");
  assert.equal(plain(fmtMAD(1234.6)), "1 235 MAD");
  assert.equal(plain(fmtMAD(20000)), "20 000 MAD");
});

import { jsonLdSafe, passwordStrength, newTotpSecret, totpCode, verifyTotp, totpStep, verifyTotpFresh, newRecoveryCodes, hashRecovery, recoveryIndex, validateOAuthCallback, canUnlink, oauthConfig } from "../.unit-build/lib/security.js";
test("security: JSON-LD escape bloque </script>", () => {
  assert.ok(!jsonLdSafe({ name: "</script><script>alert(1)" }).includes("</script>"));
});
test("security: password strength", () => {
  assert.equal(passwordStrength("court").ok, false);
  assert.equal(passwordStrength("Sellink2026!x").ok, false);
  assert.equal(passwordStrength("Montagne7Riviere").ok, true);
});
test("security: TOTP enrol/verify + mauvais code rejeté", () => {
  const secret = newTotpSecret(); const code = totpCode(secret);
  assert.equal(verifyTotp(secret, code), true);
  assert.equal(verifyTotp(secret, "000000" === code ? "111111" : "000000"), false);
});
test("security: TOTP anti-rejeu — même code refusé la 2e fois", () => {
  const secret = newTotpSecret(); const now = Date.now(); const code = totpCode(secret, now);
  const step = verifyTotpFresh(secret, code, undefined, now);
  assert.equal(typeof step, "number");
  assert.equal(verifyTotpFresh(secret, code, step, now), null); // rejeu
  assert.equal(verifyTotpFresh(secret, code, step - 1, now), step); // étape plus récente OK
  assert.equal(totpStep(secret, "12345", now), null); // format
  assert.equal(totpStep(secret, "abcdef", now), null);
});
test("security: codes de récupération — hash, index, usage unique", () => {
  const codes = newRecoveryCodes(8);
  assert.equal(codes.length, 8);
  assert.equal(new Set(codes).size, 8);
  const hashes = codes.map(hashRecovery);
  assert.ok(!hashes.join("").includes(codes[0].replace("-", ""))); // jamais en clair
  const idx = recoveryIndex(hashes, codes[3].toLowerCase()); // casse/tiret tolérés
  assert.equal(idx, 3);
  hashes.splice(idx, 1); // consommation
  assert.equal(recoveryIndex(hashes, codes[3]), -1); // réutilisation refusée
  assert.equal(recoveryIndex(hashes, "XXXXX-XXXXX"), -1);
  assert.equal(recoveryIndex(undefined, codes[0]), -1);
});
test("security: OAuth state/nonce/redirect invalides rejetés", () => {
  const base = { state: "a", expectedState: "a", redirectUri: "https://x/cb", expectedRedirectUri: "https://x/cb", nonce: "n", expectedNonce: "n", oidc: true };
  assert.equal(validateOAuthCallback(base).ok, true);
  assert.equal(validateOAuthCallback({ ...base, state: "b" }).ok, false);
  assert.equal(validateOAuthCallback({ ...base, nonce: "z" }).ok, false);
  assert.equal(validateOAuthCallback({ ...base, redirectUri: "https://evil/cb" }).ok, false);
});
test("security: unlink dernier moyen protégé + OAuth sans credentials null", () => {
  assert.equal(canUnlink(["password"], "password"), false);
  assert.equal(canUnlink(["password", "google"], "google"), true);
  assert.equal(oauthConfig("google"), null);
});

import { saleMoney, confirmDeadline, transferDeadline, returnDeadline, moneyPhase, canReturn, backfillSale } from "../.unit-build/lib/money.js";
import { commission } from "../.unit-build/lib/commission.js";
import { dict, dir } from "../.unit-build/lib/i18n.js";

test("money: 10% = 7% + 3%, TVA 20% sur la part Sellink uniquement", () => {
  const m = saleMoney(10000);
  assert.equal(m.commissionTotal, 1000);
  assert.equal(m.repShare, 700);
  assert.equal(m.platformShare, 300);
  assert.equal(m.vatAmount, 60); // 20% x 300, pas sur 700 ni sur 10000
  assert.equal(m.totalDue, 1060);
  assert.equal(commission(3333).rep + commission(3333).platform, commission(3333).total);
});

test("money: délais 7 / 15 / 14 jours", () => {
  const t0 = "2026-12-01T10:00:00.000Z";
  assert.equal(confirmDeadline(t0), "2026-12-08T10:00:00.000Z");
  assert.equal(transferDeadline(t0), "2026-12-16T10:00:00.000Z");
  assert.equal(returnDeadline(t0), "2026-12-15T10:00:00.000Z");
});

test("money: phases — silence 7j = litige, virement 15j en retard signalé", () => {
  const declared = { status: "déclarée", paymentStatus: "à payer", createdAt: "2026-12-01T10:00:00.000Z" };
  assert.equal(moneyPhase(declared, "2026-12-07T10:00:00.000Z"), "awaiting-confirmation");
  assert.equal(moneyPhase(declared, "2026-12-09T10:00:00.000Z"), "confirmation-overdue");
  const confirmed = { status: "confirmée", paymentStatus: "à payer", createdAt: "2026-12-01T10:00:00.000Z", confirmedAt: "2026-12-02T10:00:00.000Z" };
  assert.equal(moneyPhase(confirmed, "2026-12-10T10:00:00.000Z"), "awaiting-transfer");
  assert.equal(moneyPhase(confirmed, "2026-12-20T10:00:00.000Z"), "transfer-overdue");
  assert.equal(moneyPhase({ ...confirmed, paymentStatus: "payée" }, "2026-12-20T10:00:00.000Z"), "paid");
});

test("money: retour client 14j annule, après 14j ou payée refusé", () => {
  const confirmed = { status: "confirmée", paymentStatus: "à payer", createdAt: "2026-12-01T10:00:00.000Z", confirmedAt: "2026-12-02T10:00:00.000Z" };
  assert.equal(canReturn(confirmed, "2026-12-16T10:00:00.000Z"), true);
  assert.equal(canReturn(confirmed, "2026-12-17T10:00:01.000Z"), false);
  assert.equal(canReturn({ ...confirmed, paymentStatus: "payée" }, "2026-12-10T10:00:00.000Z"), false);
  assert.equal(moneyPhase({ ...confirmed, returnedAt: "2026-12-10T10:00:00.000Z", commissionCancelled: true }), "returned");
});

test("money: backfill legacy sale (deadlines + TVA)", () => {
  const s = backfillSale({ status: "confirmée", paymentStatus: "à payer", amount: 10000, createdAt: "2026-12-01T10:00:00.000Z", confirmedAt: "2026-12-02T10:00:00.000Z" });
  assert.equal(s.confirmDeadline, "2026-12-08T10:00:00.000Z");
  assert.equal(s.transferDeadline, "2026-12-17T10:00:00.000Z");
  assert.equal(s.returnDeadline, "2026-12-16T10:00:00.000Z");
  assert.equal(s.vatAmount, 60);
  assert.equal(s.totalDue, 1060);
});

test("i18n: parité des clés FR/EN/AR + RTL arabe", () => {
  const fr = Object.keys(dict.fr).sort();
  assert.deepEqual(Object.keys(dict.en).sort(), fr);
  assert.deepEqual(Object.keys(dict.ar).sort(), fr);
  assert.ok(fr.length >= 463);
  for (const loc of ["fr", "en", "ar"]) for (const k of fr) assert.ok(dict[loc][k].trim().length > 0, `${loc}:${k} vide`);
  assert.equal(dir("ar"), "rtl");
  assert.equal(dir("en"), "ltr");
  assert.equal(dir("fr"), "ltr");
});

/* ---------- Auth round 2 : Argon2id + passkeys ---------- */
import { generateKeyPairSync, createSign, createHash, randomBytes } from "node:crypto";
const { hashPw, checkPw, hashPwSync, needsRehash } = require("../.unit-build/lib/password.js");
const { verifyRegistration, verifyAssertion } = require("../.unit-build/lib/webauthn.js");

test("Argon2id : hash PHC, vérification, mauvais mot de passe rejeté", async () => {
  const h = await hashPw("MotDePasse123");
  assert.match(h, /^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
  assert.equal(await checkPw("MotDePasse123", h), true);
  assert.equal(await checkPw("autre", h), false);
  assert.equal(needsRehash(h), false);
});

test("scrypt historique : vérifiable et marqué à migrer vers Argon2id", async () => {
  const h = hashPwSync("MotDePasse123");
  assert.match(h, /^scrypt\$32768\$/);
  assert.equal(await checkPw("MotDePasse123", h), true);
  assert.equal(await checkPw("autre", h), false);
  assert.equal(needsRehash(h), true);
});

// Authentificateur logiciel minimal (ES256) pour tester les cérémonies.
function cborHead(major, n) {
  if (n < 24) return Buffer.from([(major << 5) | n]);
  if (n < 256) return Buffer.from([(major << 5) | 24, n]);
  const b = Buffer.alloc(3); b[0] = (major << 5) | 25; b.writeUInt16BE(n, 1); return b;
}
const cborInt = (n) => n >= 0 ? cborHead(0, n) : cborHead(1, -1 - n);
const cborBytes = (b) => Buffer.concat([cborHead(2, b.length), b]);
const cborText = (s) => { const b = Buffer.from(s); return Buffer.concat([cborHead(3, b.length), b]); };
const cborMap = (pairs) => Buffer.concat([cborHead(5, pairs.length), ...pairs.flatMap(([k, v]) => [k, v])]);

function softwareAuthenticator(rpId, origin) {
  const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const jwk = publicKey.export({ format: "jwk" });
  const credentialId = randomBytes(16);
  const coseKey = cborMap([
    [cborInt(1), cborInt(2)], [cborInt(3), cborInt(-7)], [cborInt(-1), cborInt(1)],
    [cborInt(-2), cborBytes(Buffer.from(jwk.x, "base64url"))],
    [cborInt(-3), cborBytes(Buffer.from(jwk.y, "base64url"))],
  ]);
  const rpHash = createHash("sha256").update(rpId).digest();
  const authData = (flags, signCount, attested) => {
    const head = Buffer.alloc(37);
    rpHash.copy(head, 0); head[32] = flags; head.writeUInt32BE(signCount, 33);
    if (!attested) return head;
    const aaguid = Buffer.alloc(16);
    const len = Buffer.alloc(2); len.writeUInt16BE(credentialId.length, 0);
    return Buffer.concat([head, aaguid, len, credentialId, coseKey]);
  };
  const clientData = (type, challenge, org = origin) =>
    Buffer.from(JSON.stringify({ type, challenge, origin: org, crossOrigin: false }));
  return {
    register(challenge, org) {
      const attestationObject = cborMap([
        [cborText("fmt"), cborText("none")],
        [cborText("attStmt"), cborMap([])],
        [cborText("authData"), cborBytes(authData(0x45, 0, true))],
      ]);
      return { attestationObject, clientDataJSON: clientData("webauthn.create", challenge, org) };
    },
    assert(challenge, signCount, org) {
      const authenticatorData = authData(0x05, signCount, false);
      const cdj = clientData("webauthn.get", challenge, org);
      const signed = Buffer.concat([authenticatorData, createHash("sha256").update(cdj).digest()]);
      const signature = createSign("SHA256").update(signed).sign({ key: privateKey, dsaEncoding: "der" });
      return { authenticatorData, clientDataJSON: cdj, signature };
    },
  };
}

test("passkey : enregistrement + connexion ES256, rejets challenge/origin/rejeu", () => {
  const rpId = "sellink-platform.vercel.app";
  const origin = "https://sellink-platform.vercel.app";
  const auth = softwareAuthenticator(rpId, origin);
  const reg = auth.register("challenge-reg-1");
  const cred = verifyRegistration({ ...reg, challenge: "challenge-reg-1", origin, rpId, name: "Test" });
  assert.equal(cred.alg, -7);
  assert.ok(cred.publicKeyJwk.x && cred.publicKeyJwk.y);
  assert.throws(() => verifyRegistration({ ...reg, challenge: "autre", origin, rpId, name: "x" }), /challenge/);
  assert.throws(() => verifyRegistration({ ...auth.register("c2", "https://evil.example"), challenge: "c2", origin, rpId, name: "x" }), /origin/);

  const a1 = auth.assert("challenge-login-1", 1);
  assert.deepEqual(verifyAssertion({ credential: cred, ...a1, challenge: "challenge-login-1", origin, rpId }), { signCount: 1 });
  cred.signCount = 1;
  const replay = auth.assert("challenge-login-2", 1);
  assert.throws(() => verifyAssertion({ credential: cred, ...replay, challenge: "challenge-login-2", origin, rpId }), /rejoué/);
  const bad = auth.assert("challenge-login-3", 2);
  bad.signature[10] ^= 0xff;
  assert.throws(() => verifyAssertion({ credential: cred, ...bad, challenge: "challenge-login-3", origin, rpId }), /signature/);
});

import { isValidCalendarDate, parseDateStrict } from "../.unit-build/lib/dates.js";
import { addDays } from "../.unit-build/lib/money.js";

test("dates: strict calendar validation (Feb 30 / leap / month bounds)", () => {
  assert.equal(isValidCalendarDate("2026-02-30"), false);
  assert.equal(isValidCalendarDate("2025-02-29"), false);
  assert.equal(isValidCalendarDate("2024-02-29"), true);
  assert.equal(isValidCalendarDate("2026-13-01"), false);
  assert.equal(isValidCalendarDate("2026-04-31"), false);
  assert.equal(isValidCalendarDate("2026-12-26"), true);
  assert.equal(isValidCalendarDate("26/12/2026"), false);
  assert.equal(isValidCalendarDate(""), false);
  assert.ok(Number.isNaN(parseDateStrict("2026-02-30")));
  assert.ok(Number.isNaN(parseDateStrict("2026-02-30T10:00:00.000Z")));
  assert.equal(parseDateStrict("2024-02-29T00:00:00.000Z"), Date.UTC(2024, 1, 29));
});

test("money: invalid calendar date never rolls over into a deadline", () => {
  // 2026-02-30 does not exist: addDays must not silently use 2026-03-02.
  const out = addDays("2026-02-30", 7);
  assert.notEqual(out.slice(0, 10), "2026-03-09");
  assert.equal(addDays("2026-12-01T10:00:00.000Z", 7), "2026-12-08T10:00:00.000Z");
  assert.equal(addDays("2024-02-28T00:00:00.000Z", 1), "2024-02-29T00:00:00.000Z");
});

import { repTrust, companyTrust, normalizeContact, slugify, monthlyInvoice, certCode } from "../.unit-build/lib/trust.js";
import { GUIDES } from "../.unit-build/lib/guides.js";

const sale = (over = {}) => ({
  id: "s1", missionId: "m1", missionTitle: "Mission", companyId: "c1", repId: "r1", repName: "Rep",
  amount: 10000, clientRef: "X", evidence: "e", status: "confirmée", paymentStatus: "payée",
  commissionPayer: "entreprise", commissionTotal: 1000, repShare: 700, platformShare: 300,
  createdAt: "2026-12-01T00:00:00.000Z", confirmedAt: "2026-12-03T00:00:00.000Z",
  paidAt: "2026-12-10T00:00:00.000Z", ...over,
});

test("trust: new rep has no invented score", () => {
  const t = repTrust([], "r1");
  assert.equal(t.label, "nouveau");
  assert.equal(t.confirmed, 0);
  assert.equal(t.confirmationRate, null);
  assert.equal(t.avgPaymentDays, null);
});

test("trust: rep/company computed from real sales only", () => {
  const sales = [sale(), sale({ id: "s2", status: "refusée", paymentStatus: "à payer", paidAt: undefined }),
    sale({ id: "s3", commissionCancelled: true })];
  const t = repTrust(sales, "r1");
  assert.equal(t.confirmed, 1);
  assert.equal(t.confirmationRate, 50);
  assert.equal(t.avgPaymentDays, 7);
  const c = companyTrust(sales, "c1");
  assert.equal(c.paysOnTime, true);
  assert.equal(companyTrust([sale({ paidAt: "2026-12-25T00:00:00.000Z" })], "c1").paysOnTime, false);
  assert.equal(companyTrust([], "c1").paysOnTime, false);
});

test("anti-doublon: contact normalization phone/email", () => {
  assert.equal(normalizeContact("+212 612-345-678"), "0612345678");
  assert.equal(normalizeContact("0612345678"), "0612345678");
  assert.equal(normalizeContact(" Client@Example.COM "), "client@example.com");
});

test("seo slug + guides + cert code deterministic", () => {
  assert.equal(slugify("Fès"), "fes");
  assert.equal(slugify("Services aux entreprises"), "services-aux-entreprises");
  assert.equal(GUIDES.length, 3);
  assert.equal(certCode("r1", 2), certCode("r1", 2));
  assert.notEqual(certCode("r1", 2), certCode("r1", 3));
});

test("monthly invoice: TVA 20% on 3% only, month filter, cancelled excluded", () => {
  const inv = monthlyInvoice([sale(), sale({ id: "s2", confirmedAt: "2026-11-03T00:00:00.000Z" }),
    sale({ id: "s3", commissionCancelled: true })], "2026-12");
  assert.equal(inv.sales.length, 1);
  assert.equal(inv.repShare, 700);
  assert.equal(inv.platformShare, 300);
  assert.equal(inv.vatAmount, 60);
  assert.equal(inv.totalDue, 1060);
});

test("chatbot WOW: quick actions directes + intents publier/candidater/COD/aide", () => {
  assert.ok(QUICK_ACTIONS.some(q => q.href === "/aide-technique"));
  assert.ok(QUICK_ACTIONS.some(q => q.href?.startsWith("/commande/nouvelle")));
  assert.equal(answerChat("comment publier une mission ?").intent, "publier");
  assert.equal(answerChat("commander en COD").intent, "cod");
  assert.equal(answerChat("aide technique").intent, "aide-technique");
  assert.equal(answerChat("passkey refusée").escalate, true);
  assert.equal(answerChat("créer un ticket support").intent, "ticket");
  assert.equal(answerChat("zzzzqqqq").escalate, true);
});

test("chatbot WOW: contexte page + rôle", () => {
  const a = answerChat("aide", { path: "/missions" });
  assert.equal(a.intent, "contexte-page");
  assert.ok(a.links.some(l => l.href.startsWith("/commande")));
  const b = answerChat("comment fonctionne la commission ?", { role: "company" });
  assert.ok(b.links.some(l => l.href.includes("next=%2Fdashboard")));
  const c = answerChat("comment fonctionne la commission ?", { role: "rep" });
  assert.ok(c.links.some(l => l.href === "/missions"));
  assert.ok(!/votre part|la part Sellink/.test(answerChat("commission pour 20000 MAD").text.replace("part du commercial", "")));
});
