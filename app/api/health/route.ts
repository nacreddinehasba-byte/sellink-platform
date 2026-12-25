import { NextResponse } from "next/server";
import { db, dbReady, storage } from "@/lib/server";

// Sonde de santé : version, mode de stockage effectif, volumétrie, e-mails.
// Aucune donnée personnelle n'est exposée.
export const dynamic = "force-dynamic";

export async function GET() {
  await dbReady();
  const d = db();
  const s = storage();
  return NextResponse.json({
    ok: true,
    service: "sellink",
    version: "2026.12.25",
    mode: process.env.DATABASE_URL ? "database" : "local",
    storage: {
      driver: s.driver,
      ephemeral: s.ephemeral,
      durable: !s.ephemeral,
      // Réplication PostgreSQL : « off » sans DATABASE_URL, sinon ok / error.
      postgres: s.postgres,
    },
    email: { provider: process.env.RESEND_API_KEY ? "resend" : "outbox" },
    data: {
      users: d.users.length,
      missions: d.missions.filter(m => m.status === "publiée").length,
      sales: d.sales.length,
      documents: (d.documents ?? []).length,
    },
    uptime: Math.round(process.uptime()),
    at: new Date().toISOString(),
  });
}
