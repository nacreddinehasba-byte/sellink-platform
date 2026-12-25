import { ImageResponse } from "next/og";

// Carte de partage 1200×630 générée à la volée (aucun asset binaire à maintenir).
export const alt = "Sellink — la marketplace commerciale du Maroc";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PILL = { display: "flex", border: "1px solid rgba(148,163,184,.35)", borderRadius: 14, padding: "10px 16px", fontSize: 21, fontWeight: 700, color: "#E2E8F0" } as const;

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0A1128", padding: "64px 72px" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ display: "flex", width: 54, height: 54, borderRadius: 16, background: "#2563EB" }} />
            <div style={{ display: "flex", fontSize: 36, fontWeight: 800, color: "#FFFFFF", letterSpacing: -0.5 }}>Sellink</div>
          </div>
          <div style={{ display: "flex", marginLeft: "auto", fontSize: 21, fontWeight: 700, color: "#93C5FD", border: "2px solid rgba(147,197,253,.35)", borderRadius: 999, padding: "8px 20px" }}>
            Maroc · 0 MAD avant la vente
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 80, fontWeight: 800, lineHeight: 1.06, letterSpacing: -2, color: "#FFFFFF" }}>
            <div>Vendez plus.</div>
            <div>Recrutez zéro.</div>
          </div>
          <div style={{ display: "flex", marginTop: 22, fontSize: 28, lineHeight: 1.4, color: "#CBD5E1", maxWidth: 940 }}>
            Inscription et publication gratuites. 10 % de commission seulement après une vente confirmée — 7 % au commercial, 3 % à Sellink.
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          {["Missions par ville", "Matching transparent", "Preuves stockées", "Virement sous 15 jours"].map(t => (
            <div key={t} style={PILL}>{t}</div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
