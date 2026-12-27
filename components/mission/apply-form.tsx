"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Send, ShieldCheck } from "lucide-react";
import { useDB, Toast } from "@/components/ui";

// Îlot client : formulaire de candidature (rendu serveur pour le reste de la page).
export type ApplyState = "anon" | "owner" | "company" | "closed" | "applied" | "loading" | "ready";

const notice = {
  marginTop: "1.25rem", borderRadius: 16, padding: "1.15rem",
  border: "1px solid var(--mk-line)", background: "rgba(255,255,255,.03)",
} as const;

export function ApplyForm({ missionId, open, checklist = [] }: { missionId: string; open: boolean; checklist?: string[] }) {
  const { db, act } = useDB();
  const [exp, setExp] = useState("");
  const [skills, setSkills] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);
  const [checked, setChecked] = useState<boolean[]>([]);
  const allChecked = checklist.every((_, i) => checked[i]);

  const me = db?.users.find(u => u.id === db.session);
  const state: ApplyState = !db ? "loading"
    : !me ? "anon"
    : me.id === db.missions.find(m => m.id === missionId)?.companyId ? "owner"
    : me.role !== "rep" ? "company"
    : !open ? "closed"
    : db.applications.some(a => a.missionId === missionId && a.repId === me.id && a.status !== "retirée") ? "applied"
    : "ready";

  if (state === "loading") return (
    <div style={{ marginTop: "1.25rem" }} aria-busy="true" aria-label="Chargement du formulaire">
      <div className="mk-shimmer" style={{ height: 46, borderRadius: 14 }} />
      <div className="mk-shimmer" style={{ height: 110, borderRadius: 14, marginTop: 12 }} />
    </div>
  );

  if (state === "anon") return (
    <div style={{ ...notice, display: "flex", flexWrap: "wrap", alignItems: "center", gap: ".8rem" }}>
      <p style={{ fontSize: ".92rem", fontWeight: 600, flex: 1, minWidth: "13rem", lineHeight: 1.55 }}>
        Créez un compte commercial gratuit pour envoyer votre candidature.
        <span style={{ display: "block", color: "var(--mk-faint)", fontWeight: 600, fontSize: ".82rem", marginTop: ".2rem" }}>Inscription gratuite · 7 % pour vous après chaque vente confirmée.</span>
      </p>
      <Link href="/connexion" className="mk-btn mk-btn-ghost mk-btn-sm">Se connecter</Link>
      <Link href="/inscription?role=rep" className="mk-btn mk-btn-primary mk-btn-sm">Créer mon compte</Link>
    </div>
  );

  if (state === "owner") return (
    <div style={{ ...notice, borderColor: "rgba(251,191,36,.4)", background: "var(--mk-amber-soft)" }}>
      <p style={{ fontWeight: 800 }}>Vous êtes le propriétaire de cette mission.</p>
      <div style={{ display: "flex", gap: ".6rem", marginTop: ".8rem", flexWrap: "wrap" }}>
        <Link href="/dashboard#candidatures" className="mk-btn mk-btn-primary mk-btn-sm">Voir les candidatures reçues</Link>
        <Link href="/dashboard#mes-missions" className="mk-btn mk-btn-ghost mk-btn-sm">Gérer mes missions</Link>
      </div>
    </div>
  );

  if (state === "company") return <p style={{ marginTop: "1.25rem", fontSize: ".92rem", fontWeight: 600, color: "var(--mk-muted)", lineHeight: 1.6 }}>Seuls les comptes commerciaux peuvent postuler. Vous pouvez inviter des agents depuis votre espace entreprise.</p>;

  if (state === "closed") return (
    <div style={notice} role="status">
      <p style={{ fontWeight: 800 }}>Cette mission n&apos;accepte plus de candidatures.</p>
      <Link href="/missions" className="mk-btn mk-btn-ghost mk-btn-sm" style={{ marginTop: ".8rem" }}>Voir d&apos;autres missions <ArrowRight size={14} /></Link>
    </div>
  );

  if (state === "applied" || ok) return (
    <div style={{ ...notice, borderColor: "rgba(52,211,153,.4)", background: "var(--mk-green-soft)", display: "flex", alignItems: "flex-start", gap: ".8rem" }} role="status">
      <CheckCircle2 size={20} style={{ color: "var(--mk-green)", flexShrink: 0, marginTop: 2 }} />
      <div>
        <p style={{ fontWeight: 800 }}>Candidature envoyée.</p>
        <p style={{ fontSize: ".9rem", color: "var(--mk-muted)", lineHeight: 1.6, marginTop: ".25rem" }}>L&apos;entreprise la voit dans son tableau de bord et peut vous répondre par message. Suivez son statut dans « Mes candidatures ».</p>
        <Link href="/dashboard#candidatures" className="mk-btn mk-btn-ghost mk-btn-sm" style={{ marginTop: ".8rem" }}>Suivre ma candidature <ArrowRight size={14} /></Link>
      </div>
    </div>
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const x = await act("apply", { missionId, message: msg, experience: exp, skills });
    setBusy(false);
    if (x) { setErr(x); return; }
    setErr(""); setOk("Candidature envoyée. L'entreprise la voit dans son tableau de bord.");
  };

  return (
    <>
      <form style={{ marginTop: "1.25rem", display: "grid", gap: "1rem" }} onSubmit={submit}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,15rem),1fr))", gap: "1rem" }}>
          <div>
            <label htmlFor="exp">Expérience pertinente</label>
            <input id="exp" className="mk-field" style={{ marginTop: ".4rem" }} value={exp} onChange={e => setExp(e.target.value)} placeholder="Ex. 3 ans de vente terrain à Casablanca" />
          </div>
          <div>
            <label htmlFor="sk">Compétences utiles</label>
            <input id="sk" className="mk-field" style={{ marginTop: ".4rem" }} value={skills} onChange={e => setSkills(e.target.value)} placeholder="Prospection, négociation…" />
          </div>
        </div>
        <div>
          <label htmlFor="msg">Votre message à l&apos;entreprise</label>
          <textarea id="msg" required rows={5} className="mk-field" style={{ marginTop: ".4rem", resize: "vertical" }} value={msg} onChange={e => setMsg(e.target.value)} placeholder="Votre expérience, votre zone, vos références, quand vous pouvez commencer…" />
          <p className="hint">Les candidatures avec un message concret reçoivent bien plus de réponses.</p>
        </div>
        {checklist.length > 0 && (
          <fieldset style={{ border: "1px solid var(--mk-line)", borderRadius: 16, padding: "1rem 1.15rem" }}>
            <legend style={{ fontWeight: 800, padding: "0 .4rem" }}>Avant de postuler — onboarding de la mission</legend>
            <div style={{ display: "grid", gap: ".4rem" }}>
              {checklist.map((item, i) => (
                <label key={item} style={{ display: "flex", gap: ".6rem", alignItems: "center", minHeight: 44, cursor: "pointer", fontSize: ".92rem" }}>
                  <input type="checkbox" checked={!!checked[i]} onChange={e => setChecked(c => { const n = [...c]; n[i] = e.target.checked; return n; })} style={{ width: 20, height: 20 }} />
                  {item}
                </label>
              ))}
            </div>
            {!allChecked && <p className="hint">Cochez chaque étape pour activer l&apos;envoi de la candidature.</p>}
          </fieldset>
        )}
        {err && <p role="alert" style={{ fontSize: ".9rem", fontWeight: 700, color: "var(--mk-red)" }}>{err}</p>}
        <div style={{ display: "flex", flexWrap: "wrap", gap: ".8rem", alignItems: "center" }}>
          <button className="mk-btn mk-btn-primary" disabled={busy || !allChecked}>{busy ? "Envoi…" : <>Envoyer ma candidature <Send size={15} /></>}</button>
          <span style={{ fontSize: ".78rem", fontWeight: 700, color: "var(--mk-faint)", display: "inline-flex", alignItems: "center", gap: ".35rem" }}>
            <ShieldCheck size={13} />Vos coordonnées restent privées
          </span>
        </div>
      </form>
      <Toast msg={ok || err} kind={err ? "err" : "ok"} />
    </>
  );
}
