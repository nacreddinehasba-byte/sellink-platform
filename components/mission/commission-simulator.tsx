"use client";
import { useState } from "react";
import { fmtMAD } from "@/lib/store";
import { commission } from "@/lib/commission";

// Îlot client : simulateur de commission (le reste de la fiche est rendu serveur).
// Répartition fixe : commission totale après vente confirmée = part de l'agent + part Sellink.
export function CommissionSimulator({ defaultAmount = 10000 }: { defaultAmount?: number }) {
  const [amount, setAmount] = useState(defaultAmount);
  const c = commission(amount);
  return (
    <div style={{ marginTop: "1.4rem", borderRadius: 18, border: "1px solid var(--mk-line)", background: "var(--mk-panel-3)", padding: "1.25rem" }}>
      <label htmlFor="sim" style={{ fontSize: ".72rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: ".11em", color: "var(--mk-faint)" }}>
        Simulateur — montant de la vente
      </label>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem", marginTop: ".8rem" }}>
        <input
          id="sim" type="range" min={1000} max={100000} step={500} value={amount}
          onChange={e => setAmount(Number(e.target.value))}
          style={{ flex: 1, minWidth: "10rem" }}
          aria-valuetext={fmtMAD(amount)}
        />
        <output htmlFor="sim" style={{ fontSize: "1.15rem", fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{fmtMAD(amount)}</output>
      </div>
      <div className="mk-split" aria-hidden="true">
        <div className="mk-split-agent" />
        <div className="mk-split-sellink" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: ".75rem", marginTop: "1rem", textAlign: "center" }}>
        <div>
          <p style={{ fontSize: ".7rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: ".08em", color: "var(--mk-faint)" }}>Agent votre part</p>
          <p style={{ fontWeight: 800, color: "var(--mk-accent-2)", marginTop: ".2rem", fontVariantNumeric: "tabular-nums" }}>{fmtMAD(c.rep)}</p>
        </div>
        <div>
          <p style={{ fontSize: ".7rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: ".08em", color: "var(--mk-faint)" }}>Sellink la part Sellink</p>
          <p style={{ fontWeight: 800, color: "#bef264", marginTop: ".2rem", fontVariantNumeric: "tabular-nums" }}>{fmtMAD(c.platform)}</p>
        </div>
        <div>
          <p style={{ fontSize: ".7rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: ".08em", color: "var(--mk-faint)" }}>Total</p>
          <p style={{ fontWeight: 800, marginTop: ".2rem", fontVariantNumeric: "tabular-nums" }}>{fmtMAD(c.total)}</p>
        </div>
      </div>
    </div>
  );
}
