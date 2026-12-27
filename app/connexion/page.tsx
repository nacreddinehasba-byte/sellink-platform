import type { Metadata } from "next";
import LoginClient from "./LoginClient";
import { oauthConfigured } from "@/lib/security";

// Page de connexion : le mot de passe de démonstration n'est affiché que s'il est
// réellement configuré sur cet environnement (SELLINK_DEMO_PASSWORD).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Connexion",
  description: "Connectez-vous à votre compte Sellink (entreprise ou commercial).",
  robots: { index: false, follow: true },
  alternates: { canonical: "/connexion" },
};

export default function Page() {
  return <LoginClient demoPassword={process.env.SELLINK_DEMO_PASSWORD ?? ""} oauth={oauthConfigured()} />;
}
