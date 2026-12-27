import type { Metadata } from "next";
export const metadata: Metadata = {
  alternates: { canonical: "/simulateur" },
  title: "Simulateur revenu commercial & coût entreprise",
  description: "Commercial : simulez vos votre part par vente confirmée. Entreprise : comparez la commission après vente au coût fixe d'un recrutement au Maroc.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
