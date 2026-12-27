import type { Metadata } from "next";
import "../auth.css";
export const metadata: Metadata = { title: "Inscription gratuite", description: "Créez votre compte entreprise ou commercial indépendant sur Sellink. Inscription gratuite, publication gratuite, commission de 10 % seulement après une vente confirmée.", alternates: { canonical: "/inscription" } };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
