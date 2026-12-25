#!/usr/bin/env node
// Vérification de bout en bout du chemin PostgreSQL, sans base à installer :
// PGlite (PostgreSQL en WebAssembly) expose un port compatible avec le protocole `pg`.
//
//   node scripts/test-pg.mjs        (nécessite `npm run build` au préalable)
//
// Ce que le test prouve réellement :
//   1. l'application démarre avec DATABASE_URL et crée la table ;
//   2. une inscription est répliquée vers PostgreSQL (révision qui monte) ;
//   3. une instance neuve (répertoire de données vide) **récupère** cet état depuis
//      PostgreSQL — c'est l'hydratation, pas une illusion de mémoire partagée ;
//   4. le mot de passe du compte importé fonctionne (l'état migré est complet).
//
// Ce qu'il ne prouve pas : le comportement d'une vraie base distante (TLS, latence,
// coupures réseau) ni la concurrence entre plusieurs instances.

import { spawn } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";

const PG_PORT = 55432;
const APP_A_PORT = 3101;
const APP_B_PORT = 3102;
const DIR_A = "/tmp/sellink-pg-a";
const DIR_B = "/tmp/sellink-pg-b";
const PG_DIR = "/tmp/sellink-pg-store";
const DATABASE_URL = `postgres://postgres@127.0.0.1:${PG_PORT}/postgres`;
const EMAIL = `pg-test-${Date.now()}@sellink.local`;
const PASSWORD = "motdepasse-pg-2026";

let pass = 0, fail = 0;
const ok = (name, cond, detail = "") => {
  console.log(`${cond ? "PASS" : "FAIL"} ${name}${!cond && detail ? ` — ${detail}` : ""}`);
  cond ? pass++ : fail++;
};

const children = [];
function start(cmd, args, env, label) {
  const child = spawn(cmd, args, { env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"], detached: true });
  child.unref();
  children.push(child);
  child.stdout.on("data", (d) => process.env.PG_TEST_VERBOSE && process.stdout.write(`[${label}] ${d}`));
  child.stderr.on("data", (d) => process.env.PG_TEST_VERBOSE && process.stderr.write(`[${label}] ${d}`));
  return child;
}

async function waitFor(url, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(url);
      if (r.ok) return await r.json();
    } catch { /* pas encore prêt */ }
    await sleep(500);
  }
  throw new Error(`délai dépassé en attendant ${url}`);
}

const appEnv = (dir, port) => ({
  PORT: String(port),
  DATABASE_URL,
  PG_NO_SSL: "1",
  SELLINK_DATA_DIR: dir,
  SESSION_SECRET: "pg-test-secret-not-a-production-value",
  SELLINK_DEMO_PASSWORD: "demo-sellink-2026",
  NEXT_TELEMETRY_DISABLED: "1",
});

function killTree(child, signal = "SIGTERM") {
  try { process.kill(-child.pid, signal); } catch {
    try { child.kill(signal); } catch { /* déjà arrêté */ }
  }
}

async function stopTree(child) {
  killTree(child, "SIGTERM");
  await sleep(1500);
  killTree(child, "SIGKILL");
}

async function stopAll() {
  for (const c of children) await stopTree(c);
}

async function main() {
  if (!existsSync(".next/BUILD_ID")) {
    console.error("Build absent : lancez `npm run build` avant ce test.");
    process.exit(1);
  }
  for (const dir of [DIR_A, DIR_B, PG_DIR]) rmSync(dir, { recursive: true, force: true });

  // 1. Base PostgreSQL de test
  start(process.execPath, ["scripts/pglite-server.mjs", "--port", String(PG_PORT), "--dir", PG_DIR], {}, "pglite");
  // Attend que le socket TCP accepte réellement une connexion avant de lancer l'application.
  const { connect } = await import("node:net");
  const portOpen = () => new Promise((resolve) => {
    const sock = connect({ host: "127.0.0.1", port: PG_PORT }, () => { sock.end(); resolve(true); });
    sock.on("error", () => resolve(false));
    sock.setTimeout(700, () => { sock.destroy(); resolve(false); });
  });
  let pgReady = false;
  for (let i = 0; i < 60; i++) { if (await portOpen()) { pgReady = true; break; } await sleep(500); }
  ok("PostgreSQL de test à l'écoute", pgReady);
  if (!pgReady) throw new Error("PostgreSQL de test indisponible");

  // 2. Instance A : démarrage, réplication
  const appA = start("npx", ["next", "start", "-p", String(APP_A_PORT)], appEnv(DIR_A, APP_A_PORT), "app-a");
  const healthA = await waitFor(`http://127.0.0.1:${APP_A_PORT}/api/health`);
  ok("application démarre avec DATABASE_URL", healthA.ok === true);
  ok("réplication PostgreSQL active", healthA.storage?.postgres?.enabled === true && healthA.storage?.postgres?.state !== "error",
    JSON.stringify(healthA.storage?.postgres));

  const reg = await fetch(`http://127.0.0.1:${APP_A_PORT}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role: "rep", name: "Compte PG test", email: EMAIL, password: PASSWORD, city: "Casablanca", sector: "Cosmétiques" }),
  });
  ok("inscription acceptée sur l'instance A", reg.status === 200 || reg.status === 201, `HTTP ${reg.status}`);

  // Attend la réplication (regroupement 300 ms + latence)
  let revision = 0, lastFlush = null;
  for (let i = 0; i < 40; i++) {
    await sleep(500);
    const h = await (await fetch(`http://127.0.0.1:${APP_A_PORT}/api/health`)).json();
    revision = h.storage?.postgres?.revision ?? 0;
    lastFlush = h.storage?.postgres?.lastFlushAt ?? null;
    if (revision > 0) break;
  }
  ok("état répliqué vers PostgreSQL (révision > 0)", revision > 0, `révision ${revision}`);
  ok("dernière écriture PostgreSQL horodatée", Boolean(lastFlush));

  // 3. Instance B : répertoire vide, même base distante
  await stopTree(appA);
  rmSync(DIR_A, { recursive: true, force: true });

  start("npx", ["next", "start", "-p", String(APP_B_PORT)], appEnv(DIR_B, APP_B_PORT), "app-b");
  const healthB = await waitFor(`http://127.0.0.1:${APP_B_PORT}/api/health`);
  ok("instance B démarre sur un répertoire vide", healthB.ok === true);

  const login = await fetch(`http://127.0.0.1:${APP_B_PORT}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  const loginBody = await login.json().catch(() => ({}));
  ok("compte créé sur A retrouvé sur B (hydratation)", login.status === 200, `HTTP ${login.status} ${loginBody?.error ?? ""}`);
  ok("mot de passe conservé à l'identique après migration",
    typeof loginBody?.user?.email === "string" ? loginBody.user.email === EMAIL : login.status === 200);

  const data = await (await fetch(`http://127.0.0.1:${APP_B_PORT}/api/data`, {
    headers: { cookie: login.headers.get("set-cookie")?.split(";")[0] ?? "" },
  })).json();
  ok("session valide sur l'instance B", data?.session !== null && data?.session !== undefined);
}

main()
  .catch((err) => { console.error("ÉCHEC :", err instanceof Error ? err.message : err); fail++; })
  .finally(async () => {
    await stopAll();
    console.log(`\n${pass} passed, ${fail} failed`);
    process.exit(fail ? 1 : 0);
  });
