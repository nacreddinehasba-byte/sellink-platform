"use client";
import { commission } from "@/lib/commission";
import { t } from "@/lib/i18n";
import { moneyPhase, canReturn } from "@/lib/money";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useDB, useLocale, Empty, MissionCard, UserCard, Skeleton, StatusBadge, ApplicationTracker, Toast, Avatar, MatchBar, downloadCSV, fmtMAD, fmtDate } from "@/components/ui";
import { matchScore, MATCH_CRITERIA } from "@/lib/match";
import { profileCompletion, profileMissing, SECTORS, MOROCCAN_CITIES } from "@/lib/store";
import { ProspectKanban } from "@/components/prospects";
import { repTrust, companyTrust } from "@/lib/trust";
import "@/components/dashboard.css";
import { Bell, PlusCircle, Briefcase, Users, Search, TrendingUp, Wallet, MessageSquare, Download, Copy, Eye, CheckCircle2, Circle, ArrowRight, FileText, ShieldCheck, LayoutDashboard, Compass, Settings, LifeBuoy, PackageCheck } from "lucide-react";
import { KanboBoard, type KanboColumn } from "@/components/kanbo";
import { V22Hero, V22Calendar, V22Members, V22Notifications, V22FocusImpact } from "@/components/dashboard-v22";

const TEMPLATES = [
  { name: "Vente terrain", mode: "Terrain" as const, title: "Vendre [produit] aux boutiques — [ville]", description: "Mission de prospection terrain : présenter le produit, ouvrir des points de vente et assurer le suivi. Commission après vente confirmée (commission partagée).", hint: "Idéal pour distribution et retail." },
  { name: "Prospection B2B", mode: "Hybride" as const, title: "Développer un portefeuille B2B — [secteur]", description: "Identifier et qualifier des prospects B2B, prendre rendez-vous et accompagner la négociation. Commission après vente confirmée (commission partagée).", hint: "Idéal pour services aux entreprises." },
  { name: "Vente à distance", mode: "À distance" as const, title: "Vendre [produit] à distance — [ville]", description: "Vente par téléphone et digital : prospection, présentation, closing et suivi client. Commission après vente confirmée (commission partagée).", hint: "Idéal pour e-commerce et télévente." },
];

/* Suivi visuel d'une vente : Déclarée → Confirmée → Paiement déclaré → Payée.
   État dérivé uniquement des statuts réels de la vente. */
function SaleTimeline({ status, paymentStatus }: { status: string; paymentStatus: string }) {
  const paid = paymentStatus === "payée";
  const payDeclared = paid || paymentStatus === "paiement déclaré";
  const confirmed = status === "confirmée" || payDeclared;
  const blocked = status === "litige" || status === "refusée";
  const steps = [
    { label: "Déclarée", done: true },
    { label: "Confirmée", done: confirmed },
    { label: "Paiement déclaré", done: payDeclared },
    { label: "Payée", done: paid },
  ];
  const current = blocked ? -1 : steps.findIndex(s => !s.done);
  return (
    <ol className="db-timeline db-timeline-sm mt-4" aria-label={`Suivi de la vente : ${status}, paiement ${paymentStatus}`}>
      {steps.map((s, i) => (
        <li key={s.label} className={`db-step ${s.done ? "is-done" : i === current ? "is-current" : ""}`} aria-current={i === current ? "step" : undefined}>
          <span className="db-step-dot" aria-hidden="true">{s.done ? "✓" : i + 1}</span>
          <p className="db-step-title">{s.label}</p>
        </li>
      ))}
    </ol>
  );
}

