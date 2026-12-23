import type { Metadata } from "next";
import "./globals.css";
import { Nav, Footer, SellinkAssistant } from "@/components/ui";

export const metadata: Metadata = {
  title: "Sellink — Vendez plus. Recrutez zéro.",
  description: "Publiez vos missions gratuitement et développez vos ventes avec Sellink. Marketplace commerciale du Maroc.",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "Sellink — Vendez plus. Recrutez zéro.",
    description: "Développez vos ventes avec le réseau commercial Sellink.",
    type: "website",
    locale: "fr_MA",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fr">
    <body>
      <Nav />
      <main className="min-h-[70vh]">{children}</main>
      <Footer />
      <SellinkAssistant />
    </body>
  </html>;
}
