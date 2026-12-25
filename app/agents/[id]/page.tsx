"use client";
import { use, useState } from "react";
import Link from "next/link";
import { useDB, Demo, Verified, Empty, MatchBar, Avatar, Toast, MissionCard } from "@/components/ui";
import { profileCompletion, fmtMAD } from "@/lib/store";
import { matchScore, MATCH_CRITERIA } from "@/lib/match";
import { MapPin, Briefcase, Languages, Clock3, Bookmark, BookmarkCheck, MessageSquare, Send, ShieldCheck, CheckCircle2, ArrowRight, Star, CalendarDays } from "lucide-react";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { db, act } = useDB();
  const [inv, setInv] = useState("");
  const [missionId, setMissionId] = useState("");

  if (!db) return <div className="container-x py-16"><div className="skeleton-shimmer h-80 rounded-3xl" /></div>;
  const u = db.users.find(x => x.id === id && x.role === "rep");
  if (!u) return <div className="max-w-2xl mx-auto px-4 py-16"><Empty text="Profil d'agent introuvable." cta="Voir les agents" href="/agents" /></div>;

  const me = db.users.find(x => x.id === db.session);
  const saved = db.saved.includes(id);
  const myMissions = db.missions.filter(m => m.companyId === me?.id);
  const mission = myMissions.find(m => m.id === missionId);
  const match = mission ? matchScore(u, mission) : null;
  const rows: [string, string, React.ComponentType<{ size?: number }>][] = [
    ["Secteur principal", u.sector, Briefcase],
    ["Ville / zone", u.city, MapPin],
    ["Expérience", u.experience || "À préciser", Clock3],
    ["Langues", u.languages || "—", Languages],
    ["Disponibilité", u.availability || "À confirmer avec l'agent", CalendarDays],
  ];
  const skills = (u.skills || "").split(",").map(s => s.trim()).filter(Boolean);

  return (
    <div className="container-x py-8 lg:py-12">
      <nav aria-label="Fil d'Ariane" className="text-sm font-semibold text-slate-500 flex items-center gap-2">
        <Link href="/agents" className="hover:text-[#2563EB]">Agents</Link><span>/</span><span className="text-slate-800">{u.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-7 mt-6 items-start">
        <div className="min-w-0">
          <div className="card p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-4">
              <Avatar name={u.name} size={76} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold">{u.name}</h1>
                  {u.demo && <Demo />}{u.verificationStatus === "verified" && <Verified />}
                </div>
                <p className="text-slate-500 mt-1">{u.title || "Agent commercial indépendant"} · {u.city}</p>
                <p className="text-xs text-slate-500 font-semibold mt-1">Profil complété à {profileCompletion(u)} % · email et téléphone jamais publics</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-5">
              <Link href={`/messages?to=${u.id}`} className="btn btn-p !py-2 text-sm"><MessageSquare size={15} />Proposer une collaboration</Link>
              {me && me.id !== u.id && (
                <button className="btn btn-o !py-2 text-sm" onClick={async () => { const x = await act("toggleSaved", { userId: id }); if (x) setInv(x); }}>
                  {saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}{saved ? "Dans ma shortlist" : "Sauvegarder"}
                </button>
              )}
            </div>

            <hr className="my-6 border-slate-100" />
            <h2 className="font-extrabold text-lg">À propos</h2>
            <p className="mt-2 leading-relaxed text-slate-700 whitespace-pre-line">{u.bio || "Cet agent n'a pas encore rédigé de présentation."}</p>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
              {rows.map(([k, v, Icon]) => (
                <div key={k} className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
                  <dt className="text-xs font-extrabold uppercase tracking-wide text-slate-500 inline-flex items-center gap-1.5"><Icon size={13} />{k}</dt>
                  <dd className="mt-1 font-bold text-sm">{v}</dd>
                </div>
              ))}
            </dl>

            {skills.length > 0 && (
              <div className="mt-6">
                <h2 className="font-extrabold text-lg">Compétences</h2>
                <div className="flex flex-wrap gap-1.5 mt-2.5">{skills.map(s => <span key={s} className="badge badge-blue">{s}</span>)}</div>
              </div>
            )}
          </div>

          {/* Invitation */}
          {me?.role === "company" && myMissions.length > 0 && (
            <section className="card p-6 sm:p-8 mt-6">
              <h2 className="font-extrabold text-lg flex items-center gap-2"><Send size={18} className="text-[#2563EB]" />Inviter à postuler</h2>
              <p className="text-sm text-slate-500 mt-1">L'agent reçoit une notification avec votre mission. Gratuit, sans engagement.</p>
              <div className="flex flex-wrap gap-3 items-end mt-4">
                <div className="grow min-w-56">
                  <label htmlFor="mission">Mission</label>
                  <select id="mission" className="input mt-1.5" value={missionId} onChange={e => setMissionId(e.target.value)}>
                    <option value="">— Choisir une mission —</option>{myMissions.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
                  </select>
                </div>
                <button className="btn btn-p" disabled={!missionId} onClick={async () => { const x = await act("inviteRep", { repId: id, missionId }); setInv(x || "Invitation envoyée. L'agent la voit dans ses notifications."); }}>Envoyer l'invitation</button>
              </div>
              {match && <MatchBar score={match.score} reasons={match.reasons} label="Correspondance avec cette mission (démo)" />}
              {match && <p className="text-xs text-slate-500 mt-2">{MATCH_CRITERIA}</p>}
              <Toast msg={inv} kind={inv.includes("envoyée") || inv.includes("shortlist") || inv.includes("Sauvegard") ? "ok" : "err"} />
            </section>
          )}

          {me?.role === "rep" && me.id === u.id && (
            <div className="card p-6 mt-6 !bg-blue-50 !border-blue-100">
              <p className="font-bold">C'est votre profil public.</p>
              <p className="text-sm text-slate-600 mt-1">Complétez votre présentation, vos compétences et votre disponibilité pour attirer plus d'entreprises.</p>
              <Link href="/parametres" className="btn btn-p !py-2 text-sm mt-3">Modifier mon profil</Link>
            </div>
          )}

          <section className="mt-10">
            <h2 className="font-extrabold text-xl">Missions ouvertes qui pourraient lui convenir</h2>
            <p className="text-sm text-slate-500 mt-1">Sélection par secteur et ville — publiez les vôtres pour recevoir sa candidature.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">
              {db.missions.filter(m => (m.status ?? "publiée") === "publiée" && (m.sector === u.sector || m.city === u.city)).slice(0, 3).map(m => <MissionCard key={m.id} m={m} />)}
            </div>
            {myMissions.length === 0 && <p className="text-sm text-slate-500 mt-3">Aucune mission correspondante pour le moment.</p>}
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 space-y-4">
          <div className="card p-6">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Collaboration</p>
            <p className="text-2xl font-extrabold mt-1">0 MAD <span className="text-base font-bold text-slate-500">à l'avance</span></p>
            <p className="text-sm text-slate-500 mt-1.5">Vous ne payez qu'une commission de 10 % après une vente confirmée : 7 % à l'agent, 3 % à Sellink.</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li className="flex gap-2"><CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />Aucun abonnement, aucun frais fixe.</li>
              <li className="flex gap-2"><CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />Agent indépendant, pas de contrat de travail.</li>
              <li className="flex gap-2"><CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />Paiement sous 15 jours après confirmation.</li>
            </ul>
            <Link href={`/messages?to=${u.id}`} className="btn btn-p w-full mt-4">Envoyer un message <ArrowRight size={15} /></Link>
            {me?.role === "company" && <Link href="/dashboard#publier" className="btn btn-o w-full mt-2 !py-2 text-sm">Publier une mission</Link>}
          </div>

          <div className="card p-6">
            <p className="font-extrabold flex items-center gap-2"><Star size={16} className="text-amber-500" />Pourquoi les entreprises choisissent Sellink</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li className="flex gap-2"><ShieldCheck size={15} className="text-[#2563EB] shrink-0 mt-0.5" />Conditions écrites avant candidature.</li>
              <li className="flex gap-2"><ShieldCheck size={15} className="text-[#2563EB] shrink-0 mt-0.5" />Litiges médiés avec preuves.</li>
              <li className="flex gap-2"><ShieldCheck size={15} className="text-[#2563EB] shrink-0 mt-0.5" />Exemple : {fmtMAD(10000)} de vente → {fmtMAD(700)} agent, {fmtMAD(300)} Sellink.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
