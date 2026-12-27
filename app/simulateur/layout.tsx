import type { Metadata } from "next";
export const metadata: Metadata = {
  alternates: { canonical: "/simulateur" },
  title: "Simulateur revenu commercial & coût entreprise",
  description: "Commercial : simulez vos 7 % par vente confirmée. Entreprise : comparez 10 % après vente au coût fixe d'un recrutement au Maroc.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