export default function Page() {
  const { db, act } = useDB();
  const { loc } = useLocale();
  const tr = (k: Parameters<typeof t>[1]) => t(loc, k);
  const [f, setF] = useState({ title: "", sector: "", city: "Casablanca", description: "", commissionPayer: "entreprise", mode: "Terrain", kitText: "", kitLinks: "", kitChecklist: "", territoryCity: "", territorySector: "", territoryDays: 0 });
  const [sale, setSale] = useState<{ missionId: string; amount: string; clientRef: string; evidence: string; doc: { id: string; name: string } | null }>({ missionId: "", amount: "", clientRef: "", evidence: "", doc: null });
  const [docBusy, setDocBusy] = useState(false);
  const [docErr, setDocErr] = useState("");
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [pipeFilter, setPipeFilter] = useState<"toutes" | "en attente" | "acceptée" | "refusée">("toutes");
  const [pipeQuery, setPipeQuery] = useState("");
  const [simAmount, setSimAmount] = useState(10000);
  const [busy, setBusy] = useState(false);

  const me = db?.users.find(u => u.id === db.session);
  const myMissions = useMemo(() => db && me ? db.missions.filter(m => m.companyId === me.id) : [], [db, me?.id]);
  const received = useMemo(() => db && me ? db.applications.filter(a => myMissions.some(m => m.id === a.missionId)) : [], [db, me?.id, myMissions]);
  const mine = useMemo(() => db && me ? db.applications.filter(a => a.repId === me.id) : [], [db, me?.id]);
  const accepted = useMemo(() => mine.filter(a => a.status === "acceptée"), [mine]);

  const loggedOut = !!db && !me;
  useEffect(() => {
    if (loggedOut) location.replace("/connexion?next=" + encodeURIComponent("/dashboard" + location.hash));
  }, [loggedOut]);
  if (!db) return <div className="db-shell"><Skeleton /></div>;
  if (!me) return <div className="db-shell"><div className="max-w-md mx-auto px-4 py-14"><h1 className="text-2xl font-extrabold text-center mb-5">{tr("dash.title")}</h1><Empty text={tr("dash.loginToSee")} cta={tr("auth.login")} href="/connexion?next=%2Fdashboard" /></div></div>;

  // Dépôt réel de la preuve (PDF/JPG/PNG ≤ 5 Mo) avant déclaration de vente.
  const uploadProof = async (file: File) => {
    setDocErr(""); setDocBusy(true);
    try {
      const fd = new FormData(); fd.append("file", file);
      const r = await fetch("/api/documents", { method: "POST", body: fd });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setDocErr(d.error ?? "Envoi impossible."); return; }
      setSale(v => ({ ...v, doc: d.document }));
    } catch { setDocErr("Envoi impossible : vérifiez votre connexion."); }
    finally { setDocBusy(false); }
  };

  const run = async (type: string, payload: Record<string, unknown> = {}, done = "") => {
    setBusy(true);
    const x = await act(type, payload);
    setBusy(false);
    if (x) { setErr(x); setOk(""); return false; }
    setErr(""); setOk(done); return true;
  };

  const savedUsers = db.users.filter(u => db.saved.includes(u.id));
  const unread = db.messages.filter(m => m.toId === me.id && !m.read).length;
  const confirmed = db.sales.filter(s => s.status === "confirmée");
  const payDue = confirmed.filter(s => s.paymentStatus === "à payer");
  const payDeclared = db.sales.filter(s => s.paymentStatus === "paiement déclaré");
  const payDone = db.sales.filter(s => s.paymentStatus === "payée");
  const myShare = (s: typeof db.sales[number]) => me.role === "company" ? s.commissionTotal : s.repShare;
  const deadline = (s: typeof db.sales[number]) => new Date(new Date(s.confirmedAt ?? s.createdAt).getTime() + 15 * 864e5).toISOString().slice(0, 10);
  const isCompany = me.role === "company";

  const nextActions: { label: string; href: string }[] = [];
  if (profileCompletion(me) < 100) nextActions.push({ label: `Compléter votre profil (${profileCompletion(me)}%)`, href: "/parametres" });
  if (isCompany && myMissions.length === 0) nextActions.push({ label: "Publier votre première mission (gratuit)", href: "#publier" });
  if (isCompany && received.some(a => a.status === "en attente")) nextActions.push({ label: "Répondre aux candidatures en attente", href: "#candidatures" });
  if (isCompany && db.sales.some(x => x.status === "déclarée")) nextActions.push({ label: "Confirmer ou refuser les ventes déclarées (7 jours)", href: "#ventes" });
  if (isCompany && payDue.length) nextActions.push({ label: "Payer les commissions confirmées sous 15 jours", href: "#paiements" });
  if (!isCompany && mine.length === 0) nextActions.push({ label: "Postuler à votre première mission", href: "/missions" });
  if (!isCompany && accepted.length && db.sales.length === 0) nextActions.push({ label: "Déclarer votre première vente avec preuve", href: "#vente" });
  if (!isCompany && payDeclared.length) nextActions.push({ label: "Confirmer la réception du paiement déclaré", href: "#paiements" });
  if (unread > 0) nextActions.push({ label: "Lire vos messages non lus", href: "/messages" });

  const checklist = isCompany
    ? [["Profil complété", profileCompletion(me) >= 80], ["Première mission publiée", myMissions.length > 0], ["Candidature reçue", received.length > 0], ["Vente confirmée", confirmed.length > 0], ["Commission payée", payDone.length > 0]] as [string, boolean][]
    : [["Profil complété", profileCompletion(me) >= 80], ["Première candidature", mine.length > 0], ["Candidature acceptée", accepted.length > 0], ["Vente déclarée", db.sales.length > 0], ["Commission reçue", payDone.length > 0]] as [string, boolean][];
  const recommended = !isCompany ? db.missions.filter(m => (m.status ?? "publiée") === "publiée" && !mine.some(a => a.missionId === m.id && a.status !== "retirée")).map(m => ({ m, ...matchScore(me, m) })).filter(x => x.score > 0).sort((x, y) => y.score - x.score).slice(0, 3) : [];

  /* --- Analytics entreprise --- */
  const totalViews = myMissions.reduce((s, m) => s + (m.views ?? 0), 0);
  const pendingApps = received.filter(a => a.status === "en attente").length;
  const acceptedApps = received.filter(a => a.status === "acceptée").length;
  const responseRate = received.length ? Math.round((received.filter(a => a.status !== "en attente").length / received.length) * 100) : 0;
  const revenue = confirmed.reduce((s, x) => s + x.amount, 0);
  const commissionsDue = payDue.reduce((s, x) => s + x.commissionTotal, 0);
  const funnel = [
    { label: "Missions publiées", value: myMissions.length, color: "bg-[#1D4ED8]" },
    { label: "Candidatures reçues", value: received.length, color: "bg-[#2563EB]" },
    { label: "Candidatures acceptées", value: acceptedApps, color: "bg-sky-500" },
    { label: "Ventes confirmées", value: confirmed.length, color: "bg-blue-500" },
    { label: "Commissions payées", value: payDone.length, color: "bg-sky-500" },
  ];
  const funnelMax = Math.max(1, ...funnel.map(x => x.value));
  const perMission = myMissions.map(m => {
    const apps = received.filter(a => a.missionId === m.id);
    const acc = apps.filter(a => a.status === "acceptée").length;
    const sales = db.sales.filter(s => s.missionId === m.id && s.status === "confirmée");
    return { m, apps: apps.length, pending: apps.filter(a => a.status === "en attente").length, acc, sales: sales.length, revenue: sales.reduce((s, x) => s + x.amount, 0), views: m.views ?? 0 };
  });
  const pipeline = received
    .filter(a => pipeFilter === "toutes" || a.status === pipeFilter)
    .filter(a => !pipeQuery || (a.repName + " " + (db.missions.find(m => m.id === a.missionId)?.title ?? "")).toLowerCase().includes(pipeQuery.toLowerCase()))
    .map(a => {
      const m = db.missions.find(x => x.id === a.missionId);
      const rep = db.users.find(u => u.id === a.repId);
      const ms = m && rep ? matchScore(rep, m) : { score: 0, reasons: [] as string[] };
      return { a, m, rep, ...ms };
    })
    .sort((x, y) => (x.a.status === "en attente" ? 0 : 1) - (y.a.status === "en attente" ? 0 : 1) || y.score - x.score);

  const exportApps = () => downloadCSV("sellink-candidatures.csv", [
    ["Mission", "Commercial", "Statut", "Date", "Expérience", "Compétences", "Message"],
    ...received.map(a => [db.missions.find(m => m.id === a.missionId)?.title ?? "", a.repName, a.status, a.createdAt.slice(0, 10), a.experience ?? "", a.skills ?? "", a.message]),
  ]);
  const exportSales = () => downloadCSV("sellink-ventes.csv", [
    ["Mission", "Commercial", "Client", "Montant (MAD)", "Statut", "Paiement", "Commission", "Part du commercial", "Part Sellink"],
    ...db.sales.map(s => [s.missionTitle, s.repName, s.clientRef, String(s.amount), s.status, s.paymentStatus, String(s.commissionTotal), String(s.repShare), String(s.platformShare)]),
  ]);

  /* --- Dashboard V22 : données réelles du compte (démo étiquetée) --- */
  const navItems = [
    { href: "#apercu", label: "Aperçu", icon: LayoutDashboard },
    { href: "#notifications", label: "Alertes", icon: Bell, count: db.notifications.filter(n => !n.read).length },
    ...(isCompany
      ? [{ href: "#publier", label: "Publier", icon: PlusCircle },
         { href: "#mes-missions", label: "Missions", icon: Briefcase },
         { href: "#candidatures", label: "Candidats", icon: Users, count: pendingApps },
         { href: "/agents", label: "Agents", icon: Compass }]
      : [{ href: "#candidatures", label: "Candidatures", icon: Briefcase },
         { href: "#prospects", label: "Prospects", icon: TrendingUp },
         { href: "#vente", label: "Vente", icon: PlusCircle },
         { href: "/missions", label: "Missions", icon: Compass }]),
    { href: "#ventes", label: "Ventes", icon: PackageCheck },
    { href: "#paiements", label: "Paiements", icon: Wallet },
    { href: "/messages", label: "Messages", icon: MessageSquare, count: unread },
    { href: "/parametres", label: "Profil", icon: Settings },
    { href: "/aide-technique", label: "Aide", icon: LifeBuoy },
    ...(db.admin ? [{ href: "/admin", label: "Admin", icon: ShieldCheck }] : []),
  ];
  const teamMembers = (isCompany
    ? [...new Map(received.map(a => [a.repId, a])).values()].map(a => {
        const u = db.users.find(x => x.id === a.repId);
        return { id: a.repId, name: a.repName, demo: u?.demo, href: u ? `/agents/${u.id}` : undefined,
          sub: `${a.status === "acceptée" ? "Agent sélectionné" : "Candidature " + a.status}${u ? ` · ${u.city} · ${u.sector}` : ""}` };
      })
    : [...new Map(accepted.map(a => [a.missionId, a])).values()].map(a => {
        const m = db.missions.find(x => x.id === a.missionId);
        const u = m ? db.users.find(x => x.id === m.companyId) : undefined;
        return { id: a.missionId, name: m?.companyName ?? "Entreprise", demo: u?.demo ?? m?.demo,
          href: m ? `/missions/${m.id}` : undefined, sub: `Mission acceptée · ${m?.city ?? ""} · ${m?.sector ?? ""}` };
      })
  ).slice(0, 6);
  const calendarEvents = [
    ...db.sales.flatMap(x => [
      ...(x.confirmDeadline && x.status === "déclarée" ? [{ date: x.confirmDeadline, label: `Confirmer : ${x.missionTitle}` }] : []),
      ...(x.transferDeadline && x.status === "confirmée" && x.paymentStatus === "à payer" ? [{ date: x.transferDeadline, label: `Paiement dû : ${x.missionTitle}` }] : []),
      ...(x.returnDeadline && x.status === "confirmée" && !x.returnedAt ? [{ date: x.returnDeadline, label: `Fin retour client : ${x.missionTitle}` }] : []),
    ]),
    ...(!isCompany ? (db.prospects ?? []).filter(x => x.relanceAt).map(x => ({ date: x.relanceAt as string, label: `Relance prospect : ${x.name}` })) : []),
  ];
  const focusPct = Math.round((checklist.filter(([, done]) => done).length / checklist.length) * 100);
  const impact = isCompany
    ? [{ label: "Missions", value: myMissions.length }, { label: "Candidatures", value: received.length },
       { label: "Ventes conf.", value: confirmed.length }, { label: "Payées", value: payDone.length }]
    : [{ label: "Candidatures", value: mine.length }, { label: "Acceptées", value: accepted.length },
       { label: "Ventes conf.", value: confirmed.length }, { label: "Payées", value: payDone.length }];

  return (
    <div className="db-shell v22"><div className="container-x py-6 lg:py-8 v22-layout">
      <Toast msg={ok || err} kind={err ? "err" : "ok"} />
      {/* Sidebar V22 : rail d'icônes fin */}
      <aside className="v22-rail" aria-label="Sections du tableau de bord">
        <span className="v22-rail-avatar"><Avatar name={me.name} size={44} /></span>
        <nav className="contents" aria-label="Navigation du tableau de bord">
          {navItems.map(({ href, label, icon: Icon, count }) => (
            <Link key={href + label} href={href} className="v22-rail-link" aria-label={label} title={label}>
              <Icon size={20} aria-hidden="true" />
              <span>{label}</span>
              {!!count && <span className="v22-rail-count" aria-label={`${count} en attente`}>{count}</span>}
            </Link>
          ))}
        </nav>
      </aside>

      <div id="apercu" className="v22-main scroll-mt-24">
        {/* En-tête */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-extrabold">Bonjour, {me.name.split("—")[0].trim()}</h1>
            <p className="text-slate-500 mt-1">{isCompany ? "Compte entreprise" : "Compte commercial"} · {me.city} · {me.sector}</p>
          </div>
          <div className="ms-auto flex flex-wrap gap-2">
            {isCompany && <button onClick={exportApps} className="btn btn-o !py-2 text-sm"><Download size={15} /> Candidatures CSV</button>}
            <button onClick={exportSales} className="btn btn-o !py-2 text-sm"><Download size={15} /> Ventes CSV</button>
          </div>
        </div>

        <V22Hero
          eyebrow={isCompany ? "Espace entreprise · Dashboard V22" : "Espace commercial · Dashboard V22"}
          badge={me.demo ? "Compte démo" : "Données réelles"}
          title={isCompany ? "Vos missions, vos agents, vos ventes — en un coup d'œil." : "Vos missions, vos ventes, vos commissions — en clair."}
          subtitle={isCompany
            ? `${myMissions.length} mission(s) publiée(s) · ${pendingApps} candidature(s) en attente · ${confirmed.length} vente(s) confirmée(s). Commission seulement après vente confirmée.`
            : `${mine.length} candidature(s) · ${accepted.length} acceptée(s) · ${confirmed.length} vente(s) confirmée(s). Vous êtes payé après confirmation de la vente.`}
          ctaLabel={isCompany ? "Publier une mission" : accepted.length ? "Déclarer une vente" : "Découvrir des missions"}
          ctaHref={isCompany ? "#publier" : accepted.length ? "#vente" : "/missions"}
          secondaryLabel={isCompany ? "Trouver le bon agent" : "Simulateur de revenu"}
          secondaryHref={isCompany ? "/agents" : "/simulateur"}
        />

        <KanboBoard
          eyebrow="Board Kanbo"
          title={isCompany ? "Votre activité, organisée en colonnes" : "Votre parcours, organisé en colonnes"}
          sub="Glissez une candidature en attente vers Acceptée ou Refusée — ou utilisez les boutons. Les ventes avancent toutes seules quand elles sont confirmées et payées."
          workload={[
            { label: "À traiter", value: isCompany ? pendingApps : mine.filter(a => a.status === "en attente").length, pct: Math.min(100, (isCompany ? pendingApps : mine.length) * 20) },
            { label: "En cours", value: isCompany ? acceptedApps : accepted.length, pct: Math.min(100, (isCompany ? acceptedApps : accepted.length) * 20) },
            { label: "Ventes conf.", value: confirmed.length, pct: Math.min(100, confirmed.length * 20) },
            { label: "Payées", value: payDone.length, pct: confirmed.length ? Math.round(payDone.length / confirmed.length * 100) : 0 },
          ]}
          pile={nextActions.map(a => a.label)}
          hint="Astuce : survolez la pile pour déplier vos prochaines actions."
          onMove={(id, _from, to) => { if (to === "acceptée" || to === "refusée") void run("decideApplication", { id, status: to }, to === "acceptée" ? "Candidature acceptée. Le commercial peut déclarer des ventes." : "Candidature refusée."); }}
          columns={((): KanboColumn[] => {
            const appCard = (a: typeof received[number]) => {
              const m = db.missions.find(x => x.id === a.missionId);
              return { id: a.id, title: isCompany ? a.repName : (m?.title ?? "Mission"),
                sub: isCompany ? (m?.title ?? "") : `${m?.companyName ?? ""} · ${m?.city ?? ""}`,
                tags: [{ label: a.status }, ...(m ? [{ label: m.city }] : [])],
                href: isCompany ? `/agents/${a.repId}` : (m ? `/missions/${m.id}` : undefined),
                draggable: isCompany && a.status === "en attente",
                moves: isCompany && a.status === "en attente" ? [{ label: "✓ Accepter", to: "acceptée" }, { label: "✕ Refuser", to: "refusée" }] : undefined };
            };
            const saleCard = (x: typeof db.sales[number]) => ({ id: "sale-" + x.id, title: x.missionTitle,
              sub: `${x.repName} · ${fmtMAD(x.amount)}`, tags: [{ label: x.status }, { label: x.paymentStatus, gold: x.paymentStatus === "payée" }] });
            const apps = isCompany ? received : mine;
            return [
              { key: "en attente", label: "À traiter", color: "#f5c542", empty: "Rien en attente. Tout est traité.", cards: apps.filter(a => a.status === "en attente").slice(0, 8).map(appCard) },
              { key: "acceptée", label: "En cours", color: "#38bdf8", empty: isCompany ? "Acceptez une candidature pour la voir ici." : "Postulez à une mission pour commencer.", cards: apps.filter(a => a.status === "acceptée").slice(0, 8).map(appCard) },
              { key: "ventes", label: "Ventes", color: "#8b5cf6", empty: "Aucune vente déclarée pour le moment.", cards: db.sales.filter(x => x.status !== "confirmée" || x.paymentStatus !== "payée").slice(0, 8).map(saleCard) },
              { key: "payées", label: "Payées", color: "#34d399", empty: "Les commissions payées apparaîtront ici.", cards: payDone.slice(0, 8).map(saleCard) },
            ];
          })()}
        />
        <div className="card p-5 mt-5 max-w-xl">
          <div className="flex justify-between text-sm font-bold"><span>{tr("dash.profileComplete")}</span><span className="text-[#38BDF8]">{profileCompletion(me)}%</span></div>
          <div className="h-2.5 bg-slate-100 rounded-full mt-2.5 overflow-hidden"><div className="h-2.5 bg-gradient-to-r from-sky-500 to-blue-400 rounded-full transition-all duration-500" style={{ width: profileCompletion(me) + "%" }} /></div>
          {profileMissing(me).length > 0 && <p className="text-sm text-slate-500 mt-2.5">Manquant : <b className="text-slate-700">{profileMissing(me).join(", ")}</b></p>}
          <div className="flex flex-wrap gap-2 mt-3">
            <Link href="/parametres" className="btn btn-o !py-2 text-sm">Compléter mon profil <ArrowRight size={14} /></Link>
            <Link href="/facture/mensuelle" className="btn btn-o !py-2 text-sm"><FileText size={14} /> Facture mensuelle</Link>
            {!isCompany && <Link href={`/certificat/${me.id}`} className="btn btn-o !py-2 text-sm"><ShieldCheck size={14} /> Mon certificat vérifiable</Link>}
            <Link href="/simulateur" className="btn btn-o !py-2 text-sm">Simulateur revenu / coût</Link>
          </div>
        </div>
        {me.demo && <p className="card p-4 mt-4 !bg-amber-50 !border-amber-200 text-sm font-bold text-amber-800 flex gap-2"><ShieldCheck size={18} className="shrink-0" />{tr("dash.demoBanner")}</p>}

        {(() => { const tr2 = isCompany ? companyTrust(db.sales, me.id) : repTrust(db.sales, me.id); return (
          <p className="card p-4 mt-4 text-sm font-semibold text-slate-600 flex flex-wrap gap-x-4 gap-y-1" aria-label="Score de confiance basé sur vos ventes réelles">
            <span className="font-extrabold text-slate-800">Confiance (données réelles)</span>
            {"label" in tr2 && tr2.label === "nouveau"
              ? <span>Nouveau sur Sellink — votre score apparaîtra après votre première vente confirmée.</span>
              : <><span>{tr2.confirmed} vente(s) confirmée(s)</span>
                {"confirmationRate" in tr2 && tr2.confirmationRate !== null && <span>Taux de confirmation : {tr2.confirmationRate} %</span>}
                <span>Délai moyen de paiement : {tr2.avgPaymentDays !== null ? `${tr2.avgPaymentDays} jour(s)` : "pas encore de paiement confirmé"}</span>
                {"paysOnTime" in tr2 && tr2.paysOnTime && <span className="badge badge-green">Paie à temps (≤ 15 j)</span>}</>}
          </p> ); })()}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <section className="card p-5" aria-label="Prochaines actions">
            <h2 className="font-extrabold flex items-center gap-2"><TrendingUp size={18} className="text-[#38BDF8]" />{tr("dash.nextActions")}</h2>
            {nextActions.length ? nextActions.map(a => <Link key={a.label} href={a.href} className="flex items-center gap-2 mt-2.5 text-sm font-bold text-[#38BDF8] hover:underline"><ArrowRight size={14} className="shrink-0" />{a.label}</Link>)
              : <p className="text-sm text-slate-500 mt-2.5">Tout est à jour. Parcourez {isCompany ? "les agents" : "les missions"} pour la suite.</p>}
          </section>
          <section className="card p-5" aria-label="Parcours de démarrage">
            <h2 className="font-extrabold">Votre parcours Sellink</h2>
            <ol className="mt-3 space-y-2 text-sm">
              {checklist.map(([label, done]) => (
                <li key={label} className={`flex items-center gap-2.5 ${done ? "text-sky-700 font-bold" : "text-slate-500"}`}>
                  {done ? <CheckCircle2 size={17} className="shrink-0" /> : <Circle size={17} className="shrink-0" />}{label}
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-6">
          {[
            { icon: Briefcase, label: isCompany ? "Missions publiées" : "Candidatures", value: String(isCompany ? myMissions.length : mine.length), sub: isCompany ? `${myMissions.filter(m => (m.status ?? "publiée") === "publiée").length} active(s)` : `${accepted.length} acceptée(s)`, tint: "bg-blue-50 text-[#38BDF8]" },
            { icon: Users, label: isCompany ? "Candidatures reçues" : "Messages non lus", value: String(isCompany ? received.length : unread), sub: isCompany ? `${pendingApps} en attente` : "Ouvrez vos messages", tint: "bg-sky-50 text-sky-600" },
            { icon: Eye, label: "Vues des missions", value: String(isCompany ? totalViews : db.missions.filter(m => db.savedMissions.includes(m.id)).length), sub: isCompany ? "Sur vos missions" : "Missions sauvegardées", tint: "bg-violet-50 text-violet-600" },
            { icon: Wallet, label: isCompany ? "Commissions dues" : "Commissions gagnées ", value: fmtMAD(confirmed.reduce((s, x) => s + (isCompany ? x.commissionTotal : x.repShare), 0)), sub: `${confirmed.length} vente(s) confirmée(s)`, tint: "bg-amber-50 text-amber-600" },
          ].map(({ icon: Icon, label, value, sub, tint }) => (
            <div key={label} className="card card-hover v22-stat p-5">
              <span className={`w-10 h-10 rounded-2xl grid place-items-center ${tint}`}><Icon size={19} /></span>
              <p className="text-sm text-slate-500 font-semibold mt-3">{label}</p>
              <p className="text-2xl font-extrabold mt-1 truncate">{value}</p>
              <p className="text-xs text-slate-500 font-semibold mt-0.5">{sub}</p>
            </div>
          ))}
        </div>

        {/* V22 : calendrier · notifications · équipe · focus/impact */}
        <div className="v22-grid">
          <V22Calendar title="Calendrier & échéances" events={calendarEvents}
            note="Aucune échéance à venir. Les délais de confirmation (7 jours), de paiement (15 jours) et de retour client apparaîtront ici." />
          <div id="notifications" className="scroll-mt-24 min-w-0">
            <V22Notifications title={tr("dash.notifications")}
              items={db.notifications.map(n => ({ id: n.id, text: n.text, link: n.link, read: n.read, at: n.at }))}
              empty={tr("dash.noNotifications")}
              action={db.notifications.some(n => !n.read)
                ? <button className="btn btn-o !py-2 text-sm" onClick={() => run("markNotificationsRead")}>{tr("dash.markAllRead")}</button>
                : undefined} />
          </div>
          <V22Members title={isCompany ? "Équipe & candidats" : "Entreprises partenaires"} members={teamMembers}
            empty={isCompany ? "Aucun candidat pour le moment. Publiez une mission ou invitez des agents." : "Aucune mission acceptée pour le moment. Postulez pour rejoindre une équipe de vente."}
            ctaLabel={isCompany ? "Trouver le bon agent" : "Voir les missions"} ctaHref={isCompany ? "/agents" : "/missions"} />
          <V22FocusImpact focusPct={focusPct} focusLabel="Parcours Sellink complété" impact={impact}
            note={me.demo ? "Compte démo : ces chiffres illustrent le tableau de bord, ils ne sont pas de vraies ventes." : "Chiffres calculés depuis vos données réelles : missions, candidatures, ventes confirmées et paiements reçus."} />
        </div>

        {/* Analytics entreprise */}
        {isCompany && (
          <section className="card p-6 mt-8" aria-labelledby="analytics-h">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <h2 id="analytics-h" className="font-extrabold text-xl flex items-center gap-2"><TrendingUp size={20} className="text-[#38BDF8]" />Pilotage de vos missions</h2>
              <span className="badge badge-blue">Taux de réponse : {responseRate} %</span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
              <div>
                <h3 className="font-bold text-sm uppercase tracking-wide text-slate-500">Entonnoir de conversion</h3>
                <div className="space-y-3 mt-4">
                  {funnel.map(x => (
                    <div key={x.label}>
                      <div className="flex justify-between text-sm font-semibold"><span>{x.label}</span><span>{x.value}</span></div>
                      <div className="h-3 bg-slate-100 rounded-full mt-1.5 overflow-hidden"><div className={`h-3 rounded-full ${x.color} transition-all duration-500`} style={{ width: Math.max(4, Math.round((x.value / funnelMax) * 100)) + "%" }} /></div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-500 mt-4">CA généré (ventes confirmées) : <b className="text-slate-700">{fmtMAD(revenue)}</b> · Commissions à payer : <b className="text-slate-700">{fmtMAD(commissionsDue)}</b></p>
              </div>
              <div>
                <h3 className="font-bold text-sm uppercase tracking-wide text-slate-500">Performance par mission</h3>
                <div className="table-wrap mt-3">
                  <table className="table-sellink min-w-[520px]">
                    <thead><tr><th>Mission</th><th>Vues</th><th>Candidatures</th><th>Acceptées</th><th>Ventes</th><th>CA</th></tr></thead>
                    <tbody>
                      {perMission.map(({ m, apps, acc, sales, revenue: rev, views }) => (
                        <tr key={m.id}>
                          <td><Link href={`/missions/${m.id}`} className="font-bold text-[#38BDF8] hover:underline line-clamp-1 max-w-44">{m.title}</Link><span className="text-xs text-slate-500">{m.city} · {m.sector}</span></td>
                          <td>{views}</td><td>{apps}</td><td>{acc}</td><td>{sales}</td><td className="font-bold">{fmtMAD(rev)}</td>
                        </tr>
                      ))}
                      {perMission.length === 0 && <tr><td colSpan={6} className="text-slate-500">Aucune mission pour le moment.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>
        )}

        {!isCompany && <ProspectKanban prospects={db.prospects ?? []} act={act} />}
        {/* Publier (entreprise) */}
        {isCompany && (
          <>
            <section id="publier" className="card p-6 mt-8">
              <h2 className="font-extrabold text-xl flex items-center gap-2"><PlusCircle size={20} className="text-[#38BDF8]" />{tr("dash.publishMission")}</h2>
              <div className="flex flex-wrap gap-2 mt-4" aria-label="Modèles de mission">
                {TEMPLATES.map(tp => (
                  <button key={tp.name} type="button" title={tp.hint} onClick={() => setF(p => ({ ...p, title: tp.title, description: tp.description, mode: tp.mode }))} className="chip-toggle">{tp.name}</button>
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 mt-5">
                <form className="grid grid-cols-1 sm:grid-cols-2 gap-4" onSubmit={async e => {
                  e.preventDefault();
                  if (await run("publishMission", f, "Mission publiée. Les commerciaux de la ville/secteur sont alertés.")) setF({ title: "", sector: "", city: "Casablanca", description: "", commissionPayer: "entreprise", mode: "Terrain", kitText: "", kitLinks: "", kitChecklist: "", territoryCity: "", territorySector: "", territoryDays: 0 });
                }}>
                  <div className="sm:col-span-2"><label>Titre<input required className="input mt-1.5" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="Ex. Vendre une crème aux boutiques — Casablanca" /></label></div>
                  <div><label>Secteur
                    <select required className="input mt-1.5" value={f.sector} onChange={e => setF({ ...f, sector: e.target.value })}>
                      <option value="">Choisir…</option>{SECTORS.map(s => <option key={s}>{s}</option>)}
                    </select></label></div>
                  <div><label>Ville
                    <select required className="input mt-1.5" value={f.city} onChange={e => setF({ ...f, city: e.target.value })}>
                      {MOROCCAN_CITIES.map(c => <option key={c}>{c}</option>)}
                    </select></label></div>
                  <div className="sm:col-span-2"><label>Description<textarea required rows={4} className="input mt-1.5" value={f.description} onChange={e => setF({ ...f, description: e.target.value })} placeholder="Produit, client cible, zone, objectifs, conditions…" /></label>
                    <p className="hint">{f.description.length}/3000 caractères. Soyez précis : les agents postulent mieux avec des conditions claires.</p></div>
                  <div><label>Qui paie la commission ?<select className="input mt-1.5" value={f.commissionPayer} onChange={e => setF({ ...f, commissionPayer: e.target.value })}>
                    <option value="entreprise">L'entreprise (la commission : commission partagée)</option>
                    <option value="partagée">Partagée selon contrat (détail dans la description)</option></select></label></div>
                  <div><label>Mode de travail<select className="input mt-1.5" value={f.mode} onChange={e => setF({ ...f, mode: e.target.value })}><option>Terrain</option><option>À distance</option><option>Hybride</option></select></label></div>
                  <details className="sm:col-span-2 rounded-2xl border border-slate-200 p-4">
                    <summary className="font-bold cursor-pointer min-h-11 flex items-center">Kit de vente + territoire protégé (optionnel, recommandé)</summary>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                      <div className="sm:col-span-2"><label>Argumentaire / script de vente<textarea rows={3} className="input mt-1.5" value={f.kitText} onChange={e => setF({ ...f, kitText: e.target.value })} placeholder="Produit, prix, marge, objections fréquentes, réponses…" /></label></div>
                      <div className="sm:col-span-2"><label>Liens utiles (catalogue, photos — un par ligne)<textarea rows={2} className="input mt-1.5" value={f.kitLinks} onChange={e => setF({ ...f, kitLinks: e.target.value })} placeholder="Catalogue : https://…" /></label></div>
                      <div className="sm:col-span-2"><label>Checklist onboarding (une étape par ligne, à cocher avant candidature)<textarea rows={3} className="input mt-1.5" value={f.kitChecklist} onChange={e => setF({ ...f, kitChecklist: e.target.value })} placeholder={"Lire l'argumentaire\nConnaître les prix\nPréparer 5 cibles"} /></label></div>
                      <div><label>Territoire protégé — ville<input className="input mt-1.5" value={f.territoryCity} onChange={e => setF({ ...f, territoryCity: e.target.value })} placeholder="Ex. Casablanca" /></label></div>
                      <div><label>Territoire — secteur<input className="input mt-1.5" value={f.territorySector} onChange={e => setF({ ...f, territorySector: e.target.value })} placeholder="Ex. Cosmétiques" /></label></div>
                      <div><label>Durée de protection (jours)<input type="number" min="0" max="730" className="input mt-1.5" value={f.territoryDays} onChange={e => setF({ ...f, territoryDays: Number(e.target.value) })} /></label>
                      <p className="hint">0 = pas de territoire protégé. Affiché sur la mission.</p></div>
                    </div>
                  </details>
                  <div className="sm:col-span-2 flex flex-wrap gap-3 items-center">
                    <button className="btn btn-p" disabled={busy}>{busy ? "Publication…" : "Publier la mission"}</button>
                    <span className="text-xs font-bold text-slate-500">Gratuit · visible immédiatement</span>
                  </div>
                </form>
                {/* Aperçu en direct */}
                <div aria-label="Aperçu de la mission">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">Aperçu en direct</p>
                  <div className="card card-hover p-5 !rounded-3xl">
                    <div className="flex gap-2 items-center flex-wrap text-xs text-slate-500"><span className="badge badge-blue">{f.sector || "Secteur"}</span><span className="font-semibold">{f.city}</span><span>· {f.mode}</span><span className="badge badge-green ms-auto">publiée</span></div>
                    <h3 className="font-bold mt-2.5 leading-snug">{f.title || "Votre titre de mission"}</h3>
                    <p className="text-sm text-slate-600 mt-1.5 line-clamp-3">{f.description || "Votre description apparaîtra ici…"}</p>
                    <p className="text-sm font-extrabold text-[#38BDF8] mt-3">Après vente confirmée</p>
                    <p className="text-xs text-slate-500 mt-1">{me.name} · à l'instant</p>
                  </div>
                  <div className="card p-4 mt-3">
                    <label htmlFor="sim" className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Simulateur commission</label>
                    <div className="flex items-center gap-2 mt-2"><input id="sim" type="number" min="0" step="100" value={simAmount} onChange={e => setSimAmount(Number(e.target.value))} className="input !py-2 text-sm font-bold" /><span className="text-sm font-bold text-slate-500">MAD</span></div>
                    <p className="text-sm mt-2.5">Part de l'agent : <b className="text-sky-600">{fmtMAD(commission(simAmount).rep)}</b> · Part Sellink : <b>{fmtMAD(commission(simAmount).platform)}</b></p>
                  </div>
                </div>
              </div>
            </section>

            <h2 id="mes-missions" className="font-extrabold text-xl mt-10 flex items-center gap-2"><Briefcase size={20} className="text-[#38BDF8]" />{tr("dash.myMissions")}</h2>
            <div className="space-y-3 mt-4">
              {myMissions.map(m => {
                const stats = perMission.find(x => x.m.id === m.id);
                return (
                  <div key={m.id} className="card card-hover p-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="min-w-0">
                        <p className="font-bold truncate">{m.title}</p>
                        <p className="text-sm text-slate-500">{m.city} · {m.sector} · {m.mode}</p>
                      </div>
                      <span className="ms-auto"><StatusBadge status={m.status ?? "publiée"} /></span>
                    </div>
                    {stats && <div className="flex flex-wrap gap-x-5 gap-y-1 mt-3 text-xs font-bold text-slate-500">
                      <span className="inline-flex items-center gap-1"><Eye size={13} />{stats.views} vues</span>
                      <span>{stats.apps} candidature(s)</span><span>{stats.pending} en attente</span><span>{stats.acc} acceptée(s)</span><span>{stats.sales} vente(s) · {fmtMAD(stats.revenue)}</span>
                    </div>}
                    <div className="flex gap-2 mt-4 flex-wrap">
                      <Link href={`/missions/${m.id}`} className="btn btn-o !py-2 text-sm">Voir</Link>
                      <button className="btn btn-o !py-2 text-sm" onClick={() => run("duplicateMission", { id: m.id }, "Mission dupliquée. Modifiez-la avant de la republier si besoin.")}><Copy size={14} /> Dupliquer</button>
                      {(m.status ?? "publiée") === "publiée"
                        ? <><button className="btn btn-o !py-2 text-sm" onClick={() => run("missionStatus", { id: m.id, status: "en pause" }, "Mission en pause.")}>Mettre en pause</button>
                          <button className="btn btn-o !py-2 text-sm" onClick={() => run("missionStatus", { id: m.id, status: "fermée" }, "Mission fermée.")}>Fermer</button></>
                        : <button className="btn btn-p !py-2 text-sm" onClick={() => run("missionStatus", { id: m.id, status: "publiée" }, "Mission rouverte.")}>Rouvrir</button>}
                    </div>
                  </div>
                );
              })}
              {myMissions.length === 0 && <div className="mt-4"><Empty text="Aucune mission publiée. Publiez la première ci-dessus — c'est gratuit." /></div>}
            </div>

            <h2 id="candidatures" className="font-extrabold text-xl mt-10 flex items-center gap-2"><Users size={20} className="text-[#38BDF8]" />{tr("dash.receivedApps")}</h2>
            <div className="flex flex-wrap gap-2 mt-4 items-center">
              {(["toutes", "en attente", "acceptée", "refusée"] as const).map(x => (
                <button key={x} onClick={() => setPipeFilter(x)} aria-pressed={pipeFilter === x} className={`chip-toggle capitalize ${pipeFilter === x ? "!bg-[#1D4ED8] !text-white !border-[#38BDF8]" : ""}`}>{x === "toutes" ? "Toutes" : x}</button>
              ))}
              <span className="relative ms-auto min-w-52 flex-1 sm:flex-none">
                <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input value={pipeQuery} onChange={e => setPipeQuery(e.target.value)} placeholder="Rechercher un candidat…" aria-label="Rechercher un candidat" className="input !ps-9 !py-2 text-sm" />
              </span>
              <button onClick={exportApps} className="btn btn-o !py-2 text-sm"><Download size={14} /> CSV</button>
            </div>
            <p className="text-xs text-slate-500 mt-2">{MATCH_CRITERIA}</p>
            <div className="space-y-3 mt-4">
              {pipeline.map(({ a, m, rep, score, reasons }) => (
                <div key={a.id} className="card card-hover p-5">
                  <div className="flex flex-wrap items-center gap-3">
                    {rep ? <Avatar name={rep.name} size={42} /> : <Avatar name={a.repName} size={42} />}
                    <div className="min-w-0">
                      <p className="font-bold">{a.repName}</p>
                      <p className="text-sm text-slate-500">{m?.title}{rep ? ` · ${rep.city} · ${rep.sector}` : ""}</p>
                    </div>
                    <span className="ms-auto"><StatusBadge status={a.status} /></span>
                  </div>
                  <ApplicationTracker status={a.status} />
                  <p className="mt-3 text-sm leading-relaxed">{a.message}</p>
                  {a.experience && <p className="text-sm text-slate-600 mt-1.5"><b>Expérience :</b> {a.experience}</p>}
                  {a.skills && <p className="text-sm text-slate-600"><b>Compétences :</b> {a.skills}</p>}
                  <p className="text-xs text-slate-500 mt-1.5">Reçue le {fmtDate(a.createdAt)}</p>
                  {rep && <MatchBar score={score} reasons={reasons} label="Correspondance avec cette mission" />}
                  <div className="flex gap-2 mt-4 flex-wrap">
                    {a.status === "en attente" && <>
                      <button className="btn btn-p !py-2 text-sm" onClick={() => run("decideApplication", { id: a.id, status: "acceptée" }, "Candidature acceptée. Le commercial peut déclarer des ventes.")}>Accepter</button>
                      <button className="btn btn-o !py-2 text-sm" onClick={() => run("decideApplication", { id: a.id, status: "refusée" }, "Candidature refusée.")}>Refuser</button>
                    </>}
                    <Link href={`/messages?to=${a.repId}`} className="btn btn-o !py-2 text-sm"><MessageSquare size={14} /> Message</Link>
                    {rep && <Link href={`/agents/${rep.id}`} className="btn btn-o !py-2 text-sm">Voir le profil</Link>}
                  </div>
                </div>
              ))}
              {pipeline.length === 0 && <Empty text="Aucune candidature pour ces critères. Publiez une mission ou invitez des agents directement." cta="Trouver le bon agent" href="/agents" />}
            </div>
          </>
        )}

        {/* Agents sélectionnés (entreprise) : candidatures acceptées, données réelles */}
        {isCompany && received.some(a => a.status === "acceptée") && (
          <>
            <h2 className="font-extrabold text-xl mt-10 flex items-center gap-2"><Users size={20} className="text-[#38BDF8]" />Agents sélectionnés</h2>
            <p className="text-sm text-slate-500 mt-1.5">Commerciaux dont vous avez accepté la candidature : ils peuvent déclarer des ventes sur vos missions.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
              {db.users.filter(u => received.some(a => a.status === "acceptée" && a.repId === u.id)).map(u => <UserCard key={u.id} u={u} />)}
            </div>
          </>
        )}

        {/* Rep */}
        {!isCompany && (
          <>
            <h2 id="candidatures" className="font-extrabold text-xl mt-10">{tr("dash.myApps")}</h2>
            <div className="space-y-3 mt-4">
              {mine.map(a => {
                const m = db.missions.find(x => x.id === a.missionId);
                return (
                  <div key={a.id} className="card card-hover p-5">
                    <p className="font-bold">{m?.title}</p><p className="text-sm text-slate-500">{m?.companyName}</p>
                    <div className="mt-2"><StatusBadge status={a.status} /></div><ApplicationTracker status={a.status} />
                    {a.status === "en attente" && <button className="btn btn-o !py-2 text-sm mt-4" onClick={() => run("withdrawApplication", { id: a.id }, "Candidature retirée.")}>Retirer ma candidature</button>}
                  </div>
                );
              })}
              {mine.length === 0 && <Empty text="Aucune candidature. Parcourez les missions et postulez." cta="Voir les missions" href="/missions" />}
            </div>
            <h2 className="font-extrabold text-xl mt-10">{tr("dash.recommended")}</h2>
            <p className="text-sm text-slate-500 mt-1.5">{MATCH_CRITERIA}</p>
            {recommended.length > 0 ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
              {recommended.map(({ m, score, reasons }) => <div key={m.id} className="space-y-2"><MissionCard m={m} /><div className="card p-4"><MatchBar score={score} reasons={reasons} label="Correspondance (démo)" /></div></div>)}
            </div> : <div className="mt-4"><Empty text="Aucune recommandation pour le moment. Complétez votre profil (secteur, ville, compétences, langues) ou parcourez toutes les missions." cta="Voir les missions" href="/missions" /></div>}
            <section id="vente" className="card p-6 mt-8">
              <h2 className="font-extrabold text-xl">{tr("dash.declareSale")}</h2>
              <p className="text-sm text-slate-500 mt-1.5">Après une candidature acceptée. L'entreprise confirme, puis la commission est calculée : partagée entre vous et Sellink.</p>
              {accepted.length === 0 ? <p className="text-sm mt-3">Aucune mission acceptée pour le moment.</p> :
                <form className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4" onSubmit={async e => {
                  e.preventDefault();
                  if (await run("declareSale", { missionId: sale.missionId || accepted[0].missionId, amount: Number(sale.amount), clientRef: sale.clientRef, evidence: sale.evidence, ...(sale.doc ? { documentId: sale.doc.id } : {}) }, "Vente déclarée. L'entreprise doit la confirmer.")) { setSale({ missionId: "", amount: "", clientRef: "", evidence: "", doc: null }); setDocErr(""); }
                }}>
                  <div><label>Mission<select className="input mt-1.5" value={sale.missionId} onChange={e => setSale({ ...sale, missionId: e.target.value })}>{accepted.map(a => <option key={a.id} value={a.missionId}>{db.missions.find(m => m.id === a.missionId)?.title}</option>)}</select></label></div>
                  <div><label>Montant de la vente (MAD)<input required type="number" min="1" step="0.01" className="input mt-1.5" value={sale.amount} onChange={e => setSale({ ...sale, amount: e.target.value })} /></label></div>
                  <div><label>Référence client<input required className="input mt-1.5" value={sale.clientRef} onChange={e => setSale({ ...sale, clientRef: e.target.value })} placeholder="Nom boutique, n° facture…" /></label></div>
                  <div><label>Preuve / détail<input required className="input mt-1.5" value={sale.evidence} onChange={e => setSale({ ...sale, evidence: e.target.value })} placeholder="Facture, bon de livraison…" /></label></div>
                  <div className="sm:col-span-2">
                    <label htmlFor="proof-file">Pièce jointe (PDF, JPG ou PNG — 5 Mo max, recommandé)</label>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3">
                      <input id="proof-file" type="file" accept=".pdf,.jpg,.jpeg,.png" disabled={docBusy}
                        onChange={e => { const f = e.target.files?.[0]; if (f) void uploadProof(f); }}
                        className="block w-full max-w-xs text-sm file:me-3 file:rounded-xl file:border-0 file:bg-[#1D4ED8] file:px-3.5 file:py-2 file:text-sm file:font-bold file:text-white hover:file:bg-[#1D4ED8] cursor-pointer" />
                      {docBusy && <span className="text-sm font-semibold text-slate-500">Envoi sécurisé…</span>}
                      {sale.doc && <span className="badge badge-green max-w-full truncate">✓ {sale.doc.name}</span>}
                      {sale.doc && <button type="button" onClick={() => setSale(v => ({ ...v, doc: null }))} className="text-xs font-bold text-slate-500 hover:text-red-600">Retirer</button>}
                    </div>
                    {docErr && <p className="text-sm font-semibold text-red-600 mt-1" role="alert">{docErr}</p>}
                    <p className="hint">Le fichier est stocké côté serveur et visible uniquement par vous, l'entreprise concernée et l'administration.</p>
                  </div>
                  <button className="btn btn-p" disabled={busy}>{busy ? "Envoi…" : "Déclarer la vente"}</button>
                </form>}
            </section>
          </>
        )}

        {/* Ventes */}
        <h2 id="ventes" className="font-extrabold text-xl mt-10 scroll-mt-24">{tr("dash.salesCommissions")}</h2>
        {db.sales.length > 0 && (
          <div className="card p-6 mt-4">
            <h3 className="font-bold">Montants des ventes déclarées</h3>
            <div className="flex items-end gap-2 h-36 mt-5" role="img" aria-label="Graphique des montants de ventes">
              {db.sales.slice(0, 12).map(s => (
                <div key={s.id} className="flex-1 min-w-7 flex flex-col items-center gap-1.5">
                  <span className="text-[11px] font-extrabold">{fmtMAD(s.amount)}</span>
                  <div className={`w-full max-w-10 rounded-t-xl ${s.status === "confirmée" ? "bg-sky-500" : s.status === "litige" ? "bg-red-400" : "bg-[#1D4ED8]"}`} style={{ height: Math.max(10, Math.round(s.amount / Math.max(...db.sales.map(x => x.amount)) * 100)) + "px" }} />
                  <span className="text-[10px] text-slate-500 font-semibold">{s.createdAt.slice(5, 10)}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-500 mt-3">Vert : confirmée · orange : déclarée · rouge : litige. Commissions estimées tant que la vente n'est pas confirmée ; payées seulement après confirmation de réception.</p>
          </div>
        )}
        <div className="space-y-3 mt-4">
          {db.sales.map(s => (
            <div key={s.id} className="card card-hover p-5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-bold">{s.missionTitle}</p>
                <span className="ms-auto flex gap-1.5"><StatusBadge status={s.status} /><StatusBadge status={s.paymentStatus} /></span>
              </div>
              <p className="text-sm text-slate-500 mt-1">{s.repName} · Client : {s.clientRef} · {fmtDate(s.createdAt)}</p>
              <p className="text-xs font-bold text-slate-500 mt-1 flex flex-wrap items-center gap-2">
                {s.ref && <span>Référence de virement : <code className="bg-slate-100 rounded px-1.5 py-0.5">{s.ref}</code></span>}
                <Link href={`/facture/${s.id}`} className="underline hover:text-[#38BDF8]">Reçu imprimable</Link>
              </p>
              <p className="mt-2.5 text-sm">Vente : <b>{fmtMAD(s.amount)}</b></p>
              <p className="text-sm">Commission : <b>{fmtMAD(s.commissionTotal)}</b> — part du commercial : {fmtMAD(s.repShare)} · Part Sellink : {fmtMAD(s.platformShare)} · Payeur : {s.commissionPayer}</p>
              <p className="text-xs font-semibold text-slate-500 mt-1 flex flex-wrap gap-x-3 gap-y-1">
                {s.status === "déclarée" && s.confirmDeadline && <span>{tr("sale.confirmBy")} {fmtDate(s.confirmDeadline)}</span>}
                {s.status === "confirmée" && s.transferDeadline && <span>{tr("sale.transferBy")} {fmtDate(s.transferDeadline)}</span>}
                {s.status === "confirmée" && s.returnDeadline && !s.returnedAt && <span>{tr("sale.returnBy")} {fmtDate(s.returnDeadline)}</span>}
                {s.vatAmount !== undefined && <span>{tr("sale.vat")} : {fmtMAD(s.vatAmount)}</span>}
                {s.totalDue !== undefined && <span>{tr("sale.totalDue")} : <b>{fmtMAD(s.totalDue)}</b></span>}
                {moneyPhase(s) === "transfer-overdue" && <span className="text-red-600 font-bold">{tr("sale.transferOverdue")}</span>}
                {moneyPhase(s) === "confirmation-overdue" && <span className="text-red-600 font-bold">{tr("sale.confirmOverdue")}</span>}
                {s.returnedAt && <span className="text-red-600 font-bold">{tr("sale.returned")}</span>}
              </p>
              <SaleTimeline status={s.status} paymentStatus={s.paymentStatus} />
              <p className="text-sm text-slate-500 mt-1">
                Preuve : {s.evidence}
                {s.evidenceDocId && <> · <a href={`/api/documents/${s.evidenceDocId}`} target="_blank" rel="noopener noreferrer" className="text-[#38BDF8] font-bold underline underline-offset-2">Voir la pièce jointe{s.evidenceName ? ` (${s.evidenceName})` : ""}</a></>}
              </p>
              <div className="flex gap-2 mt-4 flex-wrap">
                {isCompany && s.status === "déclarée" && <>
                  <button className="btn btn-p !py-2 text-sm" onClick={() => run("decideSale", { id: s.id, status: "confirmée" }, "Vente confirmée. La commission est due sous 15 jours.")}>Confirmer la vente</button>
                  <button className="btn btn-o !py-2 text-sm" onClick={() => run("decideSale", { id: s.id, status: "litige" }, "Litige ouvert.")}>Ouvrir un litige</button>
                  <button className="btn btn-o !py-2 text-sm" onClick={() => run("decideSale", { id: s.id, status: "refusée" }, "Vente refusée.")}>Refuser</button>
                </>}
                {isCompany && s.status === "confirmée" && s.paymentStatus === "à payer" && <button className="btn btn-p !py-2 text-sm" onClick={() => run("declarePayment", { id: s.id }, "Paiement déclaré. Le commercial confirme la réception.")}>Déclarer le paiement</button>}
                {isCompany && canReturn(s) && <button className="btn btn-o !py-2 text-sm" onClick={() => run("returnSale", { id: s.id, reason: "Retour client" }, tr("sale.returned"))}>{tr("sale.declareReturn")}</button>}
                {!isCompany && (s.status === "refusée" || s.status === "confirmée") && s.paymentStatus === "à payer" && <button className="btn btn-o !py-2 text-sm" onClick={() => run("disputeSale", { id: s.id }, "Litige ouvert. Sellink médie avec les preuves des deux parties.")}>Ouvrir un litige</button>}
                {!isCompany && s.paymentStatus === "paiement déclaré" && <button className="btn btn-p !py-2 text-sm" onClick={() => run("confirmPayment", { id: s.id }, "Réception confirmée. Commission payée.")}>Confirmer la réception</button>}
              </div>
            </div>
          ))}
          {db.sales.length === 0 && <Empty text="Aucune vente pour le moment. Les commissions apparaîtront ici après confirmation." cta={isCompany ? "Publier une mission" : "Voir les missions"} href={isCompany ? "#publier" : "/missions"} />}
        </div>

        {/* Paiements */}
        <section id="commandes" className="card p-4 sm:p-6 mt-8 scroll-mt-24">
          <h2 className="font-extrabold text-lg">Commandes COD</h2>
          {(db.orders??[]).length===0 ? <p className="text-sm text-slate-500 mt-2">Aucune commande pour le moment. Les clients commandent depuis la page mission, paient à la livraison.</p> :
          <ul className="grid gap-3 mt-4">{(db.orders??[]).map(o=>(
            <li key={o.id} className="motion-card border rounded-2xl p-4">
              <p className="font-bold">{o.ref} · {o.missionTitle}</p>
              <p className="text-sm text-slate-600">{o.customerName} · {o.city} · {fmtMAD(o.amount)} · <b>{o.status}</b></p>
              {isCompany && <div className="flex flex-wrap gap-2 mt-3">
                {o.status==="nouvelle"&&<><button className="btn btn-p min-h-[44px]" onClick={()=>act("orderStatus",{id:o.id,status:"confirmée"})}>Confirmer</button><button className="btn btn-o min-h-[44px]" onClick={()=>act("orderStatus",{id:o.id,status:"refusée"})}>Refuser</button></>}
                {o.status==="confirmée"&&<button className="btn btn-p min-h-[44px]" onClick={()=>act("orderStatus",{id:o.id,status:"en livraison"})}>En livraison</button>}
                {o.status==="en livraison"&&<><button className="btn btn-p min-h-[44px]" onClick={()=>act("orderStatus",{id:o.id,status:"livrée payée"})}>Livrée + COD payé</button><button className="btn btn-o min-h-[44px]" onClick={()=>act("orderStatus",{id:o.id,status:"retour"})}>Retour</button></>}
              </div>}
            </li>))}</ul>}
        </section>
        <section id="paiements" className="card p-4 sm:p-6 mt-8 scroll-mt-24">
          <div className="flex flex-wrap items-center gap-3 justify-between">
            <h2 className="font-extrabold text-xl">{tr("dash.payments")}</h2>
            <Link href="/paiement" className="btn btn-o !py-2 text-xs sm:text-sm">Comment ça marche <ArrowRight size={14} /></Link>
          </div>
          <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">Règle Sellink : après confirmation de la vente, l'entreprise paie par virement sous <b>15 jours</b>  au commercial, une part à Sellink. Sellink ne détient pas les fonds. « Payée » seulement après confirmation de réception par le commercial.</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">
            <div className="card p-5"><p className="text-sm text-slate-500 font-semibold">À payer (confirmées)</p><p className="text-2xl font-extrabold mt-1">{fmtMAD(payDue.reduce((t, x) => t + myShare(x), 0))}</p><p className="text-xs text-slate-500 font-semibold">{payDue.length} vente(s)</p></div>
            <div className="card p-5"><p className="text-sm text-slate-500 font-semibold">Déclaré, en attente de réception</p><p className="text-2xl font-extrabold mt-1">{fmtMAD(payDeclared.reduce((t, x) => t + myShare(x), 0))}</p><p className="text-xs text-slate-500 font-semibold">{payDeclared.length} vente(s)</p></div>
            <div className="card p-5"><p className="text-sm text-slate-500 font-semibold">Payé et reçu</p><p className="text-2xl font-extrabold text-sky-600 mt-1">{fmtMAD(payDone.reduce((t, x) => t + myShare(x), 0))}</p><p className="text-xs text-slate-500 font-semibold">{payDone.length} vente(s)</p></div>
          </div>
          <div className="space-y-3 mt-5">
            {db.sales.filter(x => x.status === "confirmée" || x.paymentStatus !== "à payer").map(s => (
              <div key={s.id} className="border border-slate-200 rounded-2xl p-5">
                <p className="font-bold text-sm">{s.missionTitle} — vente {fmtMAD(s.amount)}</p>
                <p className="text-sm mt-1.5">Part du commercial : <b>{fmtMAD(s.repShare)}</b> · Part Sellink : <b>{fmtMAD(s.platformShare)}</b> · Total : <b>{fmtMAD(s.commissionTotal)}</b></p>
                <p className="text-sm text-slate-500 mt-1">Statut paiement : <b>{s.paymentStatus}</b>{s.paymentStatus === "à payer" && <> · échéance (confirmation + 15 jours) : <b>{deadline(s)}</b></>}{s.paidAt && <> · reçu le {s.paidAt.slice(0, 10)}</>}</p>
                <div className="flex gap-2 mt-3 flex-wrap">
                  {isCompany && s.status === "confirmée" && s.paymentStatus === "à payer" && <button className="btn btn-p !py-2 text-sm" onClick={() => run("declarePayment", { id: s.id }, "Paiement déclaré. Le commercial confirme la réception.")}>J'ai payé par virement</button>}
                  {!isCompany && s.paymentStatus === "paiement déclaré" && <button className="btn btn-p !py-2 text-sm" onClick={() => run("confirmPayment", { id: s.id }, "Réception confirmée. Commission payée.")}>J'ai reçu le paiement</button>}
                </div>
              </div>
            ))}
            {confirmed.length === 0 && <p className="text-sm text-slate-500">Aucune vente confirmée pour le moment — les paiements apparaîtront ici dès la première confirmation. {isCompany ? <Link href="#publier" className="text-[#38BDF8] font-bold">Publier une mission</Link> : <Link href="/missions" className="text-[#38BDF8] font-bold">Voir les missions</Link>}</p>}
          </div>
        </section>

        {/* Favoris / shortlist */}
        {savedUsers.length > 0 && (
          <>
            <h2 className="font-extrabold text-xl mt-10">Ma shortlist d'agents</h2>
            <p className="text-sm text-slate-500 mt-1.5">Agents sauvegardés : invitez-les directement à postuler à vos missions.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">{savedUsers.map(u => <UserCard key={u.id} u={u} />)}</div>
          </>
        )}
        {db.savedMissions.length > 0 && (
          <>
            <h2 className="font-extrabold text-xl mt-10">Missions sauvegardées</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">{db.missions.filter(m => db.savedMissions.includes(m.id)).map(m => <MissionCard key={m.id} m={m} />)}</div>
          </>
        )}
        <p className="text-xs text-slate-500 mt-8 flex items-center gap-1.5"><FileText size={13} /> Vos données restent exportables à tout moment (boutons CSV en haut). Sellink ne détient pas les fonds des paiements.</p>
      </div>
    </div></div>
  );
}
