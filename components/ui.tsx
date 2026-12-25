"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, ChevronDown, Home, LayoutDashboard, LogOut, MapPin, Menu, MessageCircle, MessageSquare, Search, Settings, Users, X, BadgeCheck, Eye, Clock, Bookmark, BookmarkCheck, ArrowRight } from "lucide-react";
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
  const auth = async (path: string, payload: Record<string, unknown>): Promise<string> => {
    const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return d.error ?? "Une erreur est survenue.";
    if (d.users) setDb(d);
    return "";
  };
  return { db, act, auth, setDb, error, retry: load };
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

/* ---------- Toast ---------- */
export function Toast({ msg, kind }: { msg: string; kind: "ok" | "err" }) {
  if (!msg) return null;
  return (
    <div role={kind === "err" ? "alert" : "status"} className={`anim-toast fixed bottom-20 md:bottom-5 left-1/2 -translate-x-1/2 z-[60] max-w-[calc(100vw-2rem)] rounded-2xl px-5 py-3.5 text-sm font-semibold shadow-2xl flex items-center gap-2.5 ${kind === "err" ? "bg-red-600 text-white" : "bg-[#0A1128] text-white"}`}>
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
  // Les liens secondaires n'apparaissent qu'à partir de xl pour éviter tout débordement à 1024 px.
  const links: [string, string, string?][] = [["/", "nav.home", "hidden xl:inline-flex"], ["/missions", "nav.missions"], ["/agents", "nav.agents"], ["/entreprises", "nav.companies"], ["/comment-ca-marche", "nav.howItWorks", "hidden xl:inline-flex"], ["/tarifs", "nav.pricing"]];
  const active = (h: string) => h === "/" ? path === "/" : path.startsWith(h);
  const unreadNotif = db?.notifications.filter(n => !n.read).length ?? 0;
  const unreadMsg = me ? db?.messages.filter(m => m.toId === me.id && !m.read).length ?? 0 : 0;

  // Ferme les menus à chaque navigation
  useEffect(() => { setOpen(false); setUserMenu(false); }, [path]);
  // Ombre légère dès que la page défile
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // Échap ferme le menu mobile
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setUserMenu(false); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
    <header className={`sticky top-0 z-40 border-b border-slate-200/80 transition-shadow ${scrolled ? "bg-white/95 shadow-[0_10px_30px_-24px_rgba(10,17,40,.5)]" : "glass"}`}>
      <div className="container-x h-16 sm:h-[68px] flex items-center gap-1.5 sm:gap-3">
        <Link href="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0" aria-label="Sellink — Accueil">
          <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] grid place-items-center text-white font-extrabold text-base sm:text-lg shadow-lg shadow-blue-500/30">S</span>
          <span className="font-extrabold text-lg sm:text-[1.35rem] tracking-tight text-[#0A1128]">Sell<span className="text-[#2563EB]">ink</span></span>
        </Link>
        <nav aria-label="Navigation principale" className="hidden lg:flex items-center gap-0.5 xl:gap-1 ms-2 xl:ms-4 shrink-0 text-[0.9rem] xl:text-[0.92rem] font-semibold text-slate-600">
          {links.map(([h, k, extra]) => (
            <Link key={h} href={h} aria-current={active(h) ? "page" : undefined}
              className={`px-2 xl:px-3 py-2 rounded-xl whitespace-nowrap transition ${extra ?? ""} ${active(h) ? "text-[#2563EB] bg-blue-50" : "hover:text-[#2563EB] hover:bg-slate-50"}`}>
              {t(loc, k as never)}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-1 sm:gap-2 min-w-0">
          <select aria-label="Langue" value={loc} onChange={e => set(e.target.value as Locale)} className="border border-slate-200 rounded-xl px-1.5 sm:px-2 py-2 text-xs sm:text-sm font-semibold bg-white hover:border-[#2563EB] cursor-pointer max-w-[4.6rem] sm:max-w-none">
            <option value="fr">FR</option><option value="en">EN</option><option value="ar">عربي</option>
          </select>
          {me ? (
            <>
              <Link href="/messages" aria-label={`Messages${unreadMsg ? `, ${unreadMsg} non lu(s)` : ""}`} className="relative hidden sm:grid w-10 h-10 place-items-center rounded-xl border border-slate-200 bg-white hover:border-[#2563EB] hover:text-[#2563EB] transition">
                <MessageSquare size={18} />
                {unreadMsg > 0 && <span className="absolute -top-1.5 -end-1.5 bg-red-600 text-white text-[11px] font-bold rounded-full min-w-5 h-5 grid place-items-center px-1">{unreadMsg}</span>}
              </Link>
              <Link href="/dashboard#notifications" aria-label={`Notifications${unreadNotif ? `, ${unreadNotif} non lue(s)` : ""}`} className="relative hidden sm:grid w-10 h-10 place-items-center rounded-xl border border-slate-200 bg-white hover:border-[#2563EB] hover:text-[#2563EB] transition">
                <Bell size={18} />
                {unreadNotif > 0 && <span className="absolute -top-1.5 -end-1.5 bg-red-600 text-white text-[11px] font-bold rounded-full min-w-5 h-5 grid place-items-center px-1">{unreadNotif}</span>}
              </Link>
              <div className="relative">
                <button onClick={() => setUserMenu(v => !v)} aria-expanded={userMenu} aria-haspopup="menu" aria-label="Menu du compte" className="flex items-center gap-1.5 sm:gap-2 rounded-xl border border-slate-200 bg-white ps-1 pe-1.5 sm:ps-1.5 sm:pe-2.5 py-1.5 hover:border-[#2563EB] transition">
                  <Avatar name={me.name} size={28} />
                  <span className="hidden md:block text-sm font-bold max-w-28 truncate">{me.name.split("—")[0].trim()}</span>
                  <ChevronDown size={15} className="text-slate-500 hidden sm:block" />
                </button>
                {userMenu && (
                  <div role="menu" aria-label="Compte" className="absolute end-0 mt-2 w-[min(15rem,calc(100vw-2rem))] card p-2 shadow-2xl anim-fade-up z-50">
                    <p className="px-3 py-2 text-xs font-bold uppercase tracking-wide text-slate-500">{me.role === "company" ? "Espace entreprise" : "Espace agent"}</p>
                    {([["/dashboard", "Tableau de bord", LayoutDashboard], ["/paiement", "Paiements et commissions", BadgeCheck], ["/messages", "Messages", MessageSquare], ["/parametres", "Profil et paramètres", Settings]] as const).map(([h, label, Icon]) => (
                      <Link key={h + label} href={h} role="menuitem" onClick={() => setUserMenu(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-50 hover:text-[#2563EB]"><Icon size={16} />{label}</Link>
                    ))}
                    <button role="menuitem" onClick={async () => { await auth("/api/auth/logout", {}); location.href = "/"; }} className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50"><LogOut size={16} />Se déconnecter</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/connexion" className="btn btn-ghost !py-2.5 !px-3 text-sm hidden xl:inline-flex">{t(loc, "nav.login" as never)}</Link>
              <Link href="/inscription" className="btn btn-p !py-2.5 !px-3 sm:!px-4 text-sm">
                <span className="sm:hidden">S'inscrire</span><span className="hidden sm:inline">{t(loc, "nav.signup" as never)}</span>
              </Link>
            </>
          )}
          <button className="xl:hidden w-9 h-9 sm:w-10 sm:h-10 grid place-items-center rounded-xl border border-slate-200 bg-white shrink-0" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} onClick={() => setOpen(!open)}>{open ? <X size={19} /> : <Menu size={19} />}</button>
        </div>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="Navigation mobile" className="xl:hidden border-t border-slate-100 bg-white px-4 pt-3 pb-5 flex flex-col gap-0.5 text-[0.95rem] font-semibold max-h-[calc(100dvh-4rem)] overflow-y-auto anim-fade-up">
          {me && (
            <>
              <p className="text-xs font-extrabold text-slate-500 uppercase tracking-wider mt-1 mb-1">{me.role === "company" ? "Espace entreprise" : "Espace agent"}</p>
              {([["/dashboard", "Tableau de bord"], ["/paiement", "Paiements et commissions"], ["/dashboard#paiements", "Mes ventes et factures"], ["/messages", "Messages"], ["/parametres", "Profil et paramètres"] ] as const).map(([h, label]) => (
                <Link key={h + label} href={h} onClick={() => setOpen(false)} className="py-2.5 px-2 rounded-xl text-[#2563EB] hover:bg-blue-50">{label}</Link>
              ))}
              <button onClick={async () => { await auth("/api/auth/logout", {}); location.href = "/"; }} className="py-2.5 px-2 rounded-xl text-left text-red-600">Se déconnecter</button>
              <p className="text-xs font-extrabold text-slate-500 uppercase tracking-wider mt-3 mb-1">Plateforme</p>
            </>
          )}
          {links.map(([h, k]) => (
            <Link key={h} href={h} onClick={() => setOpen(false)} aria-current={active(h) ? "page" : undefined} className={`py-2.5 px-2 rounded-xl ${active(h) ? "text-[#2563EB] bg-blue-50" : ""}`}>{t(loc, k as never)}</Link>
          ))}
          {!me && <Link href="/paiement" onClick={() => setOpen(false)} className="py-2.5 px-2 rounded-xl">Paiement & commissions</Link>}
          <Link href="/aide" onClick={() => setOpen(false)} className="py-2.5 px-2 rounded-xl">Centre d'aide</Link>
          {!me && <Link href="/connexion" onClick={() => setOpen(false)} className="btn btn-o mt-3">Se connecter</Link>}
          {!me && <Link href="/inscription" onClick={() => setOpen(false)} className="btn btn-p mt-2">Créer un compte gratuit</Link>}
        </nav>
      )}
    </header>
    {/* Barre d'onglets mobile : accès rapide aux pages clés + assistant */}
    <nav aria-label="Accès rapides" className="mobile-tabbar md:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 bg-white/95 backdrop-blur border-t border-slate-200">
      {([["/", "Accueil", Home], ["/missions", "Missions", Search], ["/agents", "Agents", Users], [me ? "/dashboard" : "/connexion", me ? "Espace" : "Compte", LayoutDashboard]] as const).map(([h, label, Icon]) => {
        const on = active(h);
        return (
          <Link key={h} href={h} aria-current={on ? "page" : undefined} className={`flex flex-col items-center justify-center gap-0.5 py-2.5 min-h-[3.5rem] text-[11px] font-bold ${on ? "text-[#2563EB]" : "text-slate-500"}`}>
            <Icon size={20} aria-hidden="true" />{label}
          </Link>
        );
      })}
      <button type="button" onClick={() => window.dispatchEvent(new Event("sellink:chat"))} className="flex flex-col items-center justify-center gap-0.5 py-2.5 min-h-[3.5rem] text-[11px] font-bold text-slate-500 hover:text-[#2563EB] transition" aria-label="Ouvrir l'assistant Sellink">
        <MessageCircle size={20} aria-hidden="true" />Assistant
      </button>
    </nav>
    </>
  );
}

/* ---------- Footer ---------- */
export function Footer() {
  const col = "flex flex-col gap-2.5 min-w-0";
  const h = "font-extrabold text-white mb-1.5 text-[0.95rem]";
  const linkCls = "hover:text-white transition break-safe w-fit max-w-full";
  return (
    <footer className="bg-[#0A1128] text-slate-400 mt-0 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
      <div className="container-x pt-12 pb-10 sm:py-14 grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-5 lg:gap-10 text-sm">
        <div className="col-span-2 lg:col-span-2 min-w-0">
          <p className="flex items-center gap-2.5"><span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] grid place-items-center text-white font-extrabold text-lg">S</span><span className="font-extrabold text-white text-xl">Sell<span className="text-[#60A5FA]">ink</span></span></p>
          <p className="mt-3 font-bold text-white text-base">Vendez plus. Recrutez zéro.</p>
          <p className="mt-2 leading-relaxed max-w-sm">La marketplace commerciale du Maroc : inscription gratuite, publication gratuite, commission de 10% seulement après une vente confirmée (7% commercial, 3% Sellink).</p>
          <div className="flex flex-wrap gap-2 mt-5 text-xs font-bold">
            <span className="bg-white/10 rounded-full px-3 py-1.5">Maroc · MAD</span>
            <span className="bg-white/10 rounded-full px-3 py-1.5">Casablanca GMT+1</span>
            <span className="bg-white/10 rounded-full px-3 py-1.5">FR · EN · عربي (RTL)</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-4 mt-5 text-sm font-semibold">
            <a href="mailto:nacreddinehasba@gmail.com" className="break-all hover:text-white transition">nacreddinehasba@gmail.com</a>
            <a href="https://wa.me/212600324491" target="_blank" rel="noopener noreferrer" className="text-[#34D399] hover:text-[#6EE7B7] transition">WhatsApp : 0600 324491</a>
          </div>
        </div>
        <nav className={col} aria-label="Plateforme"><p className={h}>Plateforme</p>
          <Link className={linkCls} href="/">Accueil</Link><Link className={linkCls} href="/missions">Missions</Link>
          <Link className={linkCls} href="/agents">Agents commerciaux</Link><Link className={linkCls} href="/entreprises">Entreprises</Link>
          <Link className={linkCls} href="/comment-ca-marche">Comment ça marche</Link><Link className={linkCls} href="/tarifs">Tarifs</Link><Link className={linkCls} href="/paiement">Paiement & commissions</Link>
        </nav>
        <nav className={col} aria-label="Sellink"><p className={h}>Sellink</p>
          <Link className={linkCls} href="/a-propos">À propos</Link><Link className={linkCls} href="/faq">FAQ</Link>
          <Link className={linkCls} href="/aide">Centre d'aide</Link><Link className={linkCls} href="/contact">Contact</Link>
          <Link className={linkCls} href="/inscription">Créer un compte</Link>
          <Link className={linkCls} href="/connexion">Se connecter</Link>
          <Link className={linkCls} href="/statut">État du service</Link>
        </nav>
        <nav className={col} aria-label="Légal"><p className={h}>Légal</p>
          <Link className={linkCls} href="/conditions">Conditions d'utilisation</Link><Link className={linkCls} href="/confidentialite">Confidentialité</Link>
          <Link className={linkCls} href="/mentions-legales">Mentions légales</Link><Link className={linkCls} href="/cookies">Cookies</Link><Link className={linkCls} href="/remboursement">Annulation et remboursement</Link>
        </nav>
      </div>
      <div className="border-t border-white/10"><div className="container-x py-5 flex flex-col sm:flex-row gap-2 sm:gap-3 sm:justify-between text-xs text-slate-400">
        <p>© {new Date().getFullYear()} Sellink — Marketplace commerciale du Maroc.</p>
        <p>Inscription gratuite · Commission après vente confirmée · Sans séquestre promis</p>
      </div></div>
    </footer>
  );
}

export function Demo() { return <span className="badge badge-amber">démo</span>; }
export function Verified() { return <span className="badge badge-green"><BadgeCheck size={13} />vérifié</span>; }

export function MissionCard({ m, showViews = false }: { m: Mission; showViews?: boolean }) {
  return (
    <article className="card card-hover p-5 flex flex-col group">
      <div className="flex gap-2 items-center flex-wrap text-xs text-slate-500">
        <span className="badge badge-blue">{m.sector}</span>
        <span className="inline-flex items-center gap-1 font-semibold"><MapPin size={13} />{m.city}</span>
        {m.mode && <span className="font-semibold">· {m.mode}</span>}
        {m.demo && <Demo />}
        <span className={`badge ${m.status === "publiée" || !m.status ? "badge-green" : "badge-gray"} ms-auto`}>{m.status ?? "publiée"}</span>
      </div>
      <h3 className="font-bold text-[1.05rem] mt-2.5 leading-snug group-hover:text-[#2563EB] transition">{m.title}</h3>
      <p className="text-sm text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">{m.description}</p>
      <p className="text-sm font-extrabold text-[#2563EB] mt-3">{m.commission}</p>
      <p className="text-xs text-slate-500 mt-1">{m.companyName} · {timeAgo(m.createdAt)}</p>
      {showViews && typeof m.views === "number" && <p className="text-xs font-semibold text-slate-500 mt-1.5 inline-flex items-center gap-1"><Eye size={13} />{m.views} vue{m.views > 1 ? "s" : ""}</p>}
      <div className="flex gap-2 mt-4 pt-1 mt-auto">
        <Link href={`/missions/${m.id}`} className="btn btn-o !py-2 text-sm flex-1">Voir la mission</Link>
        <Link href={`/missions/${m.id}`} className="btn btn-p !py-2 text-sm flex-1">Postuler</Link>
      </div>
    </article>
  );
}

export function UserCard({ u }: { u: User }) {
  const href = u.role === "company" ? `/entreprises/${u.id}` : `/agents/${u.id}`;
  return (
    <Link href={href} className="card card-hover p-5 block group">
      <div className="flex items-center gap-3">
        <Avatar name={u.name} size={46} />
        <div className="min-w-0"><h3 className="font-bold leading-tight truncate group-hover:text-[#2563EB] transition">{u.name}</h3><p className="text-xs text-slate-500 mt-0.5">{u.sector} · {u.city}</p></div>
        <span className="ms-auto flex gap-1.5 shrink-0">{u.demo && <Demo />}{u.verificationStatus === "verified" && <Verified />}</span>
      </div>
      <p className="text-sm text-slate-600 mt-3 line-clamp-2 leading-relaxed">{u.bio}</p>
      {u.skills && <p className="text-xs mt-2.5 text-slate-500 font-medium line-clamp-1">{u.skills}</p>}
      <p className="text-sm font-bold text-[#2563EB] mt-3 inline-flex items-center gap-1 group-hover:gap-2 transition-all">Voir le profil <ArrowRight size={14} /></p>
    </Link>
  );
}

export function Empty({ text, cta, href }: { text: string; cta?: string; href?: string }) {
  return (
    <div className="card p-10 text-center">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 grid place-items-center text-[#2563EB]"><Search size={24} /></div>
      <p className="text-slate-600 mt-4 max-w-md mx-auto leading-relaxed">{text}</p>
      {cta && href && <Link href={href} className="btn btn-p mt-5">{cta}</Link>}
    </div>
  );
}

export function Pager({ page, pages, setPage }: { page: number; pages: number; setPage: (n: number) => void }) {
  if (pages <= 1) return null;
  return (
    <div className="flex gap-2 items-center justify-center mt-8">
      <button className="btn btn-o !py-2 text-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Précédent</button>
      <span className="text-sm font-semibold text-slate-500 px-2">Page {page} / {pages}</span>
      <button className="btn btn-o !py-2 text-sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Suivant →</button>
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
    <div className="mt-4 bg-slate-50 border border-slate-100 rounded-2xl p-3.5">
      <div className="flex justify-between text-xs font-extrabold"><span>{label}</span><span className={score >= 70 ? "text-emerald-600" : score >= 40 ? "text-amber-600" : "text-slate-500"}>{score}/100</span></div>
      <div className="h-2 bg-slate-200 rounded-full mt-2 overflow-hidden" role="progressbar" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100} aria-label={`${label} : ${score} sur 100`}>
        <div className={`h-2 rounded-full transition-all duration-500 ${score >= 70 ? "bg-emerald-500" : score >= 40 ? "bg-amber-500" : "bg-slate-400"}`} style={{ width: score + "%" }} />
      </div>
      {reasons && reasons.length > 0 && <ul className="text-xs text-slate-600 mt-2 space-y-0.5">{reasons.map(r => <li key={r}>• {r}</li>)}</ul>}
    </div>
  );
}

export function AgentCard({ u, score, reasons, saved, onToggleSaved }: { u: User; score?: number; reasons?: string[]; saved?: boolean; onToggleSaved?: () => void }) {
  return (
    <article className="card card-hover p-5 flex flex-col group">
      <div className="flex items-center gap-3">
        <Avatar name={u.name} size={48} />
        <div className="min-w-0">
          <h3 className="font-bold leading-tight truncate group-hover:text-[#2563EB] transition">{u.name}</h3>
          <p className="text-xs text-slate-500 mt-0.5 truncate">{u.title || "Agent commercial indépendant"}</p>
        </div>
        <span className="ms-auto flex gap-1.5 shrink-0">{u.demo && <Demo />}{u.verificationStatus === "verified" && <Verified />}</span>
      </div>
      <p className="text-sm text-slate-600 mt-3 line-clamp-2 leading-relaxed">{u.bio}</p>
      <dl className="text-xs text-slate-600 mt-3 space-y-1.5">
        <div className="flex flex-wrap gap-x-3"><span><span className="font-bold text-slate-700">Ville :</span> {u.city}</span><span><span className="font-bold text-slate-700">Secteur :</span> {u.sector}</span></div>
        {u.experience && <p><span className="font-bold text-slate-700">Expérience :</span> {u.experience}</p>}
        {u.languages && <p><span className="font-bold text-slate-700">Langues :</span> {u.languages}</p>}
        {u.availability && <p><span className="font-bold text-slate-700">Disponibilité :</span> <span className="text-emerald-700 font-bold">{u.availability}</span></p>}
      </dl>
      {u.skills && <div className="flex flex-wrap gap-1.5 mt-3">{u.skills.split(",").map(x => <span key={x} className="text-[11px] font-bold bg-blue-50 text-[#1D4ED8] rounded-full px-2.5 py-1">{x.trim()}</span>)}</div>}
      {typeof score === "number" && <MatchBar score={score} reasons={reasons} label="Correspondance (démo)" />}
      <div className="flex gap-2 mt-4 pt-1 mt-auto">
        <Link href={`/agents/${u.id}`} className="btn btn-p !py-2 text-sm flex-1">Voir le profil</Link>
        <Link href={`/messages?to=${u.id}`} className="btn btn-o !py-2 text-sm">Message</Link>
        {onToggleSaved && (
          <button onClick={onToggleSaved} aria-pressed={saved} aria-label={saved ? "Retirer des favoris" : "Sauvegarder"} className={`w-10 grid place-items-center rounded-xl border transition ${saved ? "bg-blue-600 border-blue-600 text-white" : "border-slate-200 hover:border-[#2563EB] hover:text-[#2563EB]"}`}>
            {saved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
          </button>
        )}
      </div>
    </article>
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
              <span aria-hidden="true" className={`w-6 h-6 rounded-full grid place-items-center text-xs font-bold shrink-0 ${done ? (bad && last ? "bg-red-500 text-white" : "bg-emerald-500 text-white") : "bg-slate-200 text-slate-500"}`}>{done ? "✓" : i + 1}</span>
              <span className={`text-[11px] mt-1.5 leading-tight ${done ? "font-bold text-slate-700" : "text-slate-500"}`}>{label}</span>
            </span>
            {!last && <span aria-hidden="true" className={`h-0.5 flex-1 mt-3 rounded ${i < reached - 1 ? "bg-emerald-500" : "bg-slate-200"}`} />}
          </li>
        );
      })}
    </ol>
  );
}

/** En-tête de section standard */
export function SectionHead({ eyebrow, title, sub, action }: { eyebrow?: string; title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap justify-between items-end gap-4">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="text-2xl sm:text-[2rem] font-extrabold mt-2 leading-tight">{title}</h2>
        {sub && <p className="text-slate-500 mt-2 leading-relaxed">{sub}</p>}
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
export function ClockIcon() { return <Clock size={13} className="inline -mt-0.5" />; }
