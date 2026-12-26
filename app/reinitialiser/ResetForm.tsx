"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Check, KeyRound, ShieldCheck } from "lucide-react";

export default function ResetForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) { setError("8 caractères minimum."); return; }
    if (password !== confirm) { setError("Les deux mots de passe ne correspondent pas."); return; }
    setState("busy");
    const r = await fetch("/api/auth/reset", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setError(d.error ?? "Lien invalide ou expiré."); setState("idle"); return; }
    setState("done");
  };

  return (
    <div className="container-x py-10 sm:py-16 max-w-xl">
      <Link href="/connexion" className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-[#FB923C]"><ArrowLeft size={15} /> Retour à la connexion</Link>
      <div className="card p-6 sm:p-8 mt-5">
        <span className="w-11 h-11 rounded-2xl bg-blue-50 text-[#FB923C] grid place-items-center"><KeyRound size={20} /></span>
        <h1 className="text-2xl sm:text-3xl font-extrabold mt-4">Nouveau mot de passe</h1>
        <p className="text-slate-600 mt-2 text-sm leading-relaxed">Choisissez un mot de passe de 8 caractères minimum. Le lien reçu par e-mail est valable une heure.</p>

        {!token ? (
          <p className="mt-5 rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm font-semibold text-amber-900" role="alert">
            Lien incomplet : ouvrez directement le lien reçu par e-mail, ou demandez-en un nouveau depuis la page de connexion.
          </p>
        ) : state === "done" ? (
          <div className="mt-5 rounded-2xl bg-emerald-50 border border-emerald-200 p-4" role="status">
            <p className="font-bold text-emerald-900 inline-flex items-center gap-2"><Check size={17} /> Mot de passe modifié</p>
            <p className="text-sm text-emerald-800 mt-1">Vous pouvez vous connecter avec votre nouveau mot de passe.</p>
            <Link href="/connexion" className="btn btn-p mt-4 !py-2.5 text-sm">Se connecter</Link>
          </div>
        ) : (
          <form className="mt-5 space-y-4" onSubmit={submit}>
            <div>
              <label htmlFor="pw">Nouveau mot de passe</label>
              <input id="pw" type="password" required minLength={8} autoComplete="new-password" className="input mt-1.5" value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            <div>
              <label htmlFor="pw2">Confirmer le mot de passe</label>
              <input id="pw2" type="password" required minLength={8} autoComplete="new-password" className="input mt-1.5" value={confirm} onChange={e => setConfirm(e.target.value)} />
            </div>
            {error && <p className="text-sm font-semibold text-red-600" role="alert">{error}</p>}
            <button className="btn btn-p w-full" disabled={state === "busy"}>{state === "busy" ? "Enregistrement…" : "Enregistrer le mot de passe"}</button>
            <p className="text-xs text-slate-500 inline-flex items-start gap-1.5"><ShieldCheck size={13} className="mt-0.5 shrink-0" />Ce lien est à usage unique : il est invalidé dès l'enregistrement.</p>
          </form>
        )}
      </div>
    </div>
  );
}

