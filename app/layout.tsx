import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { jsonLdSafe } from "@/lib/security";
import "./globals.css";
import "./liquid.css";
import "./perfection.css";
import { Nav, Footer } from "@/components/ui";
import { Chatbot } from "@/components/chatbot-lazy";
import { SitePolish } from "@/components/cinematic";
import { PageTracker } from "@/components/page-tracker";
import { I18nDom } from "@/components/i18n-dom";
import { CommandPaletteLazy } from "@/components/command-palette-lazy";

export const metadata: Metadata = {
  metadataBase: new URL("https://sellink-platform.vercel.app"),
  title: { default: "Sellink — Développez vos ventes. Sans recrutement fixe.", template: "%s · Sellink" },
  description: "Sellink connecte les entreprises marocaines aux commerciaux indépendants. Publiez vos missions gratuitement, trouvez le bon agent par ville et secteur, payez commission seulement après une vente confirmée (commission partagée).",
  keywords: ["marketplace commerciale Maroc", "agents commerciaux indépendants", "missions commerciales", "commission après vente", "Casablanca", "Rabat"],
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Sellink", statusBarStyle: "black-translucent" },
  applicationName: "Sellink",
  formatDetection: { telephone: false },
  openGraph: {
    title: "Sellink — Développez vos ventes. Sans recrutement fixe.",
    description: "La marketplace commerciale du Maroc : inscription gratuite, publication gratuite, commission seulement après une vente confirmée.",
    type: "website", locale: "fr_MA", alternateLocale: ["en_US", "ar_MA"], siteName: "Sellink",
  },
  twitter: { card: "summary_large_image", title: "Sellink — Développez vos ventes. Sans recrutement fixe.", description: "Connectez votre entreprise aux commerciaux indépendants. Payez seulement après une vente confirmée." },
  robots: { index: true, follow: true },
  alternates: { canonical: "/", languages: { "fr-MA": "/", "en": "/", "ar-MA": "/", "x-default": "/" } },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#05070D" }, { media: "(prefers-color-scheme: dark)", color: "#05070D" }],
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

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Police chargée normalement (preconnect ci-dessus) : l'ancien
            basculement media=print provoquait un swap tardif et du CLS. */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Arabic:wght@400;600;700;800&display=swap"
        />
        <script type="application/ld+json" nonce={nonce} dangerouslySetInnerHTML={{ __html: jsonLdSafe(jsonLd) }} />
        <script type="application/ld+json" nonce={nonce} dangerouslySetInnerHTML={{ __html: jsonLdSafe(websiteLd) }} />
      </head>
      <body>
        <a href="#contenu" className="skip-link">Aller au contenu principal</a>
        <I18nDom />
        <Nav />
        <main id="contenu" className="min-h-[70vh]">{children}</main>
        <Footer />
        <Chatbot />
        <CommandPaletteLazy />
        <SitePolish />
        <PageTracker />
      </body>
    </html>
  );
}
