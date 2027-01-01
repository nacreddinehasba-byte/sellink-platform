"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, ChevronDown, Home, LayoutDashboard, LogOut, MapPin, Menu, MessageCircle, MessageSquare, Search, Settings, Users, X, BadgeCheck, Eye, ArrowRight } from "lucide-react";
import type { DB, Mission, User } from "@/lib/store";
import { fmtMAD, timeAgo, initials, avatarGradient } from "@/lib/store";
import { t, dir, type Locale } from "@/lib/i18n";

export { fmtMAD, timeAgo };

export function useDB() {
  const [db, setDb] = useState<DB | null>(null);
  const [error, setError] = useState(false);
  const load = useCallback(() => {
    setError(false);
    fetch("/api/data").then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(setDb).catch(() => setError(true));
  }, []);
  useEffect(() => { load(); }, [load]);
  const act = async (type: string, payload: Record<string, unknown> = {}): Promise<string> => {
    const r = await fetch("/api/actions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, ...payload }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return d.error ?? "Une erreur est survenue.";
    if (d.users) setDb(d);
    return "";
  };
  const authRaw = async (path: string, payload: Record<string, unknown>) => {
    const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const d = await r.json().catch(() => ({}));
    if (r.ok && d.users) setDb(d);
    return { ok: r.ok, status: r.status, data: d as Record<string, unknown> & { error?: string; totpRequired?: boolean } };
  };
  const auth = async (path: string, payload: Record<string, unknown>): Promise<string> => {
    const r = await authRaw(path, payload);
    return r.ok ? "" : r.data.error ?? "Une erreur est survenue.";
  };
  return { db, act, auth, authRaw, setDb, error, retry: load };
}

// Langue partagée par toute la page : un seul état global, sinon le sélecteur de la
// navigation ne changeait que la navigation (constat d'audit) et chaque composant
// gardait sa propre copie.
const LOCALE_KEY = "sellink-loc";
let globalLocale: Locale = "fr";
const localeListeners = new Set<(l: Locale) => void>();

/** Clés de stockage local que l'utilisateur peut effacer depuis ses paramètres. */
export const LOCAL_STORAGE_KEYS = [LOCALE_KEY, "sellink-signup", "sellink:chat:v2"] as const;

function readStoredLocale(): Locale {
  try {
    const l = localStorage.getItem(LOCALE_KEY);
    if (l === "fr" || l === "en" || l === "ar") return l;
  } catch { /* stockage refusé (navigation privée) : on reste en français */ }
  return "fr";
}

export function useLocale() {
  const [loc, setLoc] = useState<Locale>(globalLocale);

  useEffect(() => {
    const stored = readStoredLocale();
    if (stored !== globalLocale) { globalLocale = stored; setLoc(stored); }
    const listener = (l: Locale) => setLoc(l);
    localeListeners.add(listener);
    return () => { localeListeners.delete(listener); };
  }, []);

  const set = (l: Locale) => {
    globalLocale = l;
    try { localStorage.setItem(LOCALE_KEY, l); } catch { /* quota / mode privé */ }
    document.documentElement.lang = l;
    document.documentElement.dir = dir(l);
    localeListeners.forEach((f) => f(l));
  };

  useEffect(() => { document.documentElement.lang = loc; document.documentElement.dir = dir(loc); }, [loc]);
  return { loc, set };
}


/* ---------- Logo Link-S (identity B) ---------- */
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 64 64" fill="none" strokeWidth="8" strokeLinecap="round" aria-hidden="true">
      <path d="M45 15.5c-2.8-4.6-8-7-13.5-5.8C23.6 11.5 19.6 19.4 24 25l4.6 4.1" stroke="#FFFFFF" />
      <path d="M19 48.5c2.8 4.6 8 7 13.5 5.8 7.9-1.8 11.9-9.7 7.5-15.3l-4.6-4.1" stroke="#2563EB" />
    </svg>
  );
}
export function Logo({ size = 30, wordClass = "text-[1.3rem]" }: { size?: number; wordClass?: string }) {
  return (
    <span className="inline-flex items-center gap-2" dir="ltr">
      <LogoMark size={size} />
      <span className={`logo-word ${wordClass}`}>sel<span className="logo-link">link</span></span>
    </span>
  );
}

