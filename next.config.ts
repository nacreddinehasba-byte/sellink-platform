import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    // Pages doublons fusionnées (cleanup) : une seule destination par sujet.
    return [
      { source: "/aide", destination: "/faq", permanent: true },
      { source: "/commerciaux", destination: "/agents", permanent: true },
      { source: "/commerciaux/:id", destination: "/agents/:id", permanent: true },
    ];
  },
  async headers() {
    return [{
      // Aucune réponse d'API (session, ventes, documents, santé) ne doit être mémorisée
      // par un proxy ou un CDN, même mal configuré.
      source: "/api/:path*",
      headers: [{ key: "Cache-Control", value: "private, no-store, max-age=0" }],
    }, {
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
        // Content-Security-Policy : middleware.ts (nonce par requête).
      ],
    }];
  },
};
export default nextConfig;
