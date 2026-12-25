import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Entreprises qui recrutent des commerciaux",
  description: "Découvrez les entreprises qui publient des missions commerciales sur Sellink au Maroc, par ville et par secteur.",
  alternates: { canonical: "/entreprises" },
  openGraph: { title: "Entreprises sur Sellink", description: "Les entreprises qui développent leurs ventes avec des commerciaux indépendants.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
