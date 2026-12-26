"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDB } from "@/components/ui";
import { Eye, EyeOff, ArrowRight, ShieldCheck, BadgePercent, Building2, UserRound, Sparkles } from "lucide-react";

export default function LoginClient({ demoPassword }: { demoPassword: string }) {
  const { auth } = useDB();
  const r = useRouter();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const x = await auth("/api/auth/login", { email, password: pw });
    setBusy(false);
    if (x) { setErr(x); setMsg(""); return; }
    r.push("/dashboard"); r.refresh();
  };
  const demo = async (role: "company" | "rep") => {
    setBusy(true);
    const x = await auth("/api/auth/demo", { role, password: demoPassword });
    setBusy(false);
    if (x) { setErr(x); return; }
    r.push("/dashboard"); r.refresh();
  };
  const reset = async () => {
    if (!email) { setErr("Écrivez votre email, puis cliquez sur mot de passe oublié."); return; }
    const res = await fetch("/api/auth/reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    const d = await res.json().catch(() => ({}));
    setErr(""); setMsg(d.message ?? "Demande envoyée.");
  };

  return (
    <div className="container-x py-10 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center max-w-5xl mx-auto">
        {/* Formulaire */}
        <div className="card p-7 sm:p-9 order-2 lg:order-1">
          <p className="eyebrow">Connexion</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">Content de vous revoir.</h1>
          <p className="text-sm text-slate-500 mt-1.5">Accédez à vos missions, candidatures et commissions.</p>

          <form className="mt-6 space-y-4" onSubmit={go}>
            <div><label htmlFor="email">Email</label>
              <input id="email" required type="email" autoComplete="email" className="input mt-1.5" value={email} onChange={e => setEmail(e.target.value)} placeholder="vous@entreprise.ma" /></div>
            <div>
              <label htmlFor="pw">Mot de passe</label>
              <div className="relative mt-1.5">
                <input id="pw" required type={show ? "text" : "password"} autoComplete="current-password" className="input pe-11" value={pw} onChange={e => setPw(e.target.value)} placeholder="••••••••" />
                <button type="button" onClick={() => setShow(v => !v)} aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"} className="absolute end-1 top-1/2 -translate-y-1/2 w-10 h-10 grid place-items-center rounded-xl text-slate-400 hover:text-white">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </div>
            </div>
            {err && <p className="text-sm font-semibold text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2" role="alert">{err}</p>}
            {msg && <p className="text-sm font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2">{msg}</p>}
            <button className="btn btn-p w-full" disabled={busy}>{busy ? "Connexion…" : "Se connecter"}<ArrowRight size={16} /></button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
            <button onClick={reset} className="text-sm font-bold text-[#2563EB]">Mot de passe oublié ?</button>
            <Link href="/inscription" className="text-sm font-bold text-slate-600 hover:text-[#2563EB]">Créer un compte gratuit</Link>
          </div>

          {demoPassword ? (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Accès de démonstration</p>
              <p className="text-xs text-slate-500 mt-1.5">Données d&apos;exemple étiquetées « démo », aucun email réel. Mot de passe public : <b>{demoPassword}</b></p>
              <div className="grid grid-cols-2 gap-2 mt-3">
                <button className="btn btn-o !py-2.5 text-sm" disabled={busy} onClick={() => demo("company")}><Building2 size={15} />Démo entreprise</button>
                <button className="btn btn-o !py-2.5 text-sm" disabled={busy} onClick={() => demo("rep")}><UserRound size={15} />Démo commercial</button>
              </div>
            </div>
          ) : (
            <p className="mt-6 border-t border-slate-100 pt-5 text-xs text-slate-500">
              Les comptes de démonstration sont désactivés sur cet environnement. Créez un compte gratuit pour tester le parcours complet.
            </p>
          )}
        </div>

        {/* Panneau valeur */}
        <div className="order-1 lg:order-2 rounded-3xl bg-[#0A1128] text-white p-8 sm:p-10 relative overflow-hidden">
          <div className="absolute -top-20 -end-16 w-64 h-64 rounded-full bg-[#2563EB]/30 blur-3xl" aria-hidden="true" />
          <div className="relative">
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-300"><Sparkles size={14} />La marketplace commerciale marocaine</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-4 leading-tight">Vendez plus. Recrutez sans frais fixes.</h2>
            <ul className="mt-6 space-y-3.5 text-sm text-blue-50/90">
              <li className="flex gap-3"><BadgePercent size={18} className="text-emerald-300 shrink-0 mt-0.5" /><span><b className="text-white">0 MAD</b> à l'inscription et à la publication. Commission de 10 % seulement après une vente confirmée.</span></li>
              <li className="flex gap-3"><ShieldCheck size={18} className="text-emerald-300 shrink-0 mt-0.5" /><span><b className="text-white">Conditions écrites</b> avant de postuler : commission, zone, délais.</span></li>
              <li className="flex gap-3"><ArrowRight size={18} className="text-emerald-300 shrink-0 mt-0.5" /><span><b className="text-white">7 % pour l'agent</b>, 3 % pour Sellink, virement sous 15 jours.</span></li>
            </ul>
            <div className="mt-8 grid grid-cols-3 gap-3 text-center">
              {[["0 MAD", "inscription"], ["10 %", "après vente"], ["15 j", "délai paiement"]].map(([v, l]) => (
                <div key={l} className="rounded-2xl bg-white/5 border border-white/10 p-3"><p className="font-extrabold text-lg">{v}</p><p className="text-[11px] font-semibold text-blue-200">{l}</p></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
