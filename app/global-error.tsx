"use client";
// Erreur du layout racine : doit fournir ses propres <html> et <body>.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#F8FAFC", color: "#0F172A", fontFamily: "system-ui, sans-serif", padding: 24 }}>
        <main style={{ maxWidth: 480, textAlign: "center" }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: "#0A1128", color: "#fff", display: "grid", placeItems: "center", margin: "0 auto 20px", fontWeight: 800, fontSize: 20 }}>S</div>
          <h1 style={{ fontSize: 26, margin: "0 0 10px" }}>Sellink est momentanément indisponible</h1>
          <p style={{ color: "#475569", lineHeight: 1.6, margin: "0 0 24px" }}>
            Une erreur critique a interrompu le chargement de la page. Réessayez dans un instant ; si le problème persiste, écrivez à l&apos;équipe depuis la page contact.
          </p>
          <button onClick={reset} style={{ background: "#2563EB", color: "#fff", border: 0, borderRadius: 12, padding: "12px 22px", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>
            Recharger la page
          </button>
        </main>
      </body>
    </html>
  );
}
