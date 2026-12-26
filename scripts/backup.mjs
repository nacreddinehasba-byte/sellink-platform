#!/usr/bin/env node
// Sauvegarde de la base Sellink (SQLite) — copie cohérente + rotation.
// Usage : node scripts/backup.mjs [--keep=7]
// Sortie : backups/sellink-AAAAMMJJ-HHMMSS.sqlite (+ .json si l'ancien stockage fichier existe)
import { DatabaseSync } from "node:sqlite";
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, unlinkSync } from "node:fs";
import { join } from "node:path";

const keepArg = process.argv.find(a => a.startsWith("--keep="));
const keep = Math.max(1, Number(keepArg?.split("=")[1] ?? 7));
const dataDir = join(process.cwd(), "data");
const dbFile = join(dataDir, "sellink.sqlite");
const backupDir = join(process.cwd(), "backups");
const stamp = new Date().toISOString().replace(/[-:]/g, "").replace("T", "-").slice(0, 15);

if (!existsSync(backupDir)) mkdirSync(backupDir, { recursive: true });

if (existsSync(dbFile)) {
  // WAL checkpoint : garantit un fichier .sqlite autonome et cohérent avant copie.
  try {
    const db = new DatabaseSync(dbFile);
    db.exec("PRAGMA wal_checkpoint(TRUNCATE)");
    db.close();
  } catch (e) {
    console.warn("[backup] checkpoint impossible, copie quand même :", e?.message ?? e);
  }
  const target = join(backupDir, `sellink-${stamp}.sqlite`);
  copyFileSync(dbFile, target);
  console.log(`[backup] ${target} — ${(statSync(target).size / 1024).toFixed(1)} Ko`);
} else {
  const json = join(dataDir, "sellink.json");
  if (existsSync(json)) {
    const target = join(backupDir, `sellink-${stamp}.json`);
    copyFileSync(json, target);
    console.log(`[backup] ${target} (stockage fichier)`);
  } else {
    // Fresh CI checkout: data/ does not exist yet (server/journeys run later),
    // so there is legitimately nothing to back up — warn, do not fail the job.
    console.error("[backup] aucune base trouvée dans data/ — rien à sauvegarder.");
    process.exit(process.env.CI ? 0 : 1);
  }
}

// Rotation : ne garder que les N sauvegardes les plus récentes.
const files = readdirSync(backupDir)
  .filter(f => /^sellink-.*\.(sqlite|json)$/.test(f))
  .map(f => ({ f, t: statSync(join(backupDir, f)).mtimeMs }))
  .sort((a, b) => b.t - a.t);
for (const old of files.slice(keep)) {
  unlinkSync(join(backupDir, old.f));
  console.log(`[backup] rotation : ${old.f} supprimé`);
}
console.log(`[backup] ${Math.min(files.length, keep)} sauvegarde(s) conservée(s) dans backups/`);
