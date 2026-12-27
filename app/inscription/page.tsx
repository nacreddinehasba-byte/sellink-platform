import InscriptionClient from "./InscriptionClient";
import { oauthConfigured } from "@/lib/security";

// Rendu serveur de l'état OAuth : aucun flash « Bientôt » si Google/GitHub
// sont réellement configurés sur cet environnement.
export const dynamic = "force-dynamic";

export default function Page() {
  return <InscriptionClient oauth={oauthConfigured()} />;
}
