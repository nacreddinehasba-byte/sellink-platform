"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useDB, Empty, Avatar, Toast, Skeleton, fmtDate, LOCAL_STORAGE_KEYS } from "@/components/ui";
import { profileCompletion, MOROCCAN_CITIES, SECTORS } from "@/lib/store";
import "@/components/dashboard.css";
import { User, Lock, Database, AlertTriangle, Download, Eraser, Save, CheckCircle2, Circle, ShieldCheck, Mail, MapPin, Building2, KeyRound, Trash2 } from "lucide-react";
import { registerPasskey, listPasskeys, deletePasskey, passkeySupported } from "@/components/passkey";
import { OtpInput } from "@/components/otp-input";

type Tab = "profil" | "securite" | "donnees";

const LOCAL_KEYS = LOCAL_STORAGE_KEYS;

export default function Page() {
  const [localCleared, setLocalCleared] = useState(false);
  const { db, act } = useDB();
  const [tab, setTab] = useState<Tab>("profil");
  const [f, setF] = useState({ name: "", city: "", sector: "", bio: "", skills: "", languages: "", experience: "", phone: "", ice: "", rc: "", cvUrl: "" });
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);
  const [mailMsg, setMailMsg] = useState("");
  const [mailBusy, setMailBusy] = useState(false);
  const [passkeys, setPasskeys] = useState<{ id: string; name: string; createdAt: string; lastUsedAt: string | null }[]>([]);
  const [pkName, setPkName] = useState("");
  const [pkPw, setPkPw] = useState("");
  const [totpSecret, setTotpSecret] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [totpState, setTotpState] = useState<"idle" | "error" | "ok">("idle");
  const [recovery, setRecovery] = useState<string[]>([]);
  const [totpPw, setTotpPw] = useState("");
  const [totpManageCode, setTotpManageCode] = useState("");
  const [recoveryRemaining, setRecoveryRemaining] = useState<number | null>(null);
  const totpCall = async (payload: Record<string, unknown>) => {
    const r = await fetch("/api/actions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const d = await r.json().catch(() => ({}));
    return { ok: r.ok, d };
  };
  const totpEnroll = async () => {
    setBusy(true);
    const { ok, d } = await totpCall({ type: "totpEnroll" });
    setBusy(false);
    if (!ok) { setErr(d.error ?? "Activation impossible."); return; }
    setTotpSecret(d.secret ?? ""); setTotpCode(""); setTotpState("idle"); setRecovery([]); setErr("");
  };
  const totpConfirm = async () => {
    if (totpCode.length !== 6) return;
    setBusy(true);
    const { ok, d } = await totpCall({ type: "totpConfirm", code: totpCode });
    setBusy(false);
    if (!ok) { setTotpState("error"); setErr(d.error ?? "Code invalide."); return; }
    setTotpState("ok"); setRecovery(d.recoveryCodes ?? d.codes ?? []); setRecoveryRemaining(d.recoveryRemaining ?? null); setErr("");
    setOk("Double authentification activée. Conservez vos codes de récupération.");
  };
  const totpDisable = async () => {
    setBusy(true);
    const { ok, d } = await totpCall({ type: "totpDisable", password: totpPw, code: totpManageCode.trim() });
    setBusy(false);
    if (!ok) { setErr(d.error ?? "Désactivation impossible."); return; }
    setTotpState("idle"); setTotpSecret(""); setRecovery([]); setTotpPw(""); setTotpManageCode("");
    setErr(""); setOk("Double authentification désactivée.");
    window.location.reload();
  };
  const totpRegenerate = async () => {
    setBusy(true);
    const { ok, d } = await totpCall({ type: "totpRegenerateRecovery", password: totpPw, code: totpManageCode.trim() });
    setBusy(false);
    if (!ok) { setErr(d.error ?? "Régénération impossible."); return; }
    setRecovery(d.recoveryCodes ?? []); setRecoveryRemaining(d.recoveryRemaining ?? null);
    setTotpPw(""); setTotpManageCode(""); setErr("");
    setOk("Nouveaux codes de récupération : les anciens ne fonctionnent plus.");
  };
  const refreshPasskeys = async () => { try { setPasskeys((await listPasskeys()).passkeys ?? []); } catch { /* session */ } };
  useEffect(() => { if (tab === "securite") refreshPasskeys(); }, [tab]);
  const addPasskey = async () => {
    setBusy(true);
    try { await registerPasskey(pkName.trim() || "Passkey"); setPkName(""); setErr(""); setOk("Passkey enregistrée."); await refreshPasskeys(); }
    catch (e) { setErr(e instanceof Error ? e.message : "Passkey refusée."); setOk(""); }
    setBusy(false);
  };
  const removePasskey = async (id: string) => {
    if (!pkPw) { setErr("Entrez votre mot de passe pour supprimer une passkey."); return; }
    try { await deletePasskey(id, pkPw); setPkPw(""); setErr(""); setOk("Passkey supprimée."); await refreshPasskeys(); }
    catch (e) { setErr(e instanceof Error ? e.message : "Suppression refusée."); setOk(""); }
  };
  const me = db?.users.find(u => u.id === db.session);

  // Retour de confirmation d'e-mail (?email=verifie|expire|invalide).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("email");
    if (!q) return;
    setTab("securite");
    setMailMsg(q === "verifie" ? "Adresse e-mail confirmée. Merci !" : q === "expire" ? "Lien expiré : demandez un nouvel e-mail ci-dessous." : "Lien invalide : demandez un nouvel e-mail ci-dessous.");
  }, []);

  const resendMail = async () => {
    setMailBusy(true);
    const r = await fetch("/api/auth/resend", { method: "POST" });
    const d = await r.json().catch(() => ({}));
    setMailBusy(false);
    setMailMsg(r.ok ? (d.alreadyVerified ? "Votre adresse est déjà confirmée." : "E-mail envoyé : vérifiez votre boîte de réception (et les indésirables).") : (d.error ?? "Envoi impossible pour le moment."));
  };

  useEffect(() => {
    if (me) setF({ name: me.name, city: me.city, sector: me.sector, bio: me.bio, skills: me.skills, languages: me.languages, experience: me.experience, phone: me.phone ?? "", ice: me.ice ?? "", rc: me.rc ?? "", cvUrl: me.cvUrl ?? "" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me?.id]);

  if (!db) return <div className="db-shell"><Skeleton /></div>;
  if (!me) return <div className="db-shell"><div className="max-w-md mx-auto px-4 py-16"><h1 className="text-2xl font-extrabold text-center mb-5">Profil et paramètres</h1><Empty text="Connectez-vous pour modifier votre profil." cta="Connexion" href="/connexion" /></div></div>;

  const isCompany = me.role === "company";
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    const x = await act("updateProfile", f);
    setBusy(false);
    if (x) { setErr(x); setOk(""); return; }
    setErr(""); setOk("Profil enregistré. Vos missions et candidatures affichent le nouveau nom.");
  };
  const changePw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.next !== pw.confirm) { setErr("Les deux mots de passe ne correspondent pas."); return; }
    setBusy(true);
    const x = await act("changePassword", { current: pw.current, next: pw.next });
    setBusy(false);
    if (x) { setErr(x); setOk(""); return; }
    setPw({ current: "", next: "", confirm: "" });
    setErr(""); setOk("Mot de passe mis à jour.");
  };
  const exportData = async () => {
    const r = await fetch("/api/actions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "exportData" }) });
    const d = await r.json();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: "application/json" }));
    a.download = "sellink-mes-donnees.json"; a.click();
    setOk("Export JSON téléchargé.");
  };
  const del = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!confirm("Supprimer définitivement votre compte et vos données ?")) return;
    const fd = new FormData(e.currentTarget);
    const x = await act("deleteAccount", { password: String(fd.get("password") ?? "") });
    if (x) { setErr(x); return; }
    location.href = "/";
  };

  const completion = profileCompletion(me);
  const checks: [string, boolean][] = [
    ["Nom", !!f.name], ["Ville", !!f.city], ["Secteur", !!f.sector], ["Présentation", f.bio.length > 40],
    ["Langues", !!f.languages], ["Téléphone", !!f.phone],
    ...(isCompany ? [["ICE", !!f.ice], ["RC", !!f.rc]] as [string, boolean][] : [["Compétences", !!f.skills], ["Expérience", !!f.experience], ["Lien CV", !!f.cvUrl]] as [string, boolean][]),
  ];

  const tabs: [Tab, string, React.ComponentType<{ size?: number }>][] = [["profil", "Profil public", User], ["securite", "Sécurité", Lock], ["donnees", "Mes données", Database]];

  return (
    <div className="db-shell"><div className="container-x py-8 lg:py-12">
      <Toast msg={ok || err} kind={err ? "err" : "ok"} />
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-wrap items-center gap-4">
          <Avatar name={me.name} size={60} />
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-extrabold">Profil et paramètres</h1>
            <p className="text-slate-500 mt-1">{isCompany ? "Entreprise" : "Commercial indépendant"} · {me.email} <span className="text-xs font-bold text-slate-500">(jamais public)</span></p>
          </div>
          <span className="ms-auto badge badge-blue">Profil complété : {completion} %</span>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] gap-7 mt-7 items-start">
          <aside className="card p-3 lg:sticky lg:top-24">
            <nav className="seg-tabs grid grid-cols-3 lg:flex lg:flex-col gap-1" role="tablist" aria-label="Sections des paramètres" onKeyDown={(e) => { if (e.key !== "ArrowDown" && e.key !== "ArrowRight" && e.key !== "ArrowUp" && e.key !== "ArrowLeft") return; e.preventDefault(); const idx = tabs.findIndex(([k]) => k === tab); const dir = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1; const next = tabs[(idx + dir + tabs.length) % tabs.length][0]; setTab(next); document.getElementById(`tab-${next}`)?.focus(); }}>
              {tabs.map(([k, label, Icon]) => (
                <button key={k} id={`tab-${k}`} role="tab" aria-selected={tab === k} tabIndex={tab === k ? 0 : -1} onClick={() => { setTab(k); setErr(""); setOk(""); }}
                  className={`seg-tab px-2 lg:px-3.5 py-2.5 rounded-xl text-[0.8rem] sm:text-sm font-bold inline-flex items-center justify-center lg:justify-start gap-1.5 lg:gap-2 transition text-center ${tab === k ? "bg-[#1D4ED8] text-white" : "hover:bg-blue-50 hover:text-[#38BDF8]"}`}>
                  <Icon size={15} /><span className="leading-tight">{label}</span>
                </button>
              ))}
            </nav>
            <div className="hidden lg:block border-t border-slate-100 mt-3 pt-3 px-1">
              <Link href="/dashboard" className="text-sm font-bold text-[#38BDF8]">← Tableau de bord</Link>
            </div>
          </aside>

          <div className="min-w-0 tab-panel" key={tab} role="tabpanel">
            {tab === "profil" && (
              <section className="card p-6 sm:p-8">
                <h2 className="font-extrabold text-xl">Profil public</h2>
                <p className="text-sm text-slate-500 mt-1">Ces informations sont visibles par les {isCompany ? "commerciaux" : "entreprises"}. Votre email et votre téléphone ne sont jamais publics.</p>

                <div className="mt-5 rounded-2xl bg-slate-50 border border-slate-100 p-4">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">À compléter</p>
                  <div className="flex flex-wrap gap-2 mt-2.5">
                    {checks.map(([label, done]) => <span key={label} className={`badge ${done ? "badge-green" : "badge-gray"} inline-flex items-center gap-1`}>{done ? <CheckCircle2 size={12} /> : <Circle size={12} />}{label}</span>)}
                  </div>
                </div>

                <form className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6" onSubmit={save}>
                  <div className="sm:col-span-2"><label htmlFor="name">{isCompany ? "Nom de l'entreprise" : "Nom complet"}</label><input id="name" className="input mt-1.5" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} required /></div>
                  <div><label htmlFor="city">Ville</label>
                    <select id="city" className="input mt-1.5" value={f.city} onChange={e => setF({ ...f, city: e.target.value })}>{MOROCCAN_CITIES.map(c => <option key={c}>{c}</option>)}</select></div>
                  <div><label htmlFor="sector">Secteur</label>
                    <select id="sector" className="input mt-1.5" value={f.sector} onChange={e => setF({ ...f, sector: e.target.value })}>{SECTORS.map(s => <option key={s}>{s}</option>)}</select></div>
                  <div className="sm:col-span-2"><label htmlFor="bio">Présentation</label>
                    <textarea id="bio" rows={4} className="input mt-1.5" value={f.bio} onChange={e => setF({ ...f, bio: e.target.value })} placeholder={isCompany ? "Votre activité, vos produits, vos marchés cibles…" : "Votre expérience, vos forces, vos zones d'intervention…"} />
                    <p className="hint">{f.bio.length}/2000 caractères.</p></div>
                  {isCompany ? <>
                    <div><label htmlFor="ice">ICE</label><input id="ice" inputMode="numeric" maxLength={15} className="input mt-1.5" value={f.ice} onChange={e => setF({ ...f, ice: e.target.value.replace(/\D/g, "") })} placeholder="15 chiffres" /><p className="hint">Jamais affiché publiquement.</p></div>
                    <div><label htmlFor="rc">Registre de commerce</label><input id="rc" className="input mt-1.5" value={f.rc} onChange={e => setF({ ...f, rc: e.target.value })} /></div>
                  </> : <>
                    <div><label htmlFor="skills">Compétences</label><input id="skills" className="input mt-1.5" value={f.skills} onChange={e => setF({ ...f, skills: e.target.value })} placeholder="Prospection, négociation, closing…" /></div>
                    <div><label htmlFor="exp">Expérience</label>
                      <select id="exp" className="input mt-1.5" value={f.experience} onChange={e => setF({ ...f, experience: e.target.value })}>
                        {["", "Débutant", "Moins d'1 an", "1–3 ans", "3–5 ans", "Plus de 5 ans"].map(x => <option key={x || "none"} value={x}>{x || "— Choisir —"}</option>)}
                      </select></div>
                  </>}
                  {!isCompany && <div className="sm:col-span-2"><label htmlFor="cv">Lien CV (https, PDF public)</label><input id="cv" type="url" className="input mt-1.5" value={f.cvUrl} onChange={e => setF({ ...f, cvUrl: e.target.value })} placeholder="https://…/mon-cv.pdf" /><p className="hint">Affiché sur votre profil public et votre certificat. Hébergez le PDF où vous voulez (Drive, etc.).</p></div>}
                  <div><label htmlFor="langs">Langues</label><input id="langs" className="input mt-1.5" value={f.languages} onChange={e => setF({ ...f, languages: e.target.value })} placeholder="Darija, Français, Anglais" /></div>
                  <div><label htmlFor="phone">Téléphone (+212)</label><input id="phone" inputMode="tel" className="input mt-1.5" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} placeholder="+2126…" /><p className="hint">Privé : partagé seulement après accord.</p></div>
                  <div className="sm:col-span-2 flex flex-wrap gap-3 items-center">
                    <button className="btn btn-p" disabled={busy}><Save size={15} />{busy ? "Enregistrement…" : "Enregistrer"}</button>
                    <Link href={isCompany ? `/entreprises/${me.id}` : `/agents/${me.id}`} className="btn btn-o !py-2.5 text-sm">Voir mon profil public</Link>
                  </div>
                </form>
              </section>
            )}

            {tab === "securite" && (
              <section className="card p-6 sm:p-8">
                <h2 className="font-extrabold text-xl flex items-center gap-2"><ShieldCheck size={19} className="text-sky-600" />Sécurité du compte</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
                  <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500 inline-flex items-center gap-1.5"><Mail size={13} />E-mail</p>
                    <p className="font-bold text-sm mt-1 break-all">{me.email}</p>
                    {me.emailVerified ? (
                      <p className="text-xs font-bold text-sky-700 mt-1 inline-flex items-center gap-1"><CheckCircle2 size={12} />Adresse confirmée</p>
                    ) : (
                      <div className="mt-1">
                        <p className="text-xs font-bold text-amber-700 inline-flex items-center gap-1"><Circle size={12} />À confirmer</p>
                        <button type="button" onClick={resendMail} disabled={mailBusy} className="text-xs font-extrabold text-[#38BDF8] underline underline-offset-2 mt-1">
                          {mailBusy ? "Envoi…" : "Renvoyer l'e-mail de confirmation"}
                        </button>
                      </div>
                    )}
                    {mailMsg && <p className="text-xs font-semibold text-slate-600 mt-1.5" role="status">{mailMsg}</p>}
                  </div>
                  <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4"><p className="text-xs font-extrabold uppercase tracking-wide text-slate-500 inline-flex items-center gap-1.5"><MapPin size={13} />Session</p><p className="font-bold text-sm mt-1">Cookie httpOnly signé</p><p className="text-xs text-slate-500 mt-0.5">Expire après 7 jours, révoqué à la déconnexion.</p></div>
                </div>
                <div className="mt-6 max-w-md">
                  <h3 className="font-bold flex items-center gap-2"><KeyRound size={16} />Passkeys</h3>
                  <p className="text-xs text-slate-500 mt-1">Connexion sans mot de passe (empreinte, visage ou clé de sécurité). Si vous perdez une passkey, connectez-vous avec votre mot de passe puis supprimez-la ici.</p>
                  {passkeys.length === 0 ? <p className="text-sm text-slate-500 mt-3">Aucune passkey enregistrée.</p> : (
                    <ul className="mt-3 space-y-2">
                      {passkeys.map(k => (
                        <li key={k.id} className="flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-100 px-3 py-2 text-sm">
                          <span className="font-bold">{k.name}</span>
                          <span className="text-xs text-slate-500">créée le {fmtDate(k.createdAt)}{k.lastUsedAt ? ` · utilisée le ${fmtDate(k.lastUsedAt)}` : ""}</span>
                          <button type="button" onClick={() => removePasskey(k.id)} aria-label="Supprimer la passkey" className="ms-auto text-red-600"><Trash2 size={15} /></button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {passkeySupported() ? (
                    <div className="flex flex-wrap gap-2 mt-3">
                      <input aria-label="Nom de la passkey" className="input !w-auto flex-1 min-w-40" placeholder="Nom (ex. Téléphone)" value={pkName} onChange={e => setPkName(e.target.value)} />
                      <button type="button" onClick={addPasskey} disabled={busy} className="btn btn-o"><KeyRound size={15} />Ajouter une passkey</button>
                    </div>
                  ) : <p className="text-xs text-slate-500 mt-3">Ce navigateur ne prend pas en charge les passkeys.</p>}
                  {passkeys.length > 0 && (
                    <input aria-label="Mot de passe pour suppression" type="password" autoComplete="current-password" className="input mt-3" placeholder="Mot de passe (requis pour supprimer)" value={pkPw} onChange={e => setPkPw(e.target.value)} />
                  )}
                </div>
                <div className="mt-6 max-w-md">
                  <h3 className="font-bold flex items-center gap-2"><ShieldCheck size={16} />Double authentification (OTP)</h3>
                  <p className="text-xs text-slate-500 mt-1">Code à 6 chiffres généré par votre application d'authentification (Google Authenticator, Aegis…). Ajoutez la clé secrète, puis confirmez avec le code affiché.</p>
                  {me.totpEnabled && totpState !== "ok" && (
                    <div className="mt-3 space-y-3">
                      <p className="text-sm font-bold text-emerald-300 flex items-center gap-2"><ShieldCheck size={16} />Activée — un code est exigé à chaque connexion (mot de passe et Google/GitHub). La passkey reste acceptée seule (empreinte/visage).</p>
                      <p className="text-xs text-slate-500">Codes de récupération restants : <b>{recoveryRemaining ?? me.recoveryRemaining ?? "—"}</b> (usage unique chacun).</p>
                      {recovery.length > 0 && (
                        <ul className="grid grid-cols-2 gap-1.5">{recovery.map((c) => <li key={c}><code className="block rounded-lg bg-slate-50 border border-slate-100 px-2 py-1 text-xs font-bold">{c}</code></li>)}</ul>
                      )}
                      <input aria-label="Mot de passe pour gérer la double authentification" type="password" autoComplete="current-password" className="input" placeholder="Mot de passe" value={totpPw} onChange={(e) => setTotpPw(e.target.value)} />
                      <input aria-label="Code actuel ou code de récupération" className="input tracking-widest font-bold" autoComplete="one-time-code" placeholder="Code actuel (6 chiffres) ou de récupération" value={totpManageCode} onChange={(e) => setTotpManageCode(e.target.value)} />
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={totpRegenerate} disabled={busy || !totpPw || totpManageCode.trim().length !== 6} className="btn btn-o">Régénérer les codes de récupération</button>
                        <button type="button" onClick={totpDisable} disabled={busy || !totpPw || totpManageCode.trim().length < 6} className="btn btn-danger">Désactiver</button>
                      </div>
                    </div>
                  )}
                  {!me.totpEnabled && !totpSecret && totpState !== "ok" && (
                    <button type="button" onClick={totpEnroll} disabled={busy} className="btn btn-o mt-3"><ShieldCheck size={15} />Activer la double authentification</button>
                  )}
                  {totpSecret && totpState !== "ok" && (
                    <div className="mt-3 space-y-3">
                      <p className="text-xs font-bold text-slate-500">Clé secrète (à saisir dans l'application) :</p>
                      <code className="block break-all rounded-xl bg-slate-50 border border-slate-100 px-3 py-2 text-sm font-bold tracking-wider">{totpSecret}</code>
                      <OtpInput value={totpCode} onChange={(v) => { setTotpCode(v); setTotpState("idle"); }} state={totpState} label="Code de vérification" />
                      <button type="button" onClick={totpConfirm} disabled={busy || totpCode.length !== 6} className="btn btn-p">
                        {busy ? "Vérification…" : "Vérifier et activer"}
                      </button>
                    </div>
                  )}
                  {totpState === "ok" && (
                    <div className="mt-3 space-y-3">
                      <OtpInput value={totpCode} onChange={setTotpCode} state="ok" label="Code de vérification" />
                      {recovery.length > 0 && (
                        <div>
                          <p className="text-xs font-bold text-slate-500">Codes de récupération (usage unique — conservez-les hors ligne) :</p>
                          <ul className="mt-2 grid grid-cols-2 gap-1.5">{recovery.map((c) => <li key={c}><code className="block rounded-lg bg-slate-50 border border-slate-100 px-2 py-1 text-xs font-bold">{c}</code></li>)}</ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <form className="mt-6 max-w-md space-y-4" onSubmit={changePw}>
                  <h3 className="font-bold">Changer de mot de passe</h3>
                  <div><label htmlFor="cur">Mot de passe actuel</label><input id="cur" required type="password" autoComplete="current-password" className="input mt-1.5" value={pw.current} onChange={e => setPw({ ...pw, current: e.target.value })} /></div>
                  <div><label htmlFor="nw">Nouveau mot de passe</label><input id="nw" required minLength={10} type="password" autoComplete="new-password" className="input mt-1.5" value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })} /><p className="hint">10 caractères minimum, majuscule, minuscule et chiffre. Un gestionnaire de mots de passe est recommandé.</p></div>
                  <div><label htmlFor="cf">Confirmer</label><input id="cf" required minLength={10} type="password" autoComplete="new-password" className="input mt-1.5" value={pw.confirm} onChange={e => setPw({ ...pw, confirm: e.target.value })} /></div>
                  <button className="btn btn-p" disabled={busy}><Lock size={15} />{busy ? "Mise à jour…" : "Mettre à jour le mot de passe"}</button>
                </form>
              </section>
            )}

            {tab === "donnees" && (
              <>
                <section className="card p-6 sm:p-8">
                  <h2 className="font-extrabold text-xl flex items-center gap-2"><Database size={19} className="text-[#38BDF8]" />Mes données</h2>
                  <p className="text-sm text-slate-500 mt-1.5">Vous pouvez exporter l'ensemble de vos données à tout moment, ou supprimer définitivement votre compte.</p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    <button onClick={exportData} className="btn btn-o"><Download size={15} />Exporter mes données (JSON)</button>
                    <button
                      type="button"
                      onClick={() => {
                        try { LOCAL_KEYS.forEach((k) => localStorage.removeItem(k)); } catch { /* stockage indisponible */ }
                        setLocalCleared(true);
                      }}
                      className="btn btn-o"
                      aria-describedby="local-note"
                    >
                      <Eraser size={15} />{localCleared ? "Données locales effacées" : "Effacer les données locales"}
                    </button>
                    <Link href="/confidentialite" className="btn btn-o !py-2.5 text-sm">Politique de confidentialité</Link>
                  </div>
                  <p id="local-note" className="text-xs text-slate-500 mt-3">
                    « Effacer les données locales » supprime la langue mémorisée, le brouillon d'inscription et
                    l'historique de l'assistant présents dans ce navigateur. Votre compte et vos données serveur ne sont
                    pas touchés. <Link href="/cookies" className="underline">Détail des cookies</Link>.
                  </p>
                  <p className="text-xs text-slate-500 mt-3">{me.createdAt ? `Compte créé le ${fmtDate(me.createdAt)} · ` : ""}{isCompany ? `${db.missions.filter(m => m.companyId === me.id).length} mission(s)` : `${db.applications.filter(a => a.repId === me.id).length} candidature(s)`} enregistrée(s).</p>
                </section>

                <section className="card p-6 sm:p-8 mt-5 !border-red-200">
                  <h2 className="font-extrabold text-xl text-red-700 flex items-center gap-2"><AlertTriangle size={19} />Zone sensible</h2>
                  <p className="text-sm text-slate-600 mt-1.5">La suppression est immédiate et irréversible : profil, missions, candidatures et messages sont effacés. Les ventes déjà confirmées restent comptabilisées pour la comptabilité.</p>
                  <form className="mt-4 max-w-sm space-y-2" onSubmit={del}>
                    <label htmlFor="delpw">Confirmez avec votre mot de passe</label>
                    <input id="delpw" required type="password" name="password" className="input mt-1.5" />
                    <button className="btn btn-danger mt-2">Supprimer définitivement mon compte</button>
                  </form>
                </section>
              </>
            )}

            <p className="text-xs text-slate-500 mt-6 flex items-center gap-1.5"><Building2 size={13} />Sellink n'affiche jamais votre email ni votre téléphone sur les profils publics.</p>
          </div>
        </div>
      </div>
    </div></div>
  );
}
