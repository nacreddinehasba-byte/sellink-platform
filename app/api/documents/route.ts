import { createHash } from "crypto";
import { existsSync, mkdirSync, writeFileSync } from "fs";
import { join } from "path";
import { sessionUser, persist, documents, newId, now, rateLimited, crossOrigin, dbReady } from "@/lib/server";
import { uploadsDir } from "@/lib/persist";

// Dépôt d'une preuve de vente (facture, bon de commande, reçu).
// Contrôles : session obligatoire, 5 Mo maximum, PDF/JPEG/PNG vérifiés par magic bytes,
// nom de fichier jamais réutilisé (id aléatoire), empreinte SHA-256 conservée.
const MAX = 5 * 1024 * 1024;
const ALLOWED: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png" };

function sniff(buf: Buffer): string | null {
  if (buf.length > 5 && buf.subarray(0, 5).toString("latin1") === "%PDF-") return "application/pdf";
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  return null;
}

export async function POST(req: Request) {
  await dbReady();
  if (crossOrigin(req)) return Response.json({ error: "Origine non autorisée." }, { status: 403 });
  const me = sessionUser(req);
  if (!me) return Response.json({ error: "Connexion requise." }, { status: 401 });
  if (rateLimited(req, "upload", 20, 3600e3)) return Response.json({ error: "Trop de dépôts en une heure. Réessayez plus tard." }, { status: 429 });

  const declared=Number(req.headers.get("content-length")??0);
  if(declared>MAX+65536) return Response.json({ error: "Fichier trop lourd (5 Mo maximum)." }, { status: 413 });
  let form: FormData;
  try { form = await req.formData(); } catch { return Response.json({ error: "Envoi invalide." }, { status: 400 }); }
  const file = form.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Aucun fichier reçu." }, { status: 400 });
  if (file.size === 0) return Response.json({ error: "Fichier vide." }, { status: 400 });
  if (file.size > MAX) return Response.json({ error: "Fichier trop lourd (5 Mo maximum)." }, { status: 413 });

  const buffer = Buffer.from(await file.arrayBuffer());
  const mime = sniff(buffer);
  if (!mime || !ALLOWED[mime]) return Response.json({ error: "Format non accepté : PDF, JPG ou PNG uniquement." }, { status: 415 });

  const id = newId();
  const ext = ALLOWED[mime];
  try {
    if (!existsSync(uploadsDir)) mkdirSync(uploadsDir, { recursive: true });
    writeFileSync(join(uploadsDir, `${id}.${ext}`), buffer, { mode: 0o640 });
  } catch {
    return Response.json({ error: "Stockage indisponible pour le moment." }, { status: 503 });
  }

  const doc = {
    id, ownerId: me.id,
    name: String(file.name || "preuve").slice(0, 120),
    mime, size: buffer.length,
    sha256: createHash("sha256").update(buffer).digest("hex"),
    at: now(),
  };
  documents().push(doc);
  persist();
  return Response.json({ ok: true, document: { id: doc.id, name: doc.name, mime: doc.mime, size: doc.size, at: doc.at } });
}

export function GET() { return Response.json({ error: "Utilisez POST pour déposer un document." }, { status: 405 }); }
