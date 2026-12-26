"use client";
// Erreur du layout racine : doit fournir ses propres <html> et <body>.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#070D1F", color: "#F4F7FC", fontFamily: "system-ui, sans-serif", padding: 24 }}>
        <main style={{ maxWidth: 480, textAlign: "center" }}>
          <svg width="56" height="56" viewBox="0 0 64 64" fill="none" strokeWidth="8" strokeLinecap="round" style={{ margin: "0 auto 20px", display: "block" }} aria-hidden="true"><path d="M45 15.5c-2.8-4.6-8-7-13.5-5.8C23.6 11.5 19.6 19.4 24 25l4.6 4.1" stroke="#FFFFFF" /><path d="M19 48.5c2.8 4.6 8 7 13.5 5.8 7.9-1.8 11.9-9.7 7.5-15.3l-4.6-4.1" stroke="#F97316" /></svg>
          <h1 style={{ fontSize: 26, margin: "0 0 10px" }}>Sellink est momentanément indisponible</h1>
          <p style={{ color: "#A9B7CC", lineHeight: 1.6, margin: "0 0 24px" }}>
            Une erreur critique a interrompu le chargement de la page. Réessayez dans un instant ; si le problème persiste, écrivez à l&apos;équipe depuis la page contact.
          </p>
          <button onClick={reset} style={{ background: "#F97316", color: "#160B02", border: 0, borderRadius: 999, padding: "12px 22px", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>
            Recharger la page
          </button>
        </main>
      </body>
    </html>
  );
}
