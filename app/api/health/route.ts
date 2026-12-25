import { NextResponse } from "next/server";
import { dbReady } from "@/lib/server";

// Sonde de santé publique : uniquement l'état du service.
// Aucun volume, mode de stockage ni fournisseur n'est exposé (audit H8).
export const dynamic = "force-dynamic";

export async function GET() {
  await dbReady();
  return NextResponse.json({
    ok: true,
    service: "sellink",
    at: new Date().toISOString(),
  });
}
