"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Send, ShieldCheck } from "lucide-react";
import { useDB, Toast } from "@/components/ui";

// Îlot client : formulaire de candidature (rendu serveur pour le reste de la page).
export type ApplyState = "anon" | "owner" | "company" | "closed" | "applied" | "loading" | "ready";

export function ApplyForm({ missionId, open }: { missionId: string; open: boolean }) {
  const { db, act } = useDB();
  const [exp, setExp] = useState("");
  const [skills, setSkills] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);

  const me = db?.users.find(u => u.id === db.session);
  const state: ApplyState = !db ? "loading"
    : !me ? "anon"
    : me.id === db.missions.find(m => m.id === missionId)?.companyId ? "owner"
    : me.role !== "rep" ? "company"
    : !open ? "closed"
    : db.applications.some(a => a.missionId === missionId && a.repId === me.id && a.status !== "retirée") ? "applied"
    : "ready";

  if (state === "loading") return <p className="mt-5 text-sm text-slate-500">Chargement du formulaire…</p>;

  if (state === "anon") return (
    <div className="mt-5 rounded-2xl bg-blue-50 border border-blue-100 p-5 flex flex-wrap items-center gap-3">
      <p className="text-sm font-semibold text-slate-700 flex-1">Créez un compte commercial gratuit pour envoyer votre candidature.</p>
      <Link href="/connexion" className="btn btn-o !py-2 text-sm">Se connecter</Link>
      <Link href="/inscription?role=rep" className="btn btn-p !py-2 text-sm">Créer mon compte</Link>
    </div>
  );

  if (state === "owner") return (
    <div className="mt-5 rounded-2xl bg-amber-50 border border-amber-200 p-5">
      <p className="font-bold text-amber-800">Vous êtes le propriétaire de cette mission.</p>
      <div className="flex gap-2 mt-3 flex-wrap">
        <Link href="/dashboard#candidatures" className="btn btn-p !py-2 text-sm">Voir les candidatures reçues</Link>
        <Link href="/dashboard#mes-missions" className="btn btn-o !py-2 text-sm">Gérer mes missions</Link>
      </div>
    </div>
  );

  if (state === "company") return <p className="mt-5 text-sm font-semibold text-slate-600">Seuls les comptes commerciaux peuvent postuler. Vous pouvez inviter des agents depuis votre espace entreprise.</p>;

  if (state === "closed") return <p className="mt-5 font-semibold text-slate-600">Cette mission n&apos;accepte plus de candidatures.</p>;

  if (state === "applied" || ok) return (
    <div className="mt-5 rounded-2xl bg-emerald-50 border border-emerald-200 p-5 flex items-start gap-3">
      <CheckCircle2 size={20} className="text-emerald-600 shrink-0 mt-0.5" />
      <div>
        <p className="font-bold text-emerald-800">Candidature envoyée.</p>
        <p className="text-sm text-emerald-800/80">L&apos;entreprise la voit dans son tableau de bord et peut vous répondre par message. Suivez son statut dans « Mes candidatures ».</p>
        <Link href="/dashboard#candidatures" className="btn btn-o !py-2 text-sm mt-3">Suivre ma candidature <ArrowRight size={14} /></Link>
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
      <form className="mt-5 grid gap-4" onSubmit={submit}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label htmlFor="exp">Expérience pertinente</label><input id="exp" className="input mt-1.5" value={exp} onChange={e => setExp(e.target.value)} placeholder="Ex. 3 ans de vente terrain à Casablanca" /></div>
          <div><label htmlFor="sk">Compétences utiles</label><input id="sk" className="input mt-1.5" value={skills} onChange={e => setSkills(e.target.value)} placeholder="Prospection, négociation…" /></div>
        </div>
        <div>
          <label htmlFor="msg">Votre message à l&apos;entreprise</label>
          <textarea id="msg" required rows={5} className="input mt-1.5" value={msg} onChange={e => setMsg(e.target.value)} placeholder="Votre expérience, votre zone, vos références, quand vous pouvez commencer…" />
          <p className="hint">Les candidatures avec un message concret reçoivent bien plus de réponses.</p>
        </div>
        <div className="flex flex-wrap gap-3 items-center">
          <button className="btn btn-p" disabled={busy}>{busy ? "Envoi…" : <>Envoyer ma candidature <Send size={15} /></>}</button>
          <span className="text-xs font-bold text-slate-500 inline-flex items-center gap-1"><ShieldCheck size={13} />Vos coordonnées restent privées</span>
        </div>
      </form>
      <Toast msg={ok || err} kind={err ? "err" : "ok"} />
    </>
  );
}
