// Réplication PostgreSQL (optionnelle) de l'état applicatif.
//
// Pourquoi ce design : l'application lit son état de façon synchrone (`db()` renvoie
// directement l'objet en mémoire, utilisé dans 26 endroits dont des composants serveur).
// Brancher un client PostgreSQL asynchrone à la place aurait imposé de réécrire tous ces
// appels. On garde donc la mémoire comme source de vérité, avec :
//   - une **hydratation** au démarrage (si la base PostgreSQL contient un état, il remplace
//     le local vide) ;
//   - une **écriture différée** (write-behind) après chaque mutation, groupée sur 300 ms.
//
// Conséquences, documentées et affichées dans /api/health :
//   - une instance = cohérence immédiate ; plusieurs instances = cohérence à quelques
//     secondes près (dernier écrivain gagnant, compteur `revision` incrémental).
//   - PostgreSQL reste **facultatif** : sans `DATABASE_URL`, rien n'est chargé, aucune
//     connexion n'est ouverte, et le stockage local (SQLite) fait foi.
import type { Pool as PgPool } from "pg";

type Pg = { pool: PgPool };

const STATE_ID = "main";
let pg: Pg | null = null;
let pgState: "off" | "connecting" | "ok" | "error" = "off";
let pgError: string | null = null;
let lastFlushAt: string | null = null;
let revision = 0;
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let pending: unknown | null = null;
// Reconnexion : une base peut démarrer après l'application (conteneur, base gérée).
// On ne verrouille donc pas sur un échec définitif, on réessaie avec un délai croissant.
let retryAt = 0;
let attempts = 0;
const BACKOFF_MS = [2_000, 5_000, 15_000, 60_000];

export function pgConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function pgStatus() {
  return {
    enabled: pgConfigured(),
    state: pgState,
    error: pgError,
    lastFlushAt,
    revision,
    mode: "write-behind" as const,
    retryInSeconds: pgState === "error" ? Math.max(0, Math.ceil((retryAt - Date.now()) / 1000)) : 0,
  };
}

async function connect(): Promise<Pg | null> {
  if (!pgConfigured()) return null;
  if (pg) return pg;
  // En échec, on attend le prochain créneau de reconnexion au lieu de marteler la base.
  if (pgState === "error" && Date.now() < retryAt) return null;
  pgState = "connecting";
  try {
    const { Pool } = (await import("pg")) as typeof import("pg");
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PG_NO_SSL === "1" ? undefined : { rejectUnauthorized: false },
      max: Number(process.env.PG_POOL_MAX ?? 3),
      connectionTimeoutMillis: 8000,
      idleTimeoutMillis: 30_000,
      application_name: "sellink",
    });
    await pool.query(`
      CREATE TABLE IF NOT EXISTS sellink_state (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        revision BIGINT NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`);
    pg = { pool };
    pgState = "ok";
    pgError = null;
    attempts = 0;
    retryAt = 0;
    return pg;
  } catch (err) {
    pgState = "error";
    pgError = err instanceof Error ? err.message.slice(0, 200) : "connexion impossible";
    const delay = BACKOFF_MS[Math.min(attempts, BACKOFF_MS.length - 1)];
    attempts += 1;
    retryAt = Date.now() + delay;
    console.warn(`[sellink] PostgreSQL indisponible (${pgError}) — nouvelle tentative dans ${Math.round(delay / 1000)} s, stockage local en attendant.`);
    return null;
  }
}

/**
 * Récupère l'état partagé. Renvoie `null` si PostgreSQL n'est pas configuré,
 * injoignable, ou encore vide.
 */
export async function pgHydrate<T>(): Promise<T | null> {
  const conn = await connect();
  if (!conn) return null;
  try {
    const { rows } = await conn.pool.query<{ data: T; revision: string }>(
      "SELECT data, revision FROM sellink_state WHERE id = $1",
      [STATE_ID],
    );
    if (!rows.length) return null;
    revision = Number(rows[0].revision) || 0;
    return rows[0].data;
  } catch (err) {
    pgState = "error";
    pgError = err instanceof Error ? err.message.slice(0, 200) : "lecture impossible";
    return null;
  }
}

async function writeThrough(data: unknown) {
  const conn = await connect();
  if (!conn) return;
  try {
    revision += 1;
    await conn.pool.query(
      `INSERT INTO sellink_state (id, data, revision, updated_at) VALUES ($1, $2::jsonb, $3, now())
       ON CONFLICT (id) DO UPDATE SET data = excluded.data, revision = sellink_state.revision + 1, updated_at = now()`,
      [STATE_ID, JSON.stringify(data), revision],
    );
    lastFlushAt = new Date().toISOString();
    pgState = "ok";
  } catch (err) {
    pgState = "error";
    pgError = err instanceof Error ? err.message.slice(0, 200) : "écriture impossible";
    console.warn(`[sellink] réplication PostgreSQL échouée (${pgError}) — l'état local reste valide.`);
  }
}

/**
 * Programme une réplication. Les écritures rapprochées sont regroupées : une seule
 * requête toutes les 300 ms au maximum, avec le dernier état connu.
 */
export function pgScheduleSave(data: unknown) {
  if (!pgConfigured()) return;
  pending = data;
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    const snapshot = pending;
    pending = null;
    if (snapshot) void writeThrough(snapshot);
  }, 300);
  // Ne bloque pas l'arrêt du processus pour un simple flush.
  flushTimer.unref?.();
}

/** Force une réplication immédiate (tests, scripts d'exploitation, arrêt propre). */
export async function pgFlushNow(data: unknown) {
  if (!pgConfigured()) return;
  if (flushTimer) { clearTimeout(flushTimer); flushTimer = null; }
  pending = null;
  await writeThrough(data);
}

export async function pgClose() {
  if (!pg) return;
  try { await pg.pool.end(); } catch { /* déjà fermée */ }
  pg = null;
  pgState = "off";
}
