import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Missions commerciales au Maroc",
  description: "Parcourez les missions commerciales ouvertes au Maroc : terrain, hybride ou à distance. Postuler est gratuit, la commission de 10 % n'est due qu'après une vente confirmée.",
  alternates: { canonical: "/missions" },
  openGraph: { title: "Missions commerciales au Maroc", description: "Des missions près de chez vous, commission uniquement après une vente confirmée.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
