"use client";
import { useEffect, useState } from "react";
import { useLocale } from "@/components/ui";

type Provider = "google" | "github" | "microsoft" | "apple";
const PROVIDERS: { key: Provider; label: string }[] = [
  { key: "google", label: "Google" },
  { key: "github", label: "GitHub" },
  { key: "microsoft", label: "Microsoft" },
  { key: "apple", label: "Apple" },
];

const T = {
  fr: {
    or: "ou continuer avec",
    with: (p: string) => `Continuer avec ${p}`,
    soon: "Bientôt",
    notConfigured: (p: string) => `Connexion ${p} bientôt disponible : les identifiants du fournisseur ne sont pas encore configurés sur Sellink. Utilisez l'e-mail ou une passkey en attendant.`,
    chooseRole: "Choisissez d'abord « entreprise » ou « commercial » ci-dessus, puis cliquez sur le fournisseur.",
  },
  en: {
    or: "or continue with",
    with: (p: string) => `Continue with ${p}`,
    soon: "Soon",
    notConfigured: (p: string) => `${p} sign-in coming soon: provider credentials are not configured on Sellink yet. Use email or a passkey meanwhile.`,
    chooseRole: "First choose “company” or “sales rep” above, then click the provider.",
  },
  ar: {
    or: "أو تابع عبر",
    with: (p: string) => `المتابعة عبر ${p}`,
    soon: "قريبا",
    notConfigured: (p: string) => `تسجيل الدخول عبر ${p} قريبا: بيانات المزود غير مهيأة بعد في Sellink. استخدم البريد أو مفتاح المرور في الانتظار.`,
    chooseRole: "اختر أولا «شركة» أو «تجاري» أعلاه، ثم انقر على المزود.",
  },
} as const;

function Mark({ provider }: { provider: Provider }) {
  if (provider === "google") return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="m6.3 14.3 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.3z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>
  );
  if (provider === "microsoft") return (
    <svg width="17" height="17" viewBox="0 0 23 23" aria-hidden="true"><path fill="#f35325" d="M1 1h10v10H1z"/><path fill="#81bc06" d="M12 1h10v10H12z"/><path fill="#05a6f0" d="M1 12h10v10H1z"/><path fill="#ffba08" d="M12 12h10v10H12z"/></svg>
  );
  if (provider === "apple") return (
    <svg width="17" height="17" viewBox="0 0 384 512" fill="currentColor" aria-hidden="true"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>
  );
  return (
    <svg width="18" height="18" viewBox="0 0 496 512" fill="currentColor" aria-hidden="true"><path d="M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3.3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5.3-6.2 2.3zm44.2-1.7c-2.9.7-4.9 2.6-4.6 4.9.3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.8 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 21.1 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.7 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8zM97.2 352.9c-1.3 1-1 3.3.7 5.2 1.6 1.6 3.9 2.3 5.2 1 1.3-1 1-3.3-.7-5.2-1.6-1.6-3.9-2.3-5.2-1zm-10.8-8.1c-.7 1.3.3 2.9 2.3 3.9 1.6 1 3.6.7 4.3-.7.7-1.3-.3-2.9-2.3-3.9-2-.6-3.6-.3-4.3.7zm32.4 35.6c-1.6 1.3-1 4.3 1.3 6.2 2.3 2.3 5.2 2.6 6.5 1 1.3-1.3.7-4.3-1.3-6.2-2.2-2.3-5.2-2.5-6.5-1zm-11.4-14.7c-1.6 1-1.6 3.6 0 5.9 1.6 2.3 4.3 3.3 5.6 2.3 1.6-1.3 1.6-3.9 0-6.2-1.4-2.3-4-3.3-5.6-2z"/></svg>
  );
}

/** Boutons OAuth honnêtes : actif seulement si le fournisseur est réellement
 *  configuré côté serveur (/api/auth/providers), sinon « Bientôt » + message clair. */
export function OAuthButtons({ role, requireRole = false }: { role?: "company" | "rep" | null; requireRole?: boolean }) {
  const { loc } = useLocale();
  const t = T[loc];
  const [configured, setConfigured] = useState<Record<Provider, boolean> | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/auth/providers")
      .then(r => (r.ok ? r.json() : null))
      .then(d => setConfigured(d?.providers ?? { google: false, github: false, microsoft: false, apple: false }))
      .catch(() => setConfigured({ google: false, github: false, microsoft: false, apple: false }));
  }, []);

  const click = (p: Provider, label: string) => {
    if (!configured?.[p]) { setMsg(t.notConfigured(label)); return; }
    if (requireRole && !role) { setMsg(t.chooseRole); return; }
    location.href = `/api/auth/oauth/${p}${role ? `?role=${role}` : ""}`;
  };

  return (
    <div className="mt-6">
      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">{t.or}</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2.5 mt-4">
        {PROVIDERS.map(({ key, label }) => {
          const ready = !!configured?.[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => click(key, label)}
              aria-disabled={!ready}
              title={ready ? t.with(label) : t.notConfigured(label)}
              className={`btn btn-o min-h-11 !py-2.5 !px-2 text-[12.5px] justify-center whitespace-nowrap ${ready ? "" : "opacity-75"}`}
            >
              <Mark provider={key} />
              <span>{t.with(label)}</span>
              {!ready && <span className="badge badge-amber ms-0.5 !px-1.5 !text-[10px]">{t.soon}</span>}
            </button>
          );
        })}
      </div>
      {msg && <p role="status" className="text-sm font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 mt-3">{msg}</p>}
    </div>
  );
}
