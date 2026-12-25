#!/usr/bin/env node
// Migration et exploitation PostgreSQL pour Sellink.
//
//   DATABASE_URL=postgres://… node scripts/pg-migrate.mjs            # crée la table
//   DATABASE_URL=postgres://… node scripts/pg-migrate.mjs --import   # pousse l'état SQLite local
//   DATABASE_URL=postgres://… node scripts/pg-migrate.mjs --status   # état de la base distante
//
// Sans DATABASE_URL, le script explique quoi faire et sort en code 0 (l'application
// continue de fonctionner en stockage local) — il n'échoue donc jamais la CI.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const url = process.env.DATABASE_URL;
const args = process.argv.slice(2);
const wantImport = args.includes("--import");
const wantStatus = args.includes("--status");

if (!url) {
  console.log("[pg] DATABASE_URL absent — rien à faire, le stockage local (SQLite) reste utilisé.");
  process.exit(0);
}

async function main() {
  let pg;
  try {
    pg = await import("pg");
  } catch {
    console.error("[pg] le paquet « pg » n'est pas installé (npm i pg).");
    process.exit(1);
  }

  const pool = new pg.Pool({
    connectionString: url,
    ssl: process.env.PG_NO_SSL === "1" ? undefined : { rejectUnauthorized: false },
    connectionTimeoutMillis: 10_000,
    application_name: "sellink-migrate",
  });

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS sellink_state (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        revision BIGINT NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`);
    console.log("[pg] table sellink_state prête.");

    const { rows } = await pool.query(
      "SELECT revision, updated_at, pg_column_size(data) AS size FROM sellink_state WHERE id = 'main'",
    );
    if (rows.length) {
      console.log(`[pg] état distant : révision ${rows[0].revision}, ${rows[0].size} octets, maj ${rows[0].updated_at.toISOString?.() ?? rows[0].updated_at}`);
    } else {
      console.log("[pg] aucun état distant pour l'instant.");
    }

    if (wantImport) {
      const file = process.env.SELLINK_SQLITE ?? join(process.cwd(), "data", "sellink.sqlite");
      if (!existsSync(file)) {
        console.error(`[pg] fichier local introuvable : ${file}`);
        process.exit(1);
      }
      const db = new DatabaseSync(file);
      const row = db.prepare("SELECT data FROM state WHERE id = ?").get("main");
      db.close();
      if (!row?.data) {
        console.error("[pg] aucun état dans la base locale.");
        process.exit(1);
      }
      const data = JSON.parse(row.data);
      await pool.query(
        `INSERT INTO sellink_state (id, data, revision, updated_at) VALUES ('main', $1::jsonb, 1, now())
         ON CONFLICT (id) DO UPDATE SET data = excluded.data, revision = sellink_state.revision + 1, updated_at = now()`,
        [JSON.stringify(data)],
      );
      console.log(`[pg] état local importé : ${data.users?.length ?? 0} comptes, ${data.missions?.length ?? 0} missions.`);
    }

    if (!wantStatus && !wantImport) {
      console.log("[pg] fait. Rien d'autre à faire : l'application hydrate son état depuis cette table au démarrage.");
    }
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("[pg] échec :", err instanceof Error ? err.message : err);
  process.exit(1);
});
