"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDB, useLocale } from "@/components/ui";
import { t } from "@/lib/i18n";
import { Eye, EyeOff, ArrowRight, ShieldCheck, BadgePercent, Building2, UserRound, Sparkles, KeyRound } from "lucide-react";
import { loginPasskey, passkeySupported } from "@/components/passkey";
import { OAuthButtons } from "@/components/oauth-buttons";
import { LampLogin } from "@/components/lamp-login";
import { OtpInput } from "@/components/otp-input";
import { useEffect } from "react";

export default function LoginClient({ demoPassword, oauth }: { demoPassword: string; oauth: { google: boolean; github: boolean } }) {
  const { auth, authRaw } = useDB();
  const { loc } = useLocale();
  const tr = (k: Parameters<typeof t>[1]) => t(loc, k);
  const r = useRouter();
  // Retour après connexion : ?next=/dashboard#prospects (chemin interne uniquement).
  const nextPath = () => {
    const n = new URLSearchParams(location.search).get("next") ?? "";
    return n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard";
  };
  const [email, setEmail] = useState("");
  const [oauthMsg, setOauthMsg] = useState("");
  useEffect(() => {
    if (new URLSearchParams(location.search).get("totp") === "1") { setStep("totp"); return; }
    const code = new URLSearchParams(location.search).get("oauth") ?? "";
    if (!code) return;
    const label = code.replace("non-configure-", "");
    const messages: Record<string, string> = {
      "compte-existant": "Un compte existe déjà avec cet e-mail : connectez-vous avec votre mot de passe ou votre passkey.",
      "email-non-verifie": "L'e-mail de ce compte fournisseur n'est pas vérifié : vérifiez-le chez le fournisseur, puis réessayez.",
      "retour-invalide": "Retour de connexion invalide ou expiré : réessayez.",
      "echange-refuse": "Le fournisseur a refusé l'échange : réessayez dans un instant.",
      "trop-de-tentatives": "Trop de tentatives : attendez une minute.",
    };
    setOauthMsg(messages[code] ?? (code.startsWith("non-configure-")
      ? `Connexion ${label} bientôt disponible : identifiants fournisseur non encore configurés sur Sellink.`
      : "Connexion externe interrompue : réessayez ou utilisez l'e-mail."));
  }, []);
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<"password" | "totp">("password");
  const [otp, setOtp] = useState("");
  const [otpState, setOtpState] = useState<"idle" | "error" | "ok">("idle");
  const [useRecovery, setUseRecovery] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState("");

  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await authRaw("/api/auth/login", { email, password: pw });
    setBusy(false);
    if (!res.ok) {
      if (res.data.totpRequired) { setStep("totp"); setOtp(""); setOtpState("idle"); setErr(""); setMsg(""); return; }
      setErr(res.data.error ?? "Connexion impossible."); setMsg(""); return;
    }
    r.push(nextPath()); r.refresh();
  };
  const verifyTotp = async (code: string) => {
    if (busy || !code) return;
    setBusy(true);
    const res = await authRaw("/api/auth/totp", { code });
    setBusy(false);
    if (!res.ok) {
      setOtpState("error");
      setErr(res.data.error ?? "Code incorrect.");
      if (!res.data.totpRequired) { setStep("password"); setOtp(""); setRecoveryCode(""); }
      return;
    }
    setOtpState("ok"); setErr("");
    setTimeout(() => { r.push(nextPath()); r.refresh(); }, 450);
  };
  // Auto-submit dès les 6 chiffres saisis (pattern OTP moderne), une seule fois.
  useEffect(() => {
    if (step === "totp" && !useRecovery && otp.length === 6 && otpState === "idle") void verifyTotp(otp);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otp, step, useRecovery]);
  const demo = async (role: "company" | "rep") => {
    setBusy(true);
    const x = await auth("/api/auth/demo", { role, password: demoPassword });
    setBusy(false);
    if (x) { setErr(x); return; }
    r.push(nextPath()); r.refresh();
  };
  const passkey = async () => {
    setBusy(true);
    try { await loginPasskey(email || undefined); r.push(nextPath()); r.refresh(); }
    catch (e) { setErr(e instanceof Error ? e.message : "Passkey refusée."); }
    setBusy(false);
  };
  const reset = async () => {
    if (!email) { setErr("Écrivez votre email, puis cliquez sur mot de passe oublié."); return; }
    const res = await fetch("/api/auth/reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    const d = await res.json().catch(() => ({}));
    setErr(""); setMsg(d.message ?? "Demande envoyée.");
  };

  return (
    <div className="auth-shell">
      <div className="auth-grid auth-grid-login">
        {/* Formulaire */}
        <div className="auth-panel auth-card">
          <p className="eyebrow">{tr("auth.login")}</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">{tr("auth.welcomeBack")}</h1>
          <p className="text-sm text-slate-500 mt-1.5">{tr("auth.loginSub")}</p>
          <div className="auth-trust" aria-hidden="true"><span>0 MAD inscription</span><span>Commission après vente confirmée</span><span>Virement sous 15 jours</span></div>

          {step === "totp" ? (
            <div className="totp-step mt-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="totp-step-icon"><ShieldCheck size={20} /></span>
                <div>
                  <h2 className="font-extrabold">{tr("auth.totpTitle")}</h2>
                  <p className="text-sm text-slate-500">{tr("auth.totpSub")}</p>
                </div>
              </div>
              {!useRecovery ? (
                <OtpInput value={otp} autoFocus label={tr("auth.totpCode")} state={otpState}
                  onChange={(v) => { setOtp(v); setOtpState("idle"); setErr(""); }} />
              ) : (
                <div>
                  <label htmlFor="recovery">{tr("auth.totpRecoveryLabel")}</label>
                  <input id="recovery" className="input mt-1.5 tracking-widest font-bold" autoComplete="one-time-code"
                    placeholder="XXXXX-XXXXX" value={recoveryCode}
                    onChange={(e) => { setRecoveryCode(e.target.value.toUpperCase()); setErr(""); }} />
                </div>
              )}
              {err && <p className="auth-error !mt-0" role="alert">{err}</p>}
              <button type="button" className="btn btn-p w-full" disabled={busy || (useRecovery ? recoveryCode.trim().length < 6 : otp.length !== 6)}
                onClick={() => void verifyTotp(useRecovery ? recoveryCode.trim() : otp)}>
                {busy ? tr("auth.signingIn") : tr("auth.totpVerify")}<ArrowRight size={16} />
              </button>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button type="button" className="text-sm font-bold text-[#38BDF8]"
                  onClick={() => { setUseRecovery(v => !v); setErr(""); setOtpState("idle"); }}>
                  {useRecovery ? tr("auth.totpUseApp") : tr("auth.totpRecovery")}
                </button>
                <button type="button" className="text-sm font-bold text-slate-600 hover:text-[#38BDF8]"
                  onClick={() => { setStep("password"); setOtp(""); setRecoveryCode(""); setErr(""); }}>
                  {tr("auth.totpBack")}
                </button>
              </div>
            </div>
          ) : (<>
          <form className="mt-6 space-y-4" onSubmit={go}>
            <div><label htmlFor="email">{tr("auth.email")}</label>
              <input id="email" required type="email" autoComplete="email" className="input mt-1.5" value={email} onChange={e => setEmail(e.target.value)} placeholder="vous@entreprise.ma" /></div>
            <div>
              <label htmlFor="pw">{tr("auth.password")}</label>
              <div className="relative mt-1.5">
                <input id="pw" required type={show ? "text" : "password"} autoComplete="current-password" className="input pe-11" value={pw} onChange={e => setPw(e.target.value)} placeholder="••••••••" />
                <button type="button" onClick={() => setShow(v => !v)} aria-label={show ? tr("auth.hidePassword") : tr("auth.showPassword")} className="absolute end-1 top-1/2 -translate-y-1/2 w-10 h-10 grid place-items-center rounded-xl text-slate-400 hover:text-white">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </div>
            </div>
            {err && <p className="auth-error !mt-0" role="alert">{err}</p>}
            {msg && <p className="text-sm font-semibold text-sky-700 bg-sky-50 border border-sky-100 rounded-xl px-3 py-2">{msg}</p>}
            <button className="btn btn-p w-full" disabled={busy}>{busy ? tr("auth.signingIn") : tr("auth.signIn")}<ArrowRight size={16} /></button>
          </form>
          </>)}

          {oauthMsg && <p role="status" className="text-sm font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 mt-4">{oauthMsg}</p>}
          <OAuthButtons initialConfigured={oauth} />
          {passkeySupported() && (
            <button type="button" onClick={passkey} disabled={busy} className="btn btn-o w-full mt-3">
              <KeyRound size={15} />Se connecter avec une passkey
            </button>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
            <button onClick={reset} className="text-sm font-bold text-[#38BDF8]">{tr("auth.forgot")}</button>
            <Link href="/inscription" className="text-sm font-bold text-slate-600 hover:text-[#38BDF8]">{tr("auth.createFree")}</Link>
          </div>

          {demoPassword ? (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">{tr("auth.demoTitle")}</p>
              <p className="text-xs text-slate-500 mt-1.5">{tr("auth.demoNote")} <b>{demoPassword}</b></p>
              <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2 mt-3">
                <button className="btn btn-o !py-2.5 text-sm" disabled={busy} onClick={() => demo("company")}><Building2 size={15} />{tr("auth.demoCompany")}</button>
                <button className="btn btn-o !py-2.5 text-sm" disabled={busy} onClick={() => demo("rep")}><UserRound size={15} />{tr("auth.demoRep")}</button>
              </div>
            </div>
          ) : (
            <p className="mt-6 border-t border-slate-100 pt-5 text-xs text-slate-500">
              {tr("auth.demoDisabled")}
            </p>
          )}
        </div>

        {/* Panneau valeur */}
        <div className="auth-aside"><div className="orbis-spheres" aria-hidden="true"><i/><i/><i/><i/><i/></div>
          <div className="absolute -top-20 -end-16 w-64 h-64 rounded-full bg-[#1D4ED8]/30 blur-3xl" aria-hidden="true" />
          <div className="relative">
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#7DD3FC]"><Sparkles size={14} />{tr("auth.marketplace")}</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-4 leading-tight">{tr("auth.sellMore")}</h2>
            <ul className="mt-6 space-y-3.5 text-sm text-blue-50/90">
              <li className="flex gap-3"><BadgePercent size={18} className="text-sky-300 shrink-0 mt-0.5" /><span><b className="text-white">0 MAD</b> à l'inscription et à la publication. Commission seulement après une vente confirmée.</span></li>
              <li className="flex gap-3"><ShieldCheck size={18} className="text-sky-300 shrink-0 mt-0.5" /><span><b className="text-white">Conditions écrites</b> avant de postuler : commission, zone, délais.</span></li>
              <li className="flex gap-3"><ArrowRight size={18} className="text-sky-300 shrink-0 mt-0.5" /><span><b className="text-white">Commission partagée</b> entre l'agent et Sellink, virement sous 15 jours.</span></li>
            </ul>
            <LampLogin />
            <div className="mt-8 grid grid-cols-3 gap-3 text-center">
              {[["0 MAD", "inscription"], ["0 MAD", "avant vente"], ["15 j", "délai paiement"]].map(([v, l]) => (
                <div key={l} className="auth-stat"><p className="font-extrabold text-lg">{v}</p><p className="text-[11px] font-semibold text-blue-200">{l}</p></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
