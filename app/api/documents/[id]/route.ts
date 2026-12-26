import { existsSync, readFileSync } from "fs";
import { join } from "path";
import { db, sessionUser, dbReady, isAdminUser } from "@/lib/server";
import { uploadsDir } from "@/lib/persist";

// Téléchargement contrôlé d'une preuve : propriétaire, contrepartie de la vente, ou admin.
const EXT: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png" };

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) { await dbReady();
  const me = sessionUser(req);
  if (!me) return Response.json({ error: "Connexion requise." }, { status: 401 });
  const { id } = await ctx.params;
  const d = db();
  const doc = (d.documents ?? []).find(x => x.id === id);
  if (!doc) return Response.json({ error: "Document introuvable." }, { status: 404 });

  const sale = d.sales.find(s => s.evidenceDocId === doc.id);
  const allowed = doc.ownerId === me.id || isAdminUser(me) || (sale && (sale.companyId === me.id || sale.repId === me.id));
  if (!allowed) return Response.json({ error: "Accès refusé." }, { status: 403 });

  const path = join(uploadsDir, `${doc.id}.${EXT[doc.mime] ?? "bin"}`);
  if (!existsSync(path)) return Response.json({ error: "Fichier indisponible (stockage éphémère)." }, { status: 410 });
  const buffer = readFileSync(path);
  const download = new URL(req.url).searchParams.get("download") === "1";
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": doc.mime,
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${doc.name.replace(/["\\]/g, "")}"`,
      "Content-Length": String(buffer.length),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
