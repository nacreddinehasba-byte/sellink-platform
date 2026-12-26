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

import { jsonLdSafe, passwordStrength, newTotpSecret, totpCode, verifyTotp, validateOAuthCallback, canUnlink, oauthConfig } from "../.unit-build/lib/security.js";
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
