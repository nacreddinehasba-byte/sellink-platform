"use client";
import { use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useDB, Empty, Demo, MissionCard, Avatar, StatusBadge, Toast, fmtDate } from "@/components/ui";
import { fmtMAD, timeAgo } from "@/lib/store";
import { MapPin, Briefcase, Clock, CheckCircle2, Bookmark, BookmarkCheck, Share2, ArrowRight, ShieldCheck, Eye, Building2, Send, Info, TrendingUp } from "lucide-react";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { db, act } = useDB();
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [exp, setExp] = useState("");
  const [skills, setSkills] = useState("");
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const [amount, setAmount] = useState(10000);
  const [copied, setCopied] = useState(false);
  const tracked = useRef("");

  const m = db?.missions.find(x => x.id === id);
  const me = db?.users.find(u => u.id === db.session);
  const applied = db?.applications.some(a => a.missionId === id && a.repId === me?.id && a.status !== "retirée");

  // Compteur de vues (une fois par session de page, jamais pour le propriétaire)
  useEffect(() => {
    if (!db || !m || me?.id === m.companyId || tracked.current === m.id) return;
    tracked.current = m.id;
    act("trackView", { missionId: m.id });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db?.session, m?.id]);

  if (!db) return <div className="container-x py-16"><div className="skeleton-shimmer h-72 rounded-3xl" /></div>;
  if (!m) return <div className="max-w-2xl mx-auto px-4 py-16"><Empty text="Cette mission est introuvable ou a été retirée." cta="Voir toutes les missions" href="/missions" /></div>;

  const company = db.users.find(u => u.id === m.companyId);
  const isOwner = me?.id === m.companyId;
  const saved = db.savedMissions.includes(id);
  const open = (m.status ?? "publiée") === "publiée";
  const related = db.missions.filter(x => x.id !== m.id && (x.status ?? "publiée") === "publiée" && (x.sector === m.sector || x.city === m.city)).slice(0, 3);
  const applicants = db.applications.filter(a => a.missionId === m.id).length;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const x = await act("apply", { missionId: id, message: msg, experience: exp, skills });
    if (x) { setErr(x); setOk(""); return; }
    setErr(""); setDone(true); setOk("Candidature envoyée. L'entreprise la voit dans son tableau de bord.");
  };
  const share = async () => {
    const url = typeof location !== "undefined" ? location.href : "";
    try {
      if (navigator.share) await navigator.share({ title: m.title, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2200); }
    } catch { /* partage annulé */ }
  };

  return (
    <div className="container-x pt-8 pb-24 lg:py-12">
      <nav aria-label="Fil d'Ariane" className="text-sm font-semibold text-slate-500 flex items-center gap-2 flex-wrap">
        <Link href="/" className="hover:text-[#2563EB]">Accueil</Link><span>/</span>
        <Link href="/missions" className="hover:text-[#2563EB]">Missions</Link><span>/</span>
        <span className="text-slate-800 truncate max-w-72">{m.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-8 mt-6 items-start">
        <div className="min-w-0">
          <div className="card p-6 sm:p-9">
            <div className="flex flex-wrap gap-2 items-center text-xs">
              <span className="badge badge-blue">{m.sector}</span>
              <span className="badge badge-gray inline-flex items-center gap-1"><MapPin size={12} />{m.city}</span>
              {m.mode && <span className="badge badge-gray">{m.mode}</span>}
              <StatusBadge status={m.status ?? "publiée"} />
              {m.demo && <Demo />}
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-4 leading-tight">{m.title}</h1>
            <div className="flex flex-wrap items-center gap-3 mt-4">
              {company && <Avatar name={company.name} size={36} />}
              <p className="text-sm font-semibold text-slate-600">{m.companyName}</p>
              <span className="text-slate-300">•</span>
              <p className="text-sm text-slate-500 inline-flex items-center gap-1"><Clock size={13} />Publiée {timeAgo(m.createdAt)}</p>
              {typeof m.views === "number" && <p className="text-sm text-slate-500 inline-flex items-center gap-1"><Eye size={13} />{m.views + (isOwner ? 0 : 1)} vues</p>}
              {applicants > 0 && <p className="text-sm text-slate-500 inline-flex items-center gap-1"><Briefcase size={13} />{applicants} candidature(s)</p>}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <button onClick={async () => { if (!me) { location.href = "/connexion"; return; } const x = await act("toggleSavedMission", { missionId: id }); if (x) setErr(x); else setOk(saved ? "Retirée de vos missions sauvegardées." : "Mission sauvegardée."); }}
                className="btn btn-o !py-2 text-sm">{saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}{saved ? "Sauvegardée" : "Sauvegarder"}</button>
              <button onClick={share} className="btn btn-o !py-2 text-sm"><Share2 size={15} />{copied ? "Lien copié !" : "Partager"}</button>
              {company && <Link href={`/entreprises/${company.id}`} className="btn btn-o !py-2 text-sm"><Building2 size={15} />Voir l'entreprise</Link>}
            </div>

            <hr className="my-7 border-slate-100" />
            <h2 className="font-extrabold text-xl">Description de la mission</h2>
            <div className="mt-3 text-[15px] leading-relaxed text-slate-700 whitespace-pre-line">{m.description}</div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-7">
              {[
                { icon: Briefcase, label: "Type de contrat", value: m.contract || "Mission ponctuelle" },
                { icon: MapPin, label: "Zone", value: m.city },
                { icon: TrendingUp, label: "Rémunération", value: "10 % après vente" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
                  <span className="w-8 h-8 rounded-xl bg-white grid place-items-center text-[#2563EB] shadow-sm"><Icon size={15} /></span>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400 mt-2.5">{label}</p>
                  <p className="font-bold text-sm mt-0.5">{value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Commission */}
          <section className="card p-6 sm:p-8 mt-6" aria-labelledby="commission-h">
            <h2 id="commission-h" className="font-extrabold text-xl flex items-center gap-2"><ShieldCheck size={20} className="text-emerald-600" />Comment vous êtes payé</h2>
            <p className="text-sm text-slate-600 mt-2">{m.commission}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4"><p className="text-xs font-extrabold uppercase tracking-wide text-emerald-700">Part agent</p><p className="text-2xl font-extrabold text-emerald-700 mt-1">7 %</p><p className="text-xs text-emerald-700/80 font-semibold">du montant confirmé</p></div>
              <div className="rounded-2xl bg-blue-50 border border-blue-100 p-4"><p className="text-xs font-extrabold uppercase tracking-wide text-[#2563EB]">Part Sellink</p><p className="text-2xl font-extrabold text-[#2563EB] mt-1">3 %</p><p className="text-xs text-[#2563EB]/80 font-semibold">service et médiation</p></div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4"><p className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Payé par</p><p className="text-2xl font-extrabold mt-1">Entreprise</p><p className="text-xs text-slate-500 font-semibold">virement sous 15 jours</p></div>
            </div>
            <div className="mt-5 rounded-2xl bg-[#0A1128] text-white p-5">
              <label htmlFor="sim" className="text-xs font-extrabold uppercase tracking-wider text-blue-200">Simulateur — montant de la vente</label>
              <div className="flex flex-wrap items-center gap-4 mt-3">
                <input id="sim" type="range" min={1000} max={100000} step={500} value={amount} onChange={e => setAmount(Number(e.target.value))} className="flex-1 min-w-40 accent-emerald-400" />
                <span className="text-lg font-extrabold tabular-nums">{fmtMAD(amount)}</span>
              </div>
              <div className="grid grid-cols-3 gap-3 mt-4 text-center">
                <div><p className="text-[11px] font-bold uppercase text-blue-200">Agent 7 %</p><p className="font-extrabold text-emerald-300">{fmtMAD(amount * 0.07)}</p></div>
                <div><p className="text-[11px] font-bold uppercase text-blue-200">Sellink 3 %</p><p className="font-extrabold text-blue-200">{fmtMAD(amount * 0.03)}</p></div>
                <div><p className="text-[11px] font-bold uppercase text-blue-200">Total 10 %</p><p className="font-extrabold text-white">{fmtMAD(amount * 0.1)}</p></div>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-3 leading-relaxed">Confirmation de la vente sous 7 jours par l'entreprise · virement sous 15 jours · annulation ou retour sous 14 jours : commission annulée. Sellink ne détient pas les fonds.</p>
          </section>

          {/* Candidature */}
          <section id="postuler" className="card p-6 sm:p-8 mt-6 scroll-mt-24" aria-labelledby="apply-h">
            <h2 id="apply-h" className="font-extrabold text-xl">Postuler à cette mission</h2>
            <p className="text-sm text-slate-500 mt-1.5">Gratuit. Une seule candidature par mission — vous pouvez la retirer depuis votre tableau de bord.</p>

            {!me ? (
              <div className="mt-5 rounded-2xl bg-blue-50 border border-blue-100 p-5 flex flex-wrap items-center gap-3">
                <p className="text-sm font-semibold text-slate-700 flex-1">Créez un compte commercial gratuit pour envoyer votre candidature.</p>
                <Link href="/connexion?next=/missions" className="btn btn-o !py-2 text-sm">Se connecter</Link>
                <Link href="/inscription?role=rep" className="btn btn-p !py-2 text-sm">Créer mon compte</Link>
              </div>
            ) : isOwner ? (
              <div className="mt-5 rounded-2xl bg-amber-50 border border-amber-200 p-5">
                <p className="font-bold text-amber-800">Vous êtes le propriétaire de cette mission.</p>
                <div className="flex gap-2 mt-3 flex-wrap">
                  <Link href="/dashboard#candidatures" className="btn btn-p !py-2 text-sm">Voir les candidatures reçues</Link>
                  <Link href="/dashboard#mes-missions" className="btn btn-o !py-2 text-sm">Gérer mes missions</Link>
                </div>
              </div>
            ) : me.role !== "rep" ? (
              <p className="mt-5 text-sm font-semibold text-slate-600">Seuls les comptes commerciaux peuvent postuler. Vous pouvez inviter des agents depuis votre espace entreprise.</p>
            ) : !open ? (
              <p className="mt-5 font-semibold text-slate-600">Cette mission n'accepte plus de candidatures.</p>
            ) : applied || done ? (
              <div className="mt-5 rounded-2xl bg-emerald-50 border border-emerald-200 p-5 flex items-start gap-3">
                <CheckCircle2 size={20} className="text-emerald-600 shrink-0 mt-0.5" />
                <div><p className="font-bold text-emerald-800">Candidature envoyée.</p><p className="text-sm text-emerald-800/80">L'entreprise la voit dans son tableau de bord et peut vous répondre par message. Suivez son statut dans « Mes candidatures ».</p>
                  <Link href="/dashboard#candidatures" className="btn btn-o !py-2 text-sm mt-3">Suivre ma candidature <ArrowRight size={14} /></Link></div>
              </div>
            ) : (
              <form className="mt-5 grid gap-4" onSubmit={submit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label htmlFor="exp">Expérience pertinente</label><input id="exp" className="input mt-1.5" value={exp} onChange={e => setExp(e.target.value)} placeholder="Ex. 3 ans de vente terrain à Casablanca" /></div>
                  <div><label htmlFor="sk">Compétences utiles</label><input id="sk" className="input mt-1.5" value={skills} onChange={e => setSkills(e.target.value)} placeholder="Prospection, négociation…" /></div>
                </div>
                <div><label htmlFor="msg">Votre message à l'entreprise</label>
                  <textarea id="msg" required rows={5} className="input mt-1.5" value={msg} onChange={e => setMsg(e.target.value)} placeholder="Votre expérience, votre zone, vos références, quand vous pouvez commencer…" />
                  <p className="hint">Les candidatures avec un message concret reçoivent bien plus de réponses.</p></div>
                <div className="flex flex-wrap gap-3 items-center">
                  <button className="btn btn-p">Envoyer ma candidature <Send size={15} /></button>
                  <span className="text-xs font-bold text-slate-400 inline-flex items-center gap-1"><ShieldCheck size={13} />Vos coordonnées restent privées</span>
                </div>
              </form>
            )}
            <Toast msg={ok || err} kind={err ? "err" : "ok"} />
          </section>

          {related.length > 0 && (
            <section className="mt-10">
              <div className="flex items-end justify-between gap-3">
                <h2 className="font-extrabold text-xl">Missions similaires</h2>
                <Link href="/missions" className="text-sm font-bold text-[#2563EB]">Tout voir →</Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">{related.map(x => <MissionCard key={x.id} m={x} />)}</div>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <aside className="lg:sticky lg:top-24 space-y-4">
          <div className="card p-6">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Rémunération</p>
            <p className="text-2xl font-extrabold mt-1">10 % <span className="text-base font-bold text-slate-500">après vente</span></p>
            <p className="text-sm text-slate-500 mt-1">7 % agent · 3 % Sellink · 0 MAD pour postuler</p>
            <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-sm font-semibold text-emerald-800">
              Exemple : {fmtMAD(amount)} de vente → {fmtMAD(amount * 0.07)} pour vous
            </div>
            {open && me?.role !== "company" ? (
              <a href="#postuler" className="btn btn-p w-full mt-4">Postuler maintenant <ArrowRight size={16} /></a>
            ) : (
              <Link href="/missions" className="btn btn-o w-full mt-4">Voir d'autres missions</Link>
            )}
            <p className="text-xs text-slate-400 mt-3 text-center font-semibold">Inscription gratuite · sans engagement</p>
          </div>

          {company && (
            <div className="card p-6">
              <div className="flex items-center gap-3">
                <Avatar name={company.name} size={44} />
                <div className="min-w-0"><p className="font-bold truncate">{company.name}</p><p className="text-xs text-slate-500">{company.city} · {company.sector}</p></div>
              </div>
              <p className="text-sm text-slate-600 mt-3 line-clamp-3">{company.bio}</p>
              <div className="flex flex-wrap gap-2 mt-3 text-xs font-bold text-slate-500">
                <span>{db.missions.filter(x => x.companyId === company.id && (x.status ?? "publiée") === "publiée").length} mission(s) active(s)</span>
                {company.verificationStatus === "verified" && <span className="badge badge-green">Vérifiée</span>}
              </div>
              <Link href={`/entreprises/${company.id}`} className="btn btn-o w-full mt-4 !py-2 text-sm">Profil de l'entreprise</Link>
            </div>
          )}

          <div className="card p-6">
            <p className="font-extrabold flex items-center gap-2"><Info size={16} className="text-[#2563EB]" />Bon à savoir</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li className="flex gap-2"><CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />Aucun frais, aucune exclusivité.</li>
              <li className="flex gap-2"><CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />Les conditions sont écrites avant de postuler.</li>
              <li className="flex gap-2"><CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />Litiges médiés par Sellink sous 10 jours ouvrés.</li>
            </ul>
            <p className="text-xs text-slate-400 mt-3">Publiée le {fmtDate(m.createdAt)}</p>
          </div>
        </aside>
      </div>

      {/* Barre d'action mobile (au-dessus de la barre d'onglets) */}
      {open && me?.role !== "company" && (
        <div className="lg:hidden fixed bottom-[calc(4.25rem+env(safe-area-inset-bottom))] inset-x-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur px-4 py-2.5 flex items-center gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Rémunération</p>
            <p className="text-sm font-extrabold truncate">10 % · {fmtMAD(amount * 0.07)} pour vous</p>
          </div>
          <a href="#postuler" className="btn btn-p !py-2.5 ms-auto shrink-0">Postuler <ArrowRight size={15} /></a>
        </div>
      )}
    </div>
  );
}
