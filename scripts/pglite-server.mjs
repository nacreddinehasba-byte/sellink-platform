#!/usr/bin/env node
// Serveur PostgreSQL de test, sans installation ni conteneur : PGlite (PostgreSQL
// compilé en WebAssembly) exposé sur un port TCP compatible avec le protocole `pg`.
//
//   node scripts/pglite-server.mjs --port 55432 --dir /tmp/sellink-pg-test
//
// Sert uniquement à vérifier le chemin PostgreSQL de l'application en local et en CI.
// Ce n'est pas un substitut à une vraie base pour la production (pas de persistance
// distribuée, une seule écriture à la fois).

import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const args = process.argv.slice(2);
const getArg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const port = Number(getArg("port", "55432"));
const dir = getArg("dir", "/tmp/sellink-pg-test");

const db = await PGlite.create({ dataDir: dir });
const server = new PGLiteSocketServer({ db, port, host: "127.0.0.1", maxConnections: 8 });
await server.start();

console.log(`[pglite] PostgreSQL de test à l'écoute sur postgres://postgres@127.0.0.1:${port}/postgres (données : ${dir})`);

const shutdown = async () => {
  try { await server.stop(); } catch { /* déjà arrêté */ }
  try { await db.close(); } catch { /* déjà fermé */ }
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

// Reste vivant jusqu'à l'arrêt explicite.
setInterval(() => {}, 1 << 30);
