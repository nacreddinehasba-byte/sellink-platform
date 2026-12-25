import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Agents commerciaux indépendants",
  description: "Trouvez un agent commercial indépendant au Maroc par ville, secteur, compétence et langue. Profils vérifiables, email et téléphone jamais publics.",
  alternates: { canonical: "/agents" },
  openGraph: { title: "Trouvez le bon agent commercial", description: "Des commerciaux indépendants filtrés par ville, secteur et langues.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
