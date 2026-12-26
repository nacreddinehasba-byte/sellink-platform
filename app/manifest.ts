import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sellink — Marketplace commerciale du Maroc",
    short_name: "Sellink",
    description:
      "Connectez votre entreprise aux commerciaux indépendants au Maroc. Inscription gratuite, commission de 10 % seulement après une vente confirmée.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#070D1F",
    theme_color: "#070D1F",
    lang: "fr-MA",
    dir: "ltr",
    categories: ["business", "productivity", "shopping"],
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Missions", short_name: "Missions", url: "/missions" },
      { name: "Agents commerciaux", short_name: "Agents", url: "/agents" },
      { name: "Paiement & commissions", short_name: "Paiement", url: "/paiement" },
    ],
  };
}
