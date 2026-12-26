import type { Metadata } from "next";
import { jsonLdSafe } from "@/lib/security";
import { FAQ } from "@/lib/faq";

// Métadonnées + données structurées FAQPage pour /faq (la page elle-même est un
// composant client : le layout serveur porte le SEO et le balisage schema.org).
export const metadata: Metadata = {
  title: "FAQ — 36 réponses sur la commission, les missions et les paiements",
  description: "Toutes les réponses Sellink : gratuité de l'inscription, commission de 10 % (7 % commercial / 3 % Sellink), confirmation d'une vente sous 7 jours, paiement sous 15 jours, litiges, données personnelles.",
  alternates: { canonical: "/faq" },
};

export default function FaqLayout({ children }: { children: React.ReactNode }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "fr",
    mainEntity: FAQ.slice(0, 24).map(f => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSafe(ld) }} />
      {children}
    </>
  );
}
