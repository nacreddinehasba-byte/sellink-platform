import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Aide technique",
  description: "Statut du service, guides pas à pas (connexion, OAuth, passkey, publier, candidater, COD, paiement) et ticket support Sellink.",
  alternates: { canonical: "/aide-technique" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
