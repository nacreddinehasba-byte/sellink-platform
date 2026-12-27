"use client";
import { useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";

/** Pitch WhatsApp généré depuis la mission — copiable, jamais envoyé automatiquement. */
export function WhatsAppPitch({ title, companyName, city, sector }: {
  title: string; companyName: string; city: string; sector: string;
}) {
  const [copied, setCopied] = useState(false);
  const pitch = `Salam, je suis commercial indépendant sur Sellink. Je vous propose de vendre pour ${companyName} à ${city} (secteur ${sector}) — mission « ${title} ». Vous ne payez qu'une commission après vente confirmée (une part pour moi, une part pour Sellink), aucun salaire fixe, aucun risque si rien ne se vend. On en parle 5 minutes ?`;
  return (
    <div style={{ marginTop: "1.1rem", borderRadius: 16, padding: "1.15rem", border: "1px solid var(--mk-line)", background: "rgba(255,255,255,.03)" }}>
      <p style={{ fontWeight: 800, display: "flex", alignItems: "center", gap: ".5rem" }}>
        <MessageCircle size={17} /> Pitch WhatsApp prêt à copier
      </p>
      <p style={{ fontSize: ".9rem", color: "var(--mk-muted)", lineHeight: 1.65, marginTop: ".6rem" }}>{pitch}</p>
      <button
        type="button"
        className="mk-btn mk-btn-ghost mk-btn-sm"
        style={{ marginTop: ".9rem", minHeight: 44 }}
        onClick={async () => {
          try { await navigator.clipboard.writeText(pitch); setCopied(true); } catch { setCopied(false); }
        }}
      >
        {copied ? <><Check size={15} /> Copié</> : <><Copy size={15} /> Copier le pitch</>}
      </button>
      <p style={{ fontSize: ".78rem", color: "var(--mk-faint)", fontWeight: 600, marginTop: ".6rem" }}>
        Sellink n&apos;envoie rien automatiquement : vous collez et envoyez vous-même.
      </p>
    </div>
  );
}
