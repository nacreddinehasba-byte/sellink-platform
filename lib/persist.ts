// Stockage d'état Sellink.
// - Driver principal : SQLite natif de Node 22 (`node:sqlite`), synchrone, ACID,
//   mode WAL — pas de dépendance externe, pas de perte de données au redémarrage.
// - Repli automatique : fichier JSON (ancien comportement), utile si le runtime
//   n'expose pas `node:sqlite` (Node < 22.3) ou si le disque est en lecture seule.
// En production multi-instances (Vercel), SQLite reste local à l'instance :
// brancher PostgreSQL/Supabase pour un état partagé (voir docs/INTEGRATIONS.md).
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "fs";
import { join } from "path";

export type StorageDriver = "sqlite" | "file";

// Sur Vercel le système de fichiers est éphémère : on reste dans /tmp.
export const dataDir = process.env.VERCEL ? "/tmp/sellink" : join(process.cwd(), "data");
export const uploadsDir = join(dataDir, "uploads");
const jsonPath = join(dataDir, "sellink.json");
const sqlitePath = join(dataDir, "sellink.sqlite");

type SqliteDb = {
  exec: (sql: string) => void;
  prepare: (sql: string) => { run: (...args: unknown[]) => unknown; get: (...args: unknown[]) => unknown; all: (...args: unknown[]) => unknown[] };
  close: () => void;
};

let driver: StorageDriver | null = null;
let sqlite: SqliteDb | null = null;

function ensureDir(dir: string) {
  try { if (!existsSync(dir)) mkdirSync(dir, { recursive: true }); } catch { /* lecture seule */ }
}

function openSqlite(): SqliteDb | null {
  if (sqlite) return sqlite;
  try {
    // getBuiltinModule évite que le bundler tente de résoudre le module natif.
    const getBuiltin = (process as unknown as { getBuiltinModule?: (n: string) => unknown }).getBuiltinModule;
    const mod = getBuiltin?.("node:sqlite") as { DatabaseSync?: new (p: string) => SqliteDb } | undefined;
    if (!mod?.DatabaseSync) return null;
    ensureDir(dataDir);
    const db = new mod.DatabaseSync(sqlitePath);
    db.exec("PRAGMA journal_mode = WAL");
    db.exec("PRAGMA synchronous = NORMAL");
    db.exec("PRAGMA busy_timeout = 3000");
    db.exec("CREATE TABLE IF NOT EXISTS state (id TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at TEXT NOT NULL)");
    db.exec("CREATE TABLE IF NOT EXISTS outbox (id TEXT PRIMARY KEY, payload TEXT NOT NULL, created_at TEXT NOT NULL)");
    sqlite = db;
    return db;
  } catch {
    return null;
  }
}

function readJson(): unknown | null {
  try {
    if (!existsSync(jsonPath)) return null;
    return JSON.parse(readFileSync(jsonPath, "utf8"));
  } catch {
    return null;
  }
}

/** Charge l'état applicatif (ou null si aucun état n'existe encore). */
export function loadState<T>(): T | null {
  const db = openSqlite();
  if (db) {
    try {
      const row = db.prepare("SELECT data FROM state WHERE id = ?").get("main") as { data?: string } | undefined;
      if (row?.data) { driver = "sqlite"; return JSON.parse(row.data) as T; }
      // Migration douce : un ancien fichier JSON est importé une seule fois.
      const legacy = readJson();
      if (legacy) { driver = "sqlite"; saveState(legacy); return legacy as T; }
      driver = "sqlite";
      return null;
    } catch {
      driver = "file";
    }
  } else {
    driver = "file";
  }
  const legacy = readJson();
  return legacy ? (legacy as T) : null;
}

/** Écrit l'état applicatif de façon atomique. */
export function saveState(data: unknown): boolean {
  const payload = JSON.stringify(data);
  const db = openSqlite();
  if (db) {
    try {
      db.prepare("INSERT INTO state (id, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at")
        .run("main", payload, new Date().toISOString());
      driver = "sqlite";
      return true;
    } catch {
      driver = "file";
    }
  }
  try {
    ensureDir(dataDir);
    const tmp = jsonPath + ".tmp";
    writeFileSync(tmp, payload);
    renameSync(tmp, jsonPath);
    driver = "file";
    return true;
  } catch {
    return false;
  }
}

/** Driver effectif (pour /api/health et les diagnostics). */
export function storageInfo() {
  return {
    driver: driver ?? (openSqlite() ? "sqlite" : "file"),
    file: driver === "file" ? jsonPath : sqlitePath,
    ephemeral: Boolean(process.env.VERCEL),
  };
}

/** Enregistre un e-mail sortant (outbox consultable, sans dépendance externe). */
export function saveEmail(payload: unknown) {
  const db = openSqlite();
  const record = { id: `mail_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`, payload, at: new Date().toISOString() };
  if (db) {
    try {
      db.prepare("INSERT INTO outbox (id, payload, created_at) VALUES (?, ?, ?)")
        .run(record.id, JSON.stringify(payload), record.at);
      return record.id;
    } catch { /* repli fichier */ }
  }
  try {
    ensureDir(dataDir);
    const file = join(dataDir, "outbox.json");
    const list = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];
    list.push(record);
    const kept = list.slice(-300);
    writeFileSync(file, JSON.stringify(kept, null, 1));
  } catch { /* ignore */ }
  return record.id;
}

/** Derniers e-mails (debug local uniquement, jamais exposé en production). */
export function recentEmails(limit = 20): { id: string; payload: unknown; at: string }[] {
  const db = openSqlite();
  if (db) {
    try {
      const rows = db.prepare("SELECT id, payload, created_at FROM outbox ORDER BY created_at DESC LIMIT ?").all(limit) as { id: string; payload: string; created_at: string }[];
      return rows.map(r => ({ id: r.id, payload: JSON.parse(r.payload), at: r.created_at }));
    } catch { /* repli */ }
  }
  try {
    const file = join(dataDir, "outbox.json");
    if (!existsSync(file)) return [];
    const list = JSON.parse(readFileSync(file, "utf8")) as { id: string; payload: unknown; at: string }[];
    return list.slice(-limit).reverse();
  } catch {
    return [];
  }
}
