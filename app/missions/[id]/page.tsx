import "@/components/marketplace.css";
import { jsonLdSafe } from "@/lib/security";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Briefcase, Building2, CheckCircle2, Clock, Eye, Info, MapPin, Package,
  ShieldCheck, Target, TrendingUp, Users,
} from "lucide-react";
import { db, dbReady } from "@/lib/server";
import { fmtMAD, timeAgo } from "@/lib/store";
import { MkAvatar, MkDemoBadge, MkMissionCard, MkTrustBadge } from "@/components/mission/mission-card";
import { ApplyForm } from "@/components/mission/apply-form";
import { CommissionSimulator } from "@/components/mission/commission-simulator";
import { MissionActions } from "@/components/mission/mission-actions";
import { WhatsAppPitch } from "@/components/mission/pitch";
import { companyTrust } from "@/lib/trust";

const fmtDate = (iso: string) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date(iso));

// Fiche mission rendue côté serveur à chaque requête : contenu complet dans le HTML initial
// (SEO, partage, robots) et page « introuvable » correcte pour un identifiant inconnu.
// La personnalisation (sauvegarde, candidature) est gérée par des îlots clients.
export const dynamic = "force-dynamic";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://sellink-platform.vercel.app";

export default async function Page({ params }: { params: Promise<{ id: string }> }) { await dbReady();
  const { id } = await params;
  const d = db();
  const m = d.missions.find(x => x.id === id);
  if (!m) notFound();

  const company = d.users.find(u => u.id === m.companyId);
  const open = (m.status ?? "publiée") === "publiée";
  const related = d.missions.filter(x => x.id !== m.id && (x.status ?? "publiée") === "publiée" && (x.sector === m.sector || x.city === m.city)).slice(0, 3);
  const applicants = d.applications.filter(a => a.missionId === m.id).length;
  const coTrust = companyTrust(d.sales, m.companyId);
  const kitLinks = (m.kitLinks ?? "").split("\n").map(x=>x.trim()).filter(Boolean);
  const checklist = (m.kitChecklist ?? "").split("\n").map(x=>x.trim()).filter(Boolean);
  const activeMissions = company ? d.missions.filter(x => x.companyId === company.id && (x.status ?? "publiée") === "publiée").length : 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: m.title,
    description: m.description,
    datePosted: m.createdAt,
    employmentType: "CONTRACTOR",
    hiringOrganization: { "@type": "Organization", name: m.companyName, ...(company ? { url: `${SITE}/entreprises/${company.id}` } : {}) },
    jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: m.city, addressCountry: "MA" } },
    industry: m.sector,
    directApply: true,
    url: `${SITE}/missions/${m.id}`,
    ...(m.demo ? { isAccessibleForFree: true } : {}),
  };
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: SITE },
      { "@type": "ListItem", position: 2, name: "Missions", item: `${SITE}/missions` },
      { "@type": "ListItem", position: 3, name: m.title },
    ],
  };

  const facts = [
    { icon: Briefcase, label: "Type de contrat", value: m.contract || "Mission ponctuelle" },
    { icon: MapPin, label: "Zone", value: m.city },
    { icon: Users, label: "Mode de travail", value: m.mode || "À préciser avec l'entreprise" },
    { icon: Building2, label: "Secteur", value: m.sector },
    { icon: TrendingUp, label: "Rémunération", value: "Après vente confirmée" },
    { icon: Clock, label: "Publiée le", value: fmtDate(m.createdAt) },
  ];

  return (
    <div className="mk">
      <div className="mk-inner" style={{ paddingBottom: "7rem" }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSafe(jsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSafe(crumbs) }} />

        <nav aria-label="Fil d'Ariane" className="mk-crumbs">
          <Link href="/">Accueil</Link><span aria-hidden>/</span>
          <Link href="/missions">Missions</Link><span aria-hidden>/</span>
          <span className="mk-crumb-current">{m.title}</span>
        </nav>

        <div className="mk-detail-layout">
          <div style={{ minWidth: 0 }}>
            <article className="mk-article">
              <div className="mk-card-top">
                <span className="mk-badge mk-badge-sector">{m.sector}</span>
                <span className="mk-badge mk-badge-gray"><MapPin size={12} />{m.city}</span>
                {m.mode && <span className="mk-badge mk-badge-gray">{m.mode}</span>}
                <span className={`mk-badge ${open ? "mk-badge-open" : "mk-badge-gray"}`}>{m.status ?? "publiée"}</span>
                {m.demo && <MkDemoBadge />}
              </div>

              <h1 className="mk-h1">{m.title}</h1>

              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: ".7rem 1rem", marginTop: "1.1rem" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: ".6rem", minWidth: 0 }}>
                  {company && <MkAvatar name={company.name} size={38} square />}
                  <span style={{ fontWeight: 700, fontSize: ".94rem" }}>{m.companyName}</span>
                  {company && <MkTrustBadge u={company} feminine />}
                  {coTrust.paysOnTime && <span className="mk-badge mk-badge-open" title={`Délai moyen réel : ${coTrust.avgPaymentDays} jour(s) sur ${coTrust.paid} paiement(s)`}>Paie à temps ≤ 15 j</span>}
                </span>
                <span className="mk-meta" style={{ marginTop: 0 }}>
                  <span><Clock size={14} />Publiée {timeAgo(m.createdAt)}</span>
                  {typeof m.views === "number" && <span><Eye size={14} />{m.views + 1} vues</span>}
                  {applicants > 0 && <span><Briefcase size={14} />{applicants} candidature(s)</span>}
                </span>
              </div>

              <div className="mk-actions-row">
                <MissionActions missionId={m.id} title={m.title} />
                {company && (
                  <Link href={`/entreprises/${company.id}`} className="mk-btn mk-btn-ghost mk-btn-sm">
                    <Building2 size={15} />Voir l&apos;entreprise
                  </Link>
                )}
                {open && <a href="#postuler" className="mk-btn mk-btn-primary mk-btn-sm">Postuler</a>}
              </div>

              <hr className="mk-hr" />
              <h2 className="mk-h2">Description de la mission</h2>
              <div className="mk-body">{m.description}</div>

              {(company?.products || company?.targetCustomers) && (
                <>
                  <hr className="mk-hr" />
                  <h2 className="mk-h2">Produit, service et cible</h2>
                  <dl className="mk-facts mk-facts-2">
                    {company.products && (
                      <div className="mk-fact">
                        <dt><span className="mk-fact-icon"><Package size={15} /></span> Produit / service à vendre</dt>
                        <dd>{company.products}</dd>
                      </div>
                    )}
                    {company.targetCustomers && (
                      <div className="mk-fact">
                        <dt><span className="mk-fact-icon"><Target size={15} /></span> Clients cibles</dt>
                        <dd>{company.targetCustomers}</dd>
                      </div>
                    )}
                  </dl>
                </>
              )}

              <hr className="mk-hr" />
              <h2 className="mk-h2">Cadre de la mission</h2>
              <dl className="mk-facts">
                {facts.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="mk-fact">
                    <dt><span className="mk-fact-icon"><Icon size={15} /></span> {label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              {(company?.preferredProfiles || company?.targetCities) && (
                <dl className="mk-facts mk-facts-2">
                  {company.preferredProfiles && (
                    <div className="mk-fact">
                      <dt><span className="mk-fact-icon"><Users size={15} /></span> Profil recherché</dt>
                      <dd>{company.preferredProfiles}</dd>
                    </div>
                  )}
                  {company.targetCities && (
                    <div className="mk-fact">
                      <dt><span className="mk-fact-icon"><MapPin size={15} /></span> Zones ciblées</dt>
                      <dd>{company.targetCities}</dd>
                    </div>
                  )}
                </dl>
              )}
            </article>

            {(m.territoryCity || m.territoryDays) && (
              <section className="mk-section" aria-labelledby="territory-h">
                <h2 id="territory-h" className="mk-h2"><MapPin size={20} />Territoire protégé</h2>
                <p className="mk-body" style={{ whiteSpace: "normal" }}>
                  L&apos;entreprise réserve {m.territoryCity ? <><b>{m.territoryCity}</b></> : "cette zone"}
                  {m.territorySector ? <> · secteur <b>{m.territorySector}</b></> : ""}
                  {m.territoryDays ? <> pendant <b>{m.territoryDays} jours</b> au commercial accepté</> : ""} :
                  pas de concurrent Sellink sur votre zone pendant cette durée.
                </p>
              </section>
            )}
            {(m.kitText || kitLinks.length > 0) && (
              <section className="mk-section" aria-labelledby="kit-h">
                <h2 id="kit-h" className="mk-h2"><Package size={20} />Kit de vente de l&apos;entreprise</h2>
                {m.kitText && <div className="mk-body">{m.kitText}</div>}
                {kitLinks.length > 0 && (
                  <ul style={{ marginTop: ".9rem", display: "grid", gap: ".5rem" }}>
                    {kitLinks.map(l => {
                      const url = l.match(/https:\/\/\S+/)?.[0];
                      return <li key={l} style={{ fontSize: ".92rem" }}>{url
                        ? <a href={url} target="_blank" rel="noopener noreferrer" style={{ color: "var(--mk-accent-2)", fontWeight: 700 }}>{l}</a>
                        : l}</li>;
                    })}
                  </ul>
                )}
              </section>
            )}
            <section className="mk-section" aria-labelledby="commission-h">
              <h2 id="commission-h" className="mk-h2"><ShieldCheck size={20} />Comment vous êtes payé</h2>
              <p className="mk-body" style={{ whiteSpace: "normal" }}>{m.commission}</p>
              <div className="mk-split" aria-hidden="true">
                <div className="mk-split-agent" />
                <div className="mk-split-sellink" />
              </div>
              <div className="mk-split-legend">
                <div className="mk-split-cell is-agent">
                  <p className="mk-aside-label">Part agent</p>
                  <p className="mk-split-pct">Votre part</p>
                  <p className="mk-aside-sub">du montant confirmé, pour vous</p>
                </div>
                <div className="mk-split-cell is-sellink">
                  <p className="mk-aside-label">Part Sellink</p>
                  <p className="mk-split-pct">Part Sellink</p>
                  <p className="mk-aside-sub">service et médiation</p>
                </div>
                <div className="mk-split-cell">
                  <p className="mk-aside-label">Total payé par l&apos;entreprise</p>
                  <p className="mk-split-pct">Commission</p>
                  <p className="mk-aside-sub">virement sous 15 jours</p>
                </div>
              </div>
              <CommissionSimulator />
              <p className="mk-note">
                Confirmation de la vente sous 7 jours par l&apos;entreprise · virement sous 15 jours ·
                annulation ou retour sous 14 jours : commission annulée. Sellink ne détient pas les fonds.
              </p>
            </section>

            <section id="postuler" className="mk-section" aria-labelledby="apply-h">
              <h2 id="apply-h" className="mk-h2">Postuler à cette mission</h2>
              <p style={{ fontSize: ".92rem", color: "var(--mk-muted)", marginTop: ".5rem", lineHeight: 1.6 }}>
                {open
                  ? "Gratuit. Une seule candidature par mission — vous pouvez la retirer depuis votre tableau de bord."
                  : "Cette mission n'accepte plus de candidatures."}
              </p>
              <ApplyForm missionId={m.id} open={open} checklist={checklist} />
              {open && <Link href={`/commande/nouvelle?mission=${m.id}`} className="btn btn-p w-full mt-3 min-h-[44px] motion-pulse">Commander (COD) — payer à la livraison</Link>}
              <WhatsAppPitch title={m.title} companyName={m.companyName} city={m.city} sector={m.sector} />
            </section>

            {related.length > 0 && (
              <section style={{ marginTop: "2.6rem" }} aria-labelledby="similaires">
                <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: ".8rem" }}>
                  <h2 id="similaires" className="mk-h2">Missions similaires</h2>
                  <Link href="/missions" style={{ fontSize: ".9rem", fontWeight: 700, color: "var(--mk-accent-2)" }}>Tout voir →</Link>
                </div>
                <div className="mk-grid-2">
                  {related.map(x => <MkMissionCard key={x.id} m={x} />)}
                </div>
              </section>
            )}
          </div>

          <aside className="mk-aside">
            <div className="mk-aside-card is-accent">
              <p className="mk-aside-label">Rémunération</p>
              <p className="mk-aside-big">Commission <span>après vente confirmée</span></p>
              <p className="mk-aside-sub">partagée commercial / Sellink · 0 MAD pour postuler</p>
              <div className="mk-example">
                Exemple : {fmtMAD(10000)} de vente → {fmtMAD(700)} pour vous
              </div>
              {open ? (
                <a href="#postuler" className="mk-btn mk-btn-primary mk-btn-block" style={{ marginTop: "1.1rem" }}>Postuler maintenant</a>
              ) : (
                <Link href="/missions" className="mk-btn mk-btn-ghost mk-btn-block" style={{ marginTop: "1.1rem" }}>Voir d&apos;autres missions</Link>
              )}
              <p style={{ fontSize: ".8rem", color: "var(--mk-faint)", marginTop: ".8rem", textAlign: "center", fontWeight: 700 }}>
                Inscription gratuite · sans engagement
              </p>
            </div>

            {company && (
              <div className="mk-aside-card">
                <div style={{ display: "flex", alignItems: "center", gap: ".8rem" }}>
                  <MkAvatar name={company.name} size={46} square />
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontWeight: 800, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{company.name}</p>
                    <p style={{ fontSize: ".8rem", color: "var(--mk-faint)", marginTop: ".15rem" }}>{company.city} · {company.sector}</p>
                  </div>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: ".45rem", marginTop: ".9rem" }}>
                  <MkTrustBadge u={company} feminine />
                  <span className="mk-badge mk-badge-gray">{activeMissions} mission(s) active(s)</span>
                </div>
                {company.bio && (
                  <p style={{ fontSize: ".9rem", color: "var(--mk-muted)", lineHeight: 1.65, marginTop: ".9rem", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                    {company.bio}
                  </p>
                )}
                <Link href={`/entreprises/${company.id}`} className="mk-btn mk-btn-ghost mk-btn-sm mk-btn-block" style={{ marginTop: "1.1rem" }}>
                  Profil de l&apos;entreprise
                </Link>
              </div>
            )}

            <div className="mk-aside-card">
              <p className="mk-h2" style={{ fontSize: "1rem" }}><Info size={17} />Bon à savoir</p>
              <ul className="mk-check-list">
                <li><CheckCircle2 size={16} />Aucun frais, aucune exclusivité.</li>
                <li><CheckCircle2 size={16} />Les conditions sont écrites avant de postuler.</li>
                <li><CheckCircle2 size={16} />Litiges médiés par Sellink sous 10 jours ouvrés.</li>
              </ul>
              <p className="mk-note">Publiée le {fmtDate(m.createdAt)}</p>
            </div>
          </aside>
        </div>
      </div>

      {open && (
        <div className="mk-mobile-apply">
          <div style={{ minWidth: 0 }}>
            <p className="mk-aside-label">Rémunération</p>
            <p style={{ fontSize: ".9rem", fontWeight: 800, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              Commission après vente confirmée
            </p>
          </div>
          <a href="#postuler" className="mk-btn mk-btn-primary mk-btn-sm">Postuler</a>
        </div>
      )}
    </div>
  );
}
