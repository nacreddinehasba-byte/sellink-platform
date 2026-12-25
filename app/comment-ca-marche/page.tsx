import type { Metadata } from "next";
import HowItWorks from "./HowItWorks";
export const metadata: Metadata = { alternates: { canonical: "/comment-ca-marche" },
 title: "Comment ça marche",
 description: "Entreprises et commerciaux indépendants au Maroc : mission gratuite, vente déclarée avec preuve, commission de 10 % seulement après confirmation (7 % commercial, 3 % Sellink).",
 openGraph: { title: "Comment ça marche", description: "Vendez plus. Recrutez zéro. Commission uniquement après une vente confirmée.", type: "website" },
};
export default function Page(){ return <HowItWorks/>; }
