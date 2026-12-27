import type { Metadata } from "next";
import "../auth.css";
export const metadata: Metadata = { title: "Connexion", description: "Connectez-vous à votre espace Sellink : missions, candidatures, ventes et commissions.", alternates: { canonical: "/connexion" } };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
