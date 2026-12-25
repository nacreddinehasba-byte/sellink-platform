import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Nav, Footer } from "@/components/ui";
import { Chatbot } from "@/components/chatbot-lazy";
import { SitePolish } from "@/components/cinematic";
import { PageTracker } from "@/components/page-tracker";

export const metadata: Metadata = {
  metadataBase: new URL("https://sellink-platform.vercel.app"),
  title: { default: "Sellink — Développez vos ventes. Sans recrutement fixe.", template: "%s · Sellink" },
  description: "Sellink connecte les entreprises marocaines aux commerciaux indépendants. Publiez vos missions gratuitement, trouvez le bon agent par ville et secteur, payez 10% seulement après une vente confirmée (7% commercial, 3% Sellink).",
  keywords: ["marketplace commerciale Maroc", "agents commerciaux indépendants", "missions commerciales", "commission après vente", "Casablanca", "Rabat"],
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Sellink", statusBarStyle: "black-translucent" },
  applicationName: "Sellink",
  formatDetection: { telephone: false },
  openGraph: {
    title: "Sellink — Développez vos ventes. Sans recrutement fixe.",
    description: "La marketplace commerciale du Maroc : inscription gratuite, publication gratuite, commission de 10% seulement après une vente confirmée.",
    type: "website", locale: "fr_MA", siteName: "Sellink",
  },
  twitter: { card: "summary_large_image", title: "Sellink — Développez vos ventes. Sans recrutement fixe.", description: "Connectez votre entreprise aux commerciaux indépendants. Payez seulement après une vente confirmée." },
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#070D1F" }, { media: "(prefers-color-scheme: dark)", color: "#070D1F" }],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Sellink",
  url: "https://sellink-platform.vercel.app",
  slogan: "Développez vos ventes. Sans recrutement fixe.",
  description: "Marketplace commerciale marocaine reliant entreprises et commerciaux indépendants.",
  areaServed: "MA",
  knowsAbout: ["missions commerciales", "agents commerciaux indépendants", "commission à la performance"],
};

const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Sellink",
  url: "https://sellink-platform.vercel.app",
  inLanguage: ["fr", "en", "ar"],
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: "https://sellink-platform.vercel.app/missions?q={search_term_string}" },
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Chargement non bloquant : la page s'affiche avec la pile système puis la police arrive. */}
        <link
          rel="preload"
          as="style"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          media="print"
          data-fonts="async"
          suppressHydrationWarning
        />
        {/* Bascule media=print → all dès réception : aucun blocage du premier rendu. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.querySelectorAll('link[data-fonts=\"async\"]').forEach(function(l){l.media='all';});",
          }}
        />
        <noscript>
          <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          />
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }} />
      </head>
      <body>
        <a href="#contenu" className="skip-link">Aller au contenu principal</a>
        <Nav />
        <main id="contenu" className="min-h-[70vh]">{children}</main>
        <Footer />
        <Chatbot />
        <SitePolish />
        <PageTracker />
      </body>
    </html>
  );
}
