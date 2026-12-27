import "@/components/marketplace.css";
import { jsonLdSafe } from "@/lib/security";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight, Briefcase, Building2, Globe, MapPin, MessageSquare,
  Package, Search, ShieldCheck, Target,
} from "lucide-react";
import { db, dbReady } from "@/lib/server";
import { MkAvatar, MkDemoBadge, MkMissionCard, MkTrustBadge } from "@/components/mission/mission-card";

// Profil entreprise rendu côté serveur à chaque requête : présentation et missions dans le HTML initial.
export const dynamic = "force-dynamic";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://sellink-platform.vercel.app";

export default async function Page({ params }: { params: Promise<{ id: string }> }) { await dbReady();
  const { id } = await params;
  const d = db();
  const company = d.users.find(x => x.id === id && x.role === "company");
  if (!company) notFound();

  const missions = d.missions.filter(m => m.companyId === id);
  const open = missions.filter(m => (m.status ?? "publiée") === "publiée");
  const website = company.website && /^https?:\/\//i.test(company.website) ? company.website : null;
  const facts: [string, React.ReactNode, React.ComponentType<{ size?: number }>][] = [
    ["Secteur", company.sector, Building2],
    ["Ville", company.city, MapPin],
    ["Site web", website
      ? <a href={website} target="_blank" rel="noopener noreferrer">{company.website}</a>
      : (company.website || "—"), Globe],
    ["Produits / services", company.products || "—", Package],
    ["Clients cibles", company.targetCustomers || "—", Target],
    ["Missions ouvertes", `${open.length} sur ${missions.length} publiée(s)`, Briefcase],
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name,
    description: company.bio?.slice(0, 300),
    address: { "@type": "PostalAddress", addressLocality: company.city, addressCountry: "MA" },
    ...(company.website ? { url: company.website } : { url: `${SITE}/entreprises/${company.id}` }),
  };

  const crumbs = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: SITE },
      { "@type": "ListItem", position: 2, name: "Entreprises", item: `${SITE}/entreprises` },
      { "@type": "ListItem", position: 3, name: company.name },
    ],
  };

  return (
    <div className="mk">
      <div className="mk-inner">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSafe(jsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSafe(crumbs) }} />

        <nav aria-label="Fil d'Ariane" className="mk-crumbs">
          <Link href="/entreprises">Entreprises</Link><span aria-hidden>/</span>
          <span className="mk-crumb-current">{company.name}</span>
        </nav>

        <div className="mk-detail-layout">
          <div style={{ minWidth: 0 }}>
            <article className="mk-article">
              <div className="mk-profile-head">
                <MkAvatar name={company.name} size={80} square />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="mk-profile-name">
                    <h1>{company.name}</h1>
                    {company.demo ? <MkDemoBadge /> : <MkTrustBadge u={company} feminine />}
                  </div>
                  <p className="mk-profile-sub">{company.sector} · {company.city}</p>
                  <p className="mk-profile-note">
                    {open.length} mission(s) ouverte(s) · {missions.length} publiée(s) au total
                    {company.demo && " · profil de démonstration, données d'exemple"}
                    {!company.demo && company.verificationStatus !== "verified" && " · identité non encore vérifiée par Sellink"}
                  </p>
                </div>
              </div>

              <p className="mk-body" style={{ marginTop: "1.4rem" }}>
                {company.bio || "Cette entreprise n'a pas encore rédigé de présentation."}
              </p>

              <div className="mk-actions-row">
                <Link href={`/messages?to=${company.id}`} className="mk-btn mk-btn-primary mk-btn-sm">
                  <MessageSquare size={15} />Contacter l&apos;entreprise
                </Link>
                <Link href="/missions" className="mk-btn mk-btn-ghost mk-btn-sm">
                  Voir les missions <ArrowRight size={15} />
                </Link>
              </div>

              <dl className="mk-facts">
                {facts.map(([k, v, Icon]) => (
                  <div key={k} className="mk-fact">
                    <dt><Icon size={13} />{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </article>

            <section id="missions-entreprise" style={{ marginTop: "2.6rem", scrollMarginTop: "6rem" }} aria-labelledby="missions-entreprise-h">
              <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: ".8rem" }}>
                <h2 id="missions-entreprise-h" className="mk-h2">Missions de cette entreprise</h2>
                <span style={{ fontSize: ".9rem", fontWeight: 700, color: "var(--mk-faint)" }}>{open.length} ouverte(s)</span>
              </div>
              {open.length > 0 ? (
                <div className="mk-grid-2">
                  {open.map(m => <MkMissionCard key={m.id} m={m} />)}
                </div>
              ) : (
                <div className="mk-state">
                  <span className="mk-state-icon"><Search size={24} /></span>
                  <h2>Aucune mission publiée pour le moment</h2>
                  <p>Parcourez les autres missions ouvertes sur Sellink — inscription gratuite, votre part après chaque vente confirmée.</p>
                  <div className="mk-state-actions">
                    <Link href="/missions" className="mk-btn mk-btn-primary">Voir toutes les missions</Link>
                  </div>
                </div>
              )}
            </section>
          </div>

          <aside className="mk-aside">
            <div className="mk-aside-card is-accent">
              <p className="mk-h2" style={{ fontSize: "1.05rem" }}><Briefcase size={18} />Recruter vos commerciaux ?</p>
              <p className="mk-aside-sub">
                Publiez gratuitement vos missions et recevez des candidatures d&apos;agents de votre secteur.
                Vous payez commission seulement après une vente confirmée : partagée entre l&apos;agent et Sellink.
              </p>
              <Link href="/inscription?role=company" className="mk-btn mk-btn-primary mk-btn-block" style={{ marginTop: "1.1rem" }}>
                Créer un compte entreprise
              </Link>
              <Link href="/tarifs" className="mk-btn mk-btn-ghost mk-btn-sm mk-btn-block" style={{ marginTop: ".55rem" }}>
                Voir les tarifs
              </Link>
              <p style={{ fontSize: ".8rem", color: "var(--mk-faint)", marginTop: ".8rem", textAlign: "center", fontWeight: 700 }}>
                Inscription gratuite · sans engagement
              </p>
            </div>

            <div className="mk-aside-card">
              <p className="mk-h2" style={{ fontSize: "1rem" }}><ShieldCheck size={17} />Confiance</p>
              <ul className="mk-check-list">
                <li><ShieldCheck size={16} />Conditions écrites avant toute candidature.</li>
                <li><ShieldCheck size={16} />Confirmation de vente sous 7 jours.</li>
                <li><ShieldCheck size={16} />Litiges médiés par Sellink sous 10 jours ouvrés.</li>
              </ul>
              <p className="mk-note">
                Le badge « Vérifiée » signifie que l&apos;identité de l&apos;entreprise a été contrôlée par Sellink.
                Les profils « démo » sont des exemples et ne recrutent pas.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
