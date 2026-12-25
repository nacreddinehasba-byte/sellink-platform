import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Briefcase, CalendarDays, CheckCircle2, Clock3, Languages, MapPin, MessageSquare, ShieldCheck, Star } from "lucide-react";
import { db, publicProfile, dbReady } from "@/lib/server";
import { profileCompletion, fmtMAD } from "@/lib/store";
import { Avatar, Demo, MissionCard, Verified } from "@/components/ui";
import { AgentActions } from "@/components/agent/agent-actions";
import { InviteForm } from "@/components/agent/invite-form";

// Profil agent rendu côté serveur à chaque requête : h1, bio et compétences dans le HTML initial.
// Les actions personnelles (shortlist, invitation) sont des îlots clients.
export const dynamic = "force-dynamic";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://sellink-platform.vercel.app";

export default async function Page({ params }: { params: Promise<{ id: string }> }) { await dbReady();
  const { id } = await params;
  const d = db();
  const agent = d.users.find(x => x.id === id && x.role === "rep");
  if (!agent) notFound();

  const suggestions = d.missions.filter(m => (m.status ?? "publiée") === "publiée" && (m.sector === agent.sector || m.city === agent.city)).slice(0, 3);
  const skills = (agent.skills || "").split(",").map(s => s.trim()).filter(Boolean);
  const rows: [string, string, React.ComponentType<{ size?: number }>][] = [
    ["Secteur principal", agent.sector, Briefcase],
    ["Ville / zone", agent.city, MapPin],
    ["Expérience", agent.experience || "À préciser", Clock3],
    ["Langues", agent.languages || "—", Languages],
    ["Disponibilité", agent.availability || "À confirmer avec l'agent", CalendarDays],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: agent.name,
    jobTitle: agent.title || "Agent commercial indépendant",
    description: agent.bio?.slice(0, 300),
    knowsLanguage: (agent.languages || "").split(",").map(s => s.trim()).filter(Boolean),
    knowsAbout: skills,
    address: { "@type": "PostalAddress", addressLocality: agent.city, addressCountry: "MA" },
    url: `${SITE}/agents/${agent.id}`,
  };

  const crumbs = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: SITE },
      { "@type": "ListItem", position: 2, name: "Agents commerciaux", item: `${SITE}/agents` },
      { "@type": "ListItem", position: 3, name: agent.name },
    ],
  };

  return (
    <div className="container-x py-8 lg:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <nav aria-label="Fil d'Ariane" className="text-sm font-semibold text-slate-500 flex items-center gap-2 flex-wrap">
        <Link href="/agents" className="hover:text-[#2563EB]">Agents</Link><span aria-hidden>/</span><span className="text-slate-800">{agent.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-7 mt-6 items-start">
        <div className="min-w-0">
          <article className="card p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-4">
              <Avatar name={agent.name} size={76} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold">{agent.name}</h1>
                  {agent.demo && <Demo />}{agent.verificationStatus === "verified" && <Verified />}
                </div>
                <p className="text-slate-500 mt-1">{agent.title || "Agent commercial indépendant"} · {agent.city}</p>
                <p className="text-xs text-slate-500 font-semibold mt-1">Profil complété à {profileCompletion(agent)} % · email et téléphone jamais publics</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-5">
              <Link href={`/messages?to=${agent.id}`} className="btn btn-p !py-2 text-sm"><MessageSquare size={15} />Proposer une collaboration</Link>
              <AgentActions agentId={agent.id} />
            </div>

            <hr className="my-6 border-slate-100" />
            <h2 className="font-extrabold text-lg">À propos</h2>
            <p className="mt-2 leading-relaxed text-slate-700 whitespace-pre-line">{agent.bio || "Cet agent n'a pas encore rédigé de présentation."}</p>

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
          </article>

          <InviteForm agent={publicProfile(agent)} />

          {agent.id.startsWith("demo") ? (
            <div className="card p-6 mt-6 !bg-blue-50 !border-blue-100">
              <p className="font-bold">Profil de démonstration</p>
              <p className="text-sm text-slate-600 mt-1">Les profils étiquetés « démo » illustrent le produit avec des données d&apos;exemple. Créez votre profil pour apparaître ici.</p>
              <Link href="/inscription?role=rep" className="btn btn-p !py-2 text-sm mt-3">Créer mon profil commercial</Link>
            </div>
          ) : null}

          <section className="mt-10" aria-labelledby="missions-pour-lui">
            <h2 id="missions-pour-lui" className="font-extrabold text-xl">Missions ouvertes qui pourraient lui convenir</h2>
            <p className="text-sm text-slate-500 mt-1">Sélection par secteur et ville — publiez les vôtres pour recevoir sa candidature.</p>
            {suggestions.length > 0
              ? <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">{suggestions.map(m => <MissionCard key={m.id} m={m} />)}</div>
              : <p className="text-sm text-slate-500 mt-3">Aucune mission correspondante pour le moment.</p>}
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 space-y-4">
          <div className="card p-6">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Collaboration</p>
            <p className="text-2xl font-extrabold mt-1">0 MAD <span className="text-base font-bold text-slate-500">à l&apos;avance</span></p>
            <p className="text-sm text-slate-500 mt-1.5">Vous ne payez qu&apos;une commission de 10 % après une vente confirmée : 7 % à l&apos;agent, 3 % à Sellink.</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li className="flex gap-2"><CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />Aucun abonnement, aucun frais fixe.</li>
              <li className="flex gap-2"><CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />Agent indépendant, pas de contrat de travail.</li>
              <li className="flex gap-2"><CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />Paiement sous 15 jours après confirmation.</li>
            </ul>
            <Link href={`/messages?to=${agent.id}`} className="btn btn-p w-full mt-4">Envoyer un message <ArrowRight size={15} /></Link>
            <Link href="/dashboard#publier" className="btn btn-o w-full mt-2 !py-2 text-sm">Publier une mission</Link>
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
