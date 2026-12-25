import Link from "next/link";
import { notFound } from "next/navigation";
import { Briefcase, Building2, CheckCircle2, Clock, Eye, Info, MapPin, ShieldCheck, TrendingUp } from "lucide-react";
import { db, publicUser, dbReady } from "@/lib/server";
import { fmtMAD, timeAgo } from "@/lib/store";
import { Avatar, Demo, MissionCard, StatusBadge } from "@/components/ui";

const fmtDate = (iso: string) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date(iso));
import { ApplyForm } from "@/components/mission/apply-form";
import { CommissionSimulator } from "@/components/mission/commission-simulator";
import { MissionActions } from "@/components/mission/mission-actions";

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

  return (
    <div className="container-x pt-8 pb-24 lg:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />

      <nav aria-label="Fil d'Ariane" className="text-sm font-semibold text-slate-500 flex items-center gap-2 flex-wrap">
        <Link href="/" className="hover:text-[#2563EB]">Accueil</Link><span aria-hidden>/</span>
        <Link href="/missions" className="hover:text-[#2563EB]">Missions</Link><span aria-hidden>/</span>
        <span className="text-slate-800 truncate max-w-72">{m.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-8 mt-6 items-start">
        <div className="min-w-0">
          <article className="card p-6 sm:p-9">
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
              <span className="text-slate-300" aria-hidden>•</span>
              <p className="text-sm text-slate-500 inline-flex items-center gap-1"><Clock size={13} />Publiée {timeAgo(m.createdAt)}</p>
              {typeof m.views === "number" && <p className="text-sm text-slate-500 inline-flex items-center gap-1"><Eye size={13} />{m.views + 1} vues</p>}
              {applicants > 0 && <p className="text-sm text-slate-500 inline-flex items-center gap-1"><Briefcase size={13} />{applicants} candidature(s)</p>}
            </div>

            <MissionActions missionId={m.id} title={m.title} />
            {company && (
              <div className="mt-2">
                <Link href={`/entreprises/${company.id}`} className="btn btn-o !py-2 text-sm"><Building2 size={15} />Voir l&apos;entreprise</Link>
              </div>
            )}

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
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mt-2.5">{label}</p>
                  <p className="font-bold text-sm mt-0.5">{value}</p>
                </div>
              ))}
            </div>
          </article>

          <section className="card p-6 sm:p-8 mt-6" aria-labelledby="commission-h">
            <h2 id="commission-h" className="font-extrabold text-xl flex items-center gap-2"><ShieldCheck size={20} className="text-emerald-600" />Comment vous êtes payé</h2>
            <p className="text-sm text-slate-600 mt-2">{m.commission}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4"><p className="text-xs font-extrabold uppercase tracking-wide text-emerald-700">Part agent</p><p className="text-2xl font-extrabold text-emerald-700 mt-1">7 %</p><p className="text-xs text-emerald-700/80 font-semibold">du montant confirmé</p></div>
              <div className="rounded-2xl bg-blue-50 border border-blue-100 p-4"><p className="text-xs font-extrabold uppercase tracking-wide text-[#2563EB]">Part Sellink</p><p className="text-2xl font-extrabold text-[#2563EB] mt-1">3 %</p><p className="text-xs text-[#2563EB]/80 font-semibold">service et médiation</p></div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4"><p className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Payé par</p><p className="text-2xl font-extrabold mt-1">Entreprise</p><p className="text-xs text-slate-500 font-semibold">virement sous 15 jours</p></div>
            </div>
            <CommissionSimulator />
            <p className="text-xs text-blue-100 mt-3 leading-relaxed">Confirmation de la vente sous 7 jours par l&apos;entreprise · virement sous 15 jours · annulation ou retour sous 14 jours : commission annulée. Sellink ne détient pas les fonds.</p>
          </section>

          <section id="postuler" className="card p-6 sm:p-8 mt-6 scroll-mt-24" aria-labelledby="apply-h">
            <h2 id="apply-h" className="font-extrabold text-xl">Postuler à cette mission</h2>
            <p className="text-sm text-slate-500 mt-1.5">Gratuit. Une seule candidature par mission — vous pouvez la retirer depuis votre tableau de bord.</p>
            <ApplyForm missionId={m.id} open={open} />
          </section>

          {related.length > 0 && (
            <section className="mt-10" aria-labelledby="similaires">
              <div className="flex items-end justify-between gap-3">
                <h2 id="similaires" className="font-extrabold text-xl">Missions similaires</h2>
                <Link href="/missions" className="text-sm font-bold text-[#2563EB]">Tout voir →</Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">{related.map(x => <MissionCard key={x.id} m={x} />)}</div>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 space-y-4">
          <div className="card p-6">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Rémunération</p>
            <p className="text-2xl font-extrabold mt-1">10 % <span className="text-base font-bold text-slate-500">après vente</span></p>
            <p className="text-sm text-slate-500 mt-1">7 % agent · 3 % Sellink · 0 MAD pour postuler</p>
            <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-sm font-semibold text-emerald-800">
              Exemple : {fmtMAD(10000)} de vente → {fmtMAD(700)} pour vous
            </div>
            {open ? (
              <a href="#postuler" className="btn btn-p w-full mt-4">Postuler maintenant</a>
            ) : (
              <Link href="/missions" className="btn btn-o w-full mt-4">Voir d&apos;autres missions</Link>
            )}
            <p className="text-xs text-slate-500 mt-3 text-center font-semibold">Inscription gratuite · sans engagement</p>
          </div>

          {company && (
            <div className="card p-6">
              <div className="flex items-center gap-3">
                <Avatar name={company.name} size={44} />
                <div className="min-w-0"><p className="font-bold truncate">{company.name}</p><p className="text-xs text-slate-500">{company.city} · {company.sector}</p></div>
              </div>
              <p className="text-sm text-slate-600 mt-3 line-clamp-3">{company.bio}</p>
              <div className="flex flex-wrap gap-2 mt-3 text-xs font-bold text-slate-500">
                <span>{activeMissions} mission(s) active(s)</span>
                {company.verificationStatus === "verified" && <span className="badge badge-green">Vérifiée</span>}
              </div>
              <Link href={`/entreprises/${company.id}`} className="btn btn-o w-full mt-4 !py-2 text-sm">Profil de l&apos;entreprise</Link>
              <p className="sr-only">{publicUser(company).name}</p>
            </div>
          )}

          <div className="card p-6">
            <p className="font-extrabold flex items-center gap-2"><Info size={16} className="text-[#2563EB]" />Bon à savoir</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li className="flex gap-2"><CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />Aucun frais, aucune exclusivité.</li>
              <li className="flex gap-2"><CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />Les conditions sont écrites avant de postuler.</li>
              <li className="flex gap-2"><CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />Litiges médiés par Sellink sous 10 jours ouvrés.</li>
            </ul>
            <p className="text-xs text-slate-500 mt-3">Publiée le {fmtDate(m.createdAt)}</p>
          </div>
        </aside>
      </div>

      {open && (
        <div className="lg:hidden fixed bottom-[calc(4.25rem+env(safe-area-inset-bottom))] inset-x-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur px-4 py-2.5 flex items-center gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Rémunération</p>
            <p className="text-sm font-extrabold truncate">10 % · {fmtMAD(700)} pour vous</p>
          </div>
          <a href="#postuler" className="btn btn-p !py-2.5 ms-auto shrink-0">Postuler</a>
        </div>
      )}
    </div>
  );
}
