import type { Metadata } from "next";
import HowItWorks from "./HowItWorks";
export const metadata: Metadata = { alternates: { canonical: "/comment-ca-marche" },
 title: "Comment ça marche",
 description: "Entreprises et commerciaux indépendants au Maroc : mission gratuite, vente déclarée avec preuve, commission seulement après confirmation (commission partagée).",
 openGraph: { title: "Comment ça marche", description: "Vendez plus. Recrutez zéro. Commission uniquement après une vente confirmée.", type: "website" },
};
export default function Page(){ return <HowItWorks/>; }
