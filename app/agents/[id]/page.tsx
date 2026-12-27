import "@/components/marketplace.css";
import { jsonLdSafe } from "@/lib/security";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight, Briefcase, CalendarDays, CheckCircle2, Clock3, Languages,
  MapPin, MessageSquare, ShieldCheck, Star,
} from "lucide-react";
import { db, publicProfile, dbReady } from "@/lib/server";
import { profileCompletion, fmtMAD } from "@/lib/store";
import { MkAvatar, MkDemoBadge, MkMissionCard, MkTrustBadge } from "@/components/mission/mission-card";
import { AgentActions } from "@/components/agent/agent-actions";
import { InviteForm } from "@/components/agent/invite-form";
import { repTrust } from "@/lib/trust";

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
  const languages = (agent.languages || "").split(",").map(s => s.trim()).filter(Boolean);
  const trust = repTrust(d.sales, agent.id);
  const availableNow = (agent.availability || "").trim().toLowerCase().startsWith("disponible");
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
    knowsLanguage: languages,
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
    <div className="mk">
      <div className="mk-inner">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSafe(jsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSafe(crumbs) }} />

        <nav aria-label="Fil d'Ariane" className="mk-crumbs">
          <Link href="/agents">Agents</Link><span aria-hidden>/</span>
          <span className="mk-crumb-current">{agent.name}</span>
        </nav>

        <div className="mk-detail-layout">
          <div style={{ minWidth: 0 }}>
            <article className="mk-article">
              <div className="mk-profile-head">
                <MkAvatar name={agent.name} size={80} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="mk-profile-name">
                    <h1>{agent.name}</h1>
                    {agent.demo ? <MkDemoBadge /> : <MkTrustBadge u={agent} />}
                  </div>
                  <p className="mk-profile-sub">{agent.title || "Agent commercial indépendant"} · {agent.city}</p>
                  {agent.availability && (
                    <p style={{ marginTop: ".55rem" }}>
                      <span className={`mk-availability${availableNow ? "" : " is-later"}`}>{agent.availability}</span>
                    </p>
                  )}
                  <p className="mk-profile-note">
                    <ShieldCheck size={14} />
                    Profil complété à {profileCompletion(agent)} % · email et téléphone jamais publics
                  </p>
                </div>
              </div>

              <div className="mk-actions-row">
                <Link href={`/messages?to=${agent.id}`} className="mk-btn mk-btn-primary mk-btn-sm">
                  <MessageSquare size={15} />Proposer une collaboration
                </Link>
                <AgentActions agentId={agent.id} />
                {agent.cvUrl && <a href={agent.cvUrl} target="_blank" rel="noopener noreferrer" className="mk-btn mk-btn-ghost mk-btn-sm">Voir le CV</a>}
                <Link href={`/certificat/${agent.id}`} className="mk-btn mk-btn-ghost mk-btn-sm"><ShieldCheck size={15} />Certificat vérifiable</Link>
              </div>
              <p className="mk-profile-note" style={{ marginTop: ".9rem" }} aria-label="Score de confiance basé sur les ventes réelles">
                <Star size={14} />
                {trust.label === "nouveau"
                  ? "Nouveau sur Sellink — pas encore de vente confirmée, donc pas de score inventé."
                  : `${trust.confirmed} vente(s) confirmée(s)${trust.confirmationRate !== null ? ` · taux de confirmation ${trust.confirmationRate} %` : ""}${trust.avgPaymentDays !== null ? ` · paiement reçu en ${trust.avgPaymentDays} jour(s) en moyenne` : ""}`}
              </p>

              <hr className="mk-hr" />
              <h2 className="mk-h2">À propos</h2>
              <p className="mk-body">{agent.bio || "Cet agent n'a pas encore rédigé de présentation."}</p>

              <dl className="mk-facts mk-facts-2">
                {rows.map(([k, v, Icon]) => (
                  <div key={k} className="mk-fact">
                    <dt><Icon size={13} />{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>

              {skills.length > 0 && (
                <>
                  <hr className="mk-hr" />
                  <h2 className="mk-h2">Compétences</h2>
                  <div className="mk-chip-row" style={{ marginTop: ".9rem" }}>
                    {skills.map(s => <span key={s} className="mk-skill" style={{ fontSize: ".8rem", padding: ".45rem .8rem" }}>{s}</span>)}
                  </div>
                </>
              )}

              {languages.length > 0 && (
                <>
                  <hr className="mk-hr" />
                  <h2 className="mk-h2">Langues</h2>
                  <div className="mk-chip-row" style={{ marginTop: ".9rem" }}>
                    {languages.map(l => <span key={l} className="mk-badge mk-badge-gray" style={{ fontSize: ".78rem", padding: ".45rem .8rem" }}>{l}</span>)}
                  </div>
                </>
              )}
            </article>

            <InviteForm agent={publicProfile(agent)} />

            {agent.id.startsWith("demo") && (
              <div className="mk-section" style={{ borderColor: "rgba(251,191,36,.4)" }}>
                <p style={{ fontWeight: 800, display: "flex", alignItems: "center", gap: ".6rem" }}>
                  Profil de démonstration <MkDemoBadge />
                </p>
                <p style={{ fontSize: ".92rem", color: "var(--mk-muted)", lineHeight: 1.65, marginTop: ".5rem" }}>
                  Les profils étiquetés « démo » illustrent le produit avec des données d&apos;exemple. Créez votre profil pour apparaître ici.
                </p>
                <Link href="/inscription?role=rep" className="mk-btn mk-btn-primary mk-btn-sm" style={{ marginTop: "1rem" }}>
                  Créer mon profil commercial
                </Link>
              </div>
            )}

            <section style={{ marginTop: "2.6rem" }} aria-labelledby="missions-pour-lui">
              <h2 id="missions-pour-lui" className="mk-h2">Missions ouvertes qui pourraient lui convenir</h2>
              <p style={{ fontSize: ".9rem", color: "var(--mk-muted)", marginTop: ".45rem" }}>
                Sélection par secteur et ville — publiez les vôtres pour recevoir sa candidature.
              </p>
              {suggestions.length > 0
                ? <div className="mk-grid-2">{suggestions.map(m => <MkMissionCard key={m.id} m={m} />)}</div>
                : <p style={{ fontSize: ".9rem", color: "var(--mk-faint)", marginTop: ".9rem" }}>Aucune mission correspondante pour le moment.</p>}
            </section>
          </div>

          <aside className="mk-aside">
            <div className="mk-aside-card is-accent">
              <p className="mk-aside-label">Collaboration</p>
              <p className="mk-aside-big">0 MAD <span>à l&apos;avance</span></p>
              <p className="mk-aside-sub">
                Vous ne payez qu&apos;une commission de 10 % après une vente confirmée : 7 % à l&apos;agent, 3 % à Sellink.
              </p>
              <div className="mk-split" aria-hidden="true">
                <div className="mk-split-agent" />
                <div className="mk-split-sellink" />
              </div>
              <ul className="mk-check-list">
                <li><CheckCircle2 size={16} />Aucun abonnement, aucun frais fixe.</li>
                <li><CheckCircle2 size={16} />Agent indépendant, pas de contrat de travail.</li>
                <li><CheckCircle2 size={16} />Paiement sous 15 jours après confirmation.</li>
              </ul>
              <Link href={`/messages?to=${agent.id}`} className="mk-btn mk-btn-primary mk-btn-block" style={{ marginTop: "1.2rem" }}>
                Envoyer un message <ArrowRight size={15} />
              </Link>
              <Link href="/dashboard#publier" className="mk-btn mk-btn-ghost mk-btn-sm mk-btn-block" style={{ marginTop: ".55rem" }}>
                Publier une mission
              </Link>
              <p style={{ fontSize: ".8rem", color: "var(--mk-faint)", marginTop: ".8rem", textAlign: "center", fontWeight: 700 }}>
                Inscription gratuite · coordonnées jamais publiques
              </p>
            </div>

            <div className="mk-aside-card">
              <p className="mk-h2" style={{ fontSize: "1rem" }}><Star size={17} />Pourquoi les entreprises choisissent Sellink</p>
              <ul className="mk-check-list">
                <li><ShieldCheck size={16} />Conditions écrites avant candidature.</li>
                <li><ShieldCheck size={16} />Litiges médiés avec preuves.</li>
                <li><ShieldCheck size={16} />Exemple : {fmtMAD(10000)} de vente → {fmtMAD(700)} agent, {fmtMAD(300)} Sellink.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