/* ---------- Toast ---------- */
export function Toast({ msg, kind }: { msg: string; kind: "ok" | "err" }) {
  if (!msg) return null;
  return (
    <div role={kind === "err" ? "alert" : "status"} className={`anim-toast fixed bottom-20 md:bottom-5 left-1/2 -translate-x-1/2 z-[60] max-w-[calc(100vw-2rem)] rounded-2xl px-5 py-3.5 text-sm font-semibold shadow-2xl flex items-center gap-2.5 ${kind === "err" ? "bg-red-600 text-white" : "bg-[#0B1226] text-white"}`}>
      <span aria-hidden="true">{kind === "err" ? "⚠" : "✓"}</span><span>{msg}</span>
    </div>
  );
}

/* ---------- Avatar ---------- */
export function Avatar({ name, size = 44, rounded = "rounded-full" }: { name: string; size?: number; rounded?: string }) {
  return <span className={`avatar bg-gradient-to-br ${avatarGradient(name)} ${rounded}`} style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }} aria-hidden="true">{initials(name)}</span>;
}

/* ---------- Nav ---------- */
export function Nav() {
  const { db, auth } = useDB();
  const { loc, set } = useLocale();
  const me = db?.users.find(u => u.id === db.session);
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Simplified nav: one entry per destination, no duplicates.
  const links: [string, string][] = [["/missions", "nav.missions"], ["/agents", "nav.agents"], ["/entreprises", "nav.companies"], ["/simulateur", "nav.simulator"], ["/guides", "nav.guides"], ["/aide-technique", "nav.help"], ["/comment-ca-marche", "nav.howItWorks"]];
  const signupLabel = loc === "fr" ? "S'inscrire" : t(loc, "nav.signup" as never);
  const active = (h: string) => path === h || path.startsWith(h + "/");
  const unreadNotif = db?.notifications.filter(n => !n.read).length ?? 0;
  const unreadMsg = me ? db?.messages.filter(m => m.toId === me.id && !m.read).length ?? 0 : 0;

  useEffect(() => { setOpen(false); setUserMenu(false); }, [path]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setUserMenu(false); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
    <header className="pill-nav">
      <div className={`pill-nav-inner h-16 sm:h-[68px] flex items-center gap-1.5 sm:gap-3 px-4 sm:px-6 ${scrolled ? "shadow-[0_18px_40px_-28px_rgba(2,6,23,.9)]" : ""}`}>
        <Link href="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0" aria-label={t(loc, "nav.homeAria")} aria-current={path === "/" ? "page" : undefined}>
          <Logo size={30} wordClass="text-lg sm:text-[1.35rem]" />
        </Link>
        <nav aria-label={t(loc, "nav.mainAria")} className="hidden lg:flex items-center gap-0.5 ms-3 shrink-0 text-[0.92rem] font-semibold text-slate-300">
          {links.map(([h, k]) => (
            <Link key={h} href={h} aria-current={active(h) ? "page" : undefined} className="nav-link">
              {t(loc, k as never)}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-1 sm:gap-2 min-w-0">
          <button type="button" className="cmdk-trigger hidden xl:inline-flex" aria-label="Ouvrir la recherche rapide (Ctrl+K)" onClick={() => window.dispatchEvent(new Event("sellink:cmdk"))}><Search size={15} /> Rechercher <kbd>⌘K</kbd></button>
          <select aria-label={t(loc, "nav.language")} value={loc} onChange={e => set(e.target.value as Locale)} className="border border-white/15 rounded-xl px-1.5 sm:px-2 py-2 text-xs sm:text-sm font-semibold bg-white/5 text-slate-200 hover:border-[#2563EB] cursor-pointer max-w-[4.6rem] sm:max-w-none [&>option]:text-slate-900">
            <option value="fr">FR</option><option value="en">EN</option><option value="ar">عربي</option>
          </select>
          {me ? (
            <>
              <Link href="/messages" aria-label={`Messages${unreadMsg ? `, ${unreadMsg} non lu(s)` : ""}`} className="relative hidden sm:grid w-10 h-10 place-items-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:border-[#2563EB] hover:text-white transition">
                <MessageSquare size={18} />
                {unreadMsg > 0 && <span className="absolute -top-1.5 -end-1.5 bg-red-600 text-white text-[11px] font-bold rounded-full min-w-5 h-5 grid place-items-center px-1">{unreadMsg}</span>}
              </Link>
              <Link href="/dashboard#notifications" aria-label={`Notifications${unreadNotif ? `, ${unreadNotif} non lue(s)` : ""}`} className="relative hidden sm:grid w-10 h-10 place-items-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:border-[#2563EB] hover:text-white transition">
                <Bell size={18} />
                {unreadNotif > 0 && <span className="absolute -top-1.5 -end-1.5 bg-red-600 text-white text-[11px] font-bold rounded-full min-w-5 h-5 grid place-items-center px-1">{unreadNotif}</span>}
              </Link>
              <div className="relative">
                <button onClick={() => setUserMenu(v => !v)} aria-expanded={userMenu} aria-haspopup="menu" aria-label={t(loc, "nav.accountMenu")} className="flex items-center gap-1.5 sm:gap-2 rounded-xl border border-white/15 bg-white/5 text-white ps-1 pe-1.5 sm:ps-1.5 sm:pe-2.5 py-1.5 hover:border-[#2563EB] transition">
                  <Avatar name={me.name} size={28} />
                  <span className="hidden md:block text-sm font-bold max-w-28 truncate">{me.name.split("—")[0].trim()}</span>
                  <ChevronDown size={15} className="text-slate-400 hidden sm:block" />
                </button>
                {userMenu && (
                  <div role="menu" aria-label={t(loc, "nav.accountMenu")} className="absolute end-0 mt-2 w-[min(15rem,calc(100vw-2rem))] card p-2 shadow-2xl anim-fade-up z-50">
                    <p className="px-3 py-2 text-xs font-bold uppercase tracking-wide text-slate-500">{t(loc, me.role === "company" ? "nav.companySpace" : "nav.agentSpace")}</p>
                    {([["/dashboard", "nav.dashboard", LayoutDashboard], ["/paiement", "nav.payments", BadgeCheck], ["/messages", "nav.messages", MessageSquare], ["/parametres", "nav.profileSettings", Settings]] as const).map(([h, label, Icon]) => (
                      <Link key={h + label} href={h} role="menuitem" onClick={() => setUserMenu(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold hover:bg-sky-50 hover:text-[#60A5FA]"><Icon size={16} />{t(loc, label)}</Link>
                    ))}
                    <button role="menuitem" onClick={async () => { await auth("/api/auth/logout", {}); location.href = "/"; }} className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50"><LogOut size={16} />{t(loc, "nav.logout")}</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/connexion" aria-current={active("/connexion") ? "page" : undefined} className="btn btn-ghost-dark !py-2.5 !px-3 text-sm hidden sm:inline-flex">{t(loc, "nav.login" as never)}</Link>
              <Link href="/inscription" aria-current={active("/inscription") ? "page" : undefined} className="btn btn-p !py-2.5 !px-3 sm:!px-4 text-sm">{signupLabel}</Link>
            </>
          )}
          <button className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 grid place-items-center rounded-xl border border-white/15 bg-white/5 text-white shrink-0" aria-expanded={open} aria-controls="mobile-menu" aria-label={t(loc, open ? "nav.closeMenu" : "nav.openMenu")} onClick={() => setOpen(!open)}>{open ? <X size={19} /> : <Menu size={19} />}</button>
        </div>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label={t(loc, "nav.mobileAria")} className="lg:hidden border-t border-white/10 bg-[#05070D] px-4 pt-3 pb-5 flex flex-col gap-0.5 text-[0.95rem] font-semibold text-slate-200 max-h-[calc(100dvh-4rem)] overflow-y-auto anim-fade-up">
          {me && (
            <>
              <p className="text-xs font-extrabold text-slate-500 uppercase tracking-wider mt-1 mb-1">{t(loc, me.role === "company" ? "nav.companySpace" : "nav.agentSpace")}</p>
              {([["/dashboard", "nav.dashboard"], ["/paiement", "nav.payments"], ["/dashboard#paiements", "nav.mySales"], ["/messages", "nav.messages"], ["/parametres", "nav.profileSettings"]] as const).map(([h, label]) => (
                <Link key={h + label} href={h} onClick={() => setOpen(false)} className="py-2.5 px-2 rounded-xl text-[#7DD3FC] hover:bg-white/5">{t(loc, label)}</Link>
              ))}
              <button onClick={async () => { await auth("/api/auth/logout", {}); location.href = "/"; }} className="py-2.5 px-2 rounded-xl text-start text-red-400">{t(loc, "nav.logout")}</button>
              <p className="text-xs font-extrabold text-slate-500 uppercase tracking-wider mt-3 mb-1">{t(loc, "nav.platform")}</p>
            </>
          )}
          {links.filter(([h]) => h !== "/missions" && h !== "/agents").map(([h, k]) => (
            <Link key={h} href={h} onClick={() => setOpen(false)} aria-current={active(h) ? "page" : undefined} className={`py-2.5 px-2 rounded-xl ${active(h) ? "text-white bg-sky-500/15" : "hover:bg-white/5"}`}>{t(loc, k as never)}</Link>
          ))}
          {!me && <Link href="/connexion" onClick={() => setOpen(false)} aria-current={active("/connexion") ? "page" : undefined} className="btn btn-o-dark mt-3">{t(loc, "nav.login" as never)}</Link>}
        </nav>
      )}
    </header>
    {/* Barre d'onglets mobile : accès rapide + assistant (seule entrée chat sur mobile) */}
    <nav aria-label={t(loc, "tab.aria")} className="mobile-tabbar md:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 bg-[#05070D]/95 backdrop-blur border-t border-white/10">
      {([["/", "tab.home", Home], ["/missions", "nav.missions", Search], ["/agents", "nav.agents", Users], [me ? "/dashboard" : "/connexion", me ? "tab.space" : "tab.account", LayoutDashboard]] as const).map(([h, label, Icon]) => {
        const on = h === "/" ? path === "/" : active(h);
        return (
          <Link key={h} href={h} aria-current={on ? "page" : undefined} className={`flex flex-col items-center justify-center gap-0.5 py-2.5 min-h-[3.5rem] text-[11px] font-bold ${on ? "text-[#38BDF8]" : "text-slate-400"}`}>
            <Icon size={20} aria-hidden="true" />{t(loc, label)}
          </Link>
        );
      })}
      <button type="button" onClick={() => window.dispatchEvent(new Event("sellink:chat"))} className="flex flex-col items-center justify-center gap-0.5 py-2.5 min-h-[3.5rem] text-[11px] font-bold text-slate-400 hover:text-[#38BDF8] transition" aria-label={t(loc, "tab.openAssistant")}>
        <MessageCircle size={20} aria-hidden="true" />{t(loc, "tab.assistant")}
      </button>
    </nav>
    </>
  );
}

/* ---------- Footer ---------- */
export function Footer() {
  const col = "flex flex-col gap-2.5 min-w-0";
  const h = "font-extrabold text-white mb-1.5 text-[0.95rem]";
  const linkCls = "hover:text-[#7DD3FC] transition break-safe w-fit max-w-full";
  const groups: [string, [string, string][]][] = [
    ["Plateforme", [["/missions", "Missions"], ["/agents", "Agents"], ["/entreprises", "Entreprises"]]],
    ["Aide", [["/paiement", "Paiement & commissions"], ["/guides", "Guides"], ["/simulateur", "Simulateur"], ["/faq", "FAQ"], ["/aide-technique", "Aide technique"], ["/contact", "Contact"]]],
    ["Légal", [["/conditions", "Conditions"], ["/confidentialite", "Confidentialité"], ["/mentions-legales", "Mentions légales"]]],
  ];
  return (
    <footer className="bg-[#05070D] text-slate-400 border-t border-white/10 mt-0 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
      <div className="container-x pt-12 pb-10 sm:py-14 grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-[1.5fr_repeat(3,minmax(0,1fr))] lg:gap-10 text-sm">
        <div className="col-span-2 lg:col-span-1 min-w-0">
          <p><Logo size={32} wordClass="text-xl" /></p>
          <p className="mt-3 font-bold text-white text-base">Développez vos ventes. Sans recrutement fixe.</p>
          <p className="mt-2 leading-relaxed max-w-sm">Inscription gratuite · commission après vente confirmée.</p>
        </div>
        {groups.map(([title, links]) => (
          <nav key={title} className={col} aria-label={title}><p className={h}>{title}</p>
            {links.map(([href, label]) => <Link key={href} className={linkCls} href={href}>{label}</Link>)}
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10"><div className="container-x py-5 flex flex-col sm:flex-row gap-2 sm:gap-3 sm:justify-between text-xs text-slate-400">
        <p>© {new Date().getFullYear()} Sellink — Marketplace commerciale du Maroc.</p>
        
      </div></div>
    </footer>
  );
}

export function Demo() { return <span className="badge badge-amber">démo</span>; }
export function Verified() { return <span className="badge badge-green"><BadgeCheck size={13} />vérifié</span>; }

export function MissionCard({ m, showViews = false, dark = false }: { m: Mission; showViews?: boolean; dark?: boolean }) {
  const c = dark
    ? { card: "card-dark card-dark-hover", meta: "text-slate-400", sector: "badge-accent-dark", title: "group-hover:text-[#60A5FA]", desc: "text-slate-600", commission: "text-[#60A5FA]", sub: "text-slate-500", view: "btn-o" }
    : { card: "card card-hover", meta: "text-slate-400", sector: "badge-accent-dark", title: "group-hover:text-[#60A5FA]", desc: "text-slate-600", commission: "text-[#60A5FA]", sub: "text-slate-500", view: "btn-o" };
  return (
    <article className={`${c.card} p-5 flex flex-col group`}>
      <div className={`flex gap-2 items-center flex-wrap text-xs ${c.meta}`}>
        <span className={`badge ${c.sector}`}>{m.sector}</span>
        <span className="inline-flex items-center gap-1 font-semibold"><MapPin size={13} />{m.city}</span>
        {m.mode && <span className="font-semibold">· {m.mode}</span>}
        {m.demo && <Demo />}
        <span className={`badge ${m.status === "publiée" || !m.status ? "badge-green" : dark ? "badge-on-dark" : "badge-gray"} ms-auto`}>{m.status ?? "publiée"}</span>
      </div>
      <h3 className={`font-bold text-[1.05rem] mt-2.5 leading-snug ${c.title} transition`}>{m.title}</h3>
      <p className={`text-sm ${c.desc} mt-1.5 line-clamp-2 leading-relaxed`}>{m.description}</p>
      <p className={`text-sm font-extrabold ${c.commission} mt-3`}>{m.commission}</p>
      <p className={`text-xs ${c.sub} mt-1`}>{m.companyName} · {timeAgo(m.createdAt)}</p>
      {showViews && typeof m.views === "number" && <p className={`text-xs font-semibold ${c.meta} mt-1.5 inline-flex items-center gap-1`}><Eye size={13} />{m.views} vue{m.views > 1 ? "s" : ""}</p>}
      <div className="flex gap-2 mt-4 pt-1 mt-auto">
        <Link href={`/missions/${m.id}`} className={`btn ${c.view} !py-2 text-sm flex-1`}>Voir la mission</Link>
        <Link href={`/missions/${m.id}`} className="btn btn-p !py-2 text-sm flex-1">Postuler</Link>
      </div>
      <Link href={`/commande/nouvelle?mission=${m.id}`} className="text-sm font-bold text-[#38BDF8] mt-2.5 inline-flex items-center gap-1 hover:underline">Commander (COD) — payer à la livraison <ArrowRight size={14} /></Link>
    </article>
  );
}

export function UserCard({ u }: { u: User }) {
  const href = u.role === "company" ? `/entreprises/${u.id}` : `/agents/${u.id}`;
  return (
    <Link href={href} className="card card-hover p-5 block group">
      <div className="flex items-center gap-3">
        <Avatar name={u.name} size={46} />
        <div className="min-w-0"><h3 className="font-bold leading-tight truncate group-hover:text-[#7DD3FC] transition">{u.name}</h3><p className="text-xs text-slate-500 mt-0.5">{u.sector} · {u.city}</p></div>
        <span className="ms-auto flex gap-1.5 shrink-0">{u.demo && <Demo />}{u.verificationStatus === "verified" && <Verified />}</span>
      </div>
      <p className="text-sm text-slate-600 mt-3 line-clamp-2 leading-relaxed">{u.bio}</p>
      {u.skills && <p className="text-xs mt-2.5 text-slate-500 font-medium line-clamp-1">{u.skills}</p>}
      <p className="text-sm font-bold text-[#38BDF8] mt-3 inline-flex items-center gap-1 group-hover:gap-2 transition-all">Voir le profil <ArrowRight size={14} /></p>
    </Link>
  );
}

export function Empty({ text, cta, href, dark = false }: { text: string; cta?: string; href?: string; dark?: boolean }) {
  return (
    <div className={dark ? "empty-state-dark" : "empty-state"}>
      <div className="w-14 h-14 mx-auto rounded-2xl grid place-items-center bg-sky-500/15 text-[#38BDF8]"><Search size={24} /></div>
      <p className="text-slate-300 mt-4 max-w-md mx-auto leading-relaxed">{text}</p>
      {cta && href && <Link href={href} className="btn btn-p mt-5">{cta}</Link>}
    </div>
  );
}

export function SkeletonCards({ n = 3 }: { n?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4" aria-busy="true" aria-label="Chargement">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="card p-5 space-y-3">
          <div className="h-4 w-1/3 rounded skeleton-shimmer" />
          <div className="h-5 w-4/5 rounded skeleton-shimmer" />
          <div className="h-4 w-full rounded skeleton-shimmer" />
          <div className="h-10 w-full rounded-xl skeleton-shimmer" />
        </div>
      ))}
    </div>
  );
}

export function Skeleton() {
  return (
    <div className="container-x py-8 sm:py-10" aria-busy="true" aria-label="Chargement">
      <div className="h-8 w-2/3 max-w-64 rounded-xl skeleton-shimmer" />
      <div className="h-4 w-full max-w-md rounded-lg skeleton-shimmer mt-3" />
      <div className="mt-8"><SkeletonCards n={6} /></div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const c: Record<string, string> = { "en attente": "badge-amber", "acceptée": "badge-green", "confirmée": "badge-green", "publiée": "badge-green", "refusée": "badge-red", "retirée": "badge-gray", "litige": "badge-red", "déclarée": "badge-blue", "en pause": "badge-amber", "fermée": "badge-gray", "archivée": "badge-gray", "payée": "badge-green", "à payer": "badge-amber", "paiement déclaré": "badge-blue" };
  return <span className={`badge ${c[status] ?? "badge-gray"}`}>{status}</span>;
}

export function MatchBar({ score, reasons, label = "Correspondance" }: { score: number; reasons?: string[]; label?: string }) {
  return (
    <div className="mt-4 bg-white/[0.03] border border-white/10 rounded-2xl p-3.5">
      <div className="flex justify-between text-xs font-extrabold"><span>{label}</span><span className={score >= 70 ? "text-sky-600" : score >= 40 ? "text-amber-600" : "text-slate-500"}>{score}/100</span></div>
      <div className="h-2 bg-white/10 rounded-full mt-2 overflow-hidden" role="progressbar" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100} aria-label={`${label} : ${score} sur 100`}>
        <div className={`h-2 rounded-full transition-all duration-500 ${score >= 70 ? "bg-sky-500" : score >= 40 ? "bg-amber-500" : "bg-slate-400"}`} style={{ width: score + "%" }} />
      </div>
      {reasons && reasons.length > 0 && <ul className="text-xs text-slate-600 mt-2 space-y-0.5">{reasons.map(r => <li key={r}>• {r}</li>)}</ul>}
    </div>
  );
}

export function ApplicationTracker({ status }: { status: string }) {
  const steps = ["Candidature envoyée", "En attente de décision", status === "acceptée" ? "Acceptée — collaboration active" : status === "refusée" ? "Refusée" : status === "retirée" ? "Retirée" : "Décision"];
  const reached = status === "en attente" ? 2 : 3;
  const bad = status === "refusée" || status === "retirée";
  return (
    <ol className="flex items-start gap-0 mt-4" aria-label={"Suivi de candidature : " + status}>
      {steps.map((label, i) => {
        const done = i < reached; const last = i === steps.length - 1;
        return (
          <li key={label} className="flex items-start flex-1 last:flex-none min-w-0">
            <span className="flex flex-col items-center text-center w-16 sm:w-20">
              <span aria-hidden="true" className={`w-6 h-6 rounded-full grid place-items-center text-xs font-bold shrink-0 ${done ? (bad && last ? "bg-red-500 text-white" : "bg-[#38BDF8] text-[#0B1220]") : "bg-white/10 text-slate-400"}`}>{done ? "✓" : i + 1}</span>
              <span className={`text-[11px] mt-1.5 leading-tight ${done ? "font-bold text-slate-200" : "text-slate-500"}`}>{label}</span>
            </span>
            {!last && <span aria-hidden="true" className={`h-0.5 flex-1 mt-3 rounded ${i < reached - 1 ? "bg-sky-500" : "bg-white/10"}`} />}
          </li>
        );
      })}
    </ol>
  );
}

/** En-tête de section standard (light paper; `dark` kept for call-site compat) */
export function SectionHead({ eyebrow, title, sub, action, id }: { eyebrow?: string; title: string; sub?: string; action?: React.ReactNode; dark?: boolean; id?: string }) {
  return (
    <div className="flex flex-wrap justify-between items-end gap-4">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 id={id} className="text-[length:var(--text-title)] font-bold mt-2 leading-tight text-slate-900">{title}</h2>
        {sub && <p className="text-slate-600 mt-2 leading-relaxed">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

/** Télécharge un CSV côté client (exports entreprise) */
export function downloadCSV(filename: string, rows: string[][]) {
  const esc = (v: string) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = rows.map(r => r.map(esc).join(";")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function fmtDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}
export function fmtClock(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}
