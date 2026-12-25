import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Briefcase, Building2, Globe, MapPin, MessageSquare, Package, ShieldCheck, Target } from "lucide-react";
import { db, dbReady } from "@/lib/server";
import { Avatar, Demo, Empty, MissionCard, Verified } from "@/components/ui";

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
  const facts: [string, string, React.ComponentType<{ size?: number }>][] = [
    ["Secteur", company.sector, Building2],
    ["Ville", company.city, MapPin],
    ["Site web", company.website || "—", Globe],
    ["Produits", company.products || "—", Package],
    ["Clients cibles", company.targetCustomers || "—", Target],
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name,
    description: company.bio?.slice(0, 300),
    address: { "@type": "PostalAddress", addressLocality: company.city, addressCountry: "MA" },
    ...(company.website ? { url: company.website } : { url: `${SITE}/entreprises/${company.id}` }),
    ...(open.length ? { numberOfEmployees: undefined } : {}),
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
    <div className="container-x py-8 lg:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <nav aria-label="Fil d'Ariane" className="text-sm font-semibold text-slate-500 flex items-center gap-2 flex-wrap">
        <Link href="/entreprises" className="hover:text-[#2563EB]">Entreprises</Link><span aria-hidden>/</span><span className="text-slate-800">{company.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-7 mt-6 items-start">
        <div className="min-w-0">
          <article className="card p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-4">
              <Avatar name={company.name} size={76} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl sm:text-3xl font-extrabold">{company.name}</h1>{company.demo && <Demo />}{company.verificationStatus === "verified" && <Verified />}</div>
                <p className="text-slate-500 mt-1">{company.sector} · {company.city}</p>
                <p className="text-xs font-bold text-slate-500 mt-1">{open.length} mission(s) ouverte(s) · {missions.length} publiée(s) au total</p>
              </div>
            </div>
            <p className="mt-5 leading-relaxed text-slate-700 whitespace-pre-line">{company.bio || "Cette entreprise n'a pas encore rédigé de présentation."}</p>

            <div className="flex flex-wrap gap-2 mt-5">
              <Link href={`/messages?to=${company.id}`} className="btn btn-p !py-2 text-sm"><MessageSquare size={15} />Contacter l&apos;entreprise</Link>
              <Link href="/missions" className="btn btn-o !py-2 text-sm">Voir les missions <ArrowRight size={15} /></Link>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-7">
              {facts.map(([k, v, Icon]) => (
                <div key={k} className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
                  <dt className="text-xs font-extrabold uppercase tracking-wide text-slate-500 inline-flex items-center gap-1.5"><Icon size={13} />{k}</dt>
                  <dd className="mt-1 font-bold text-sm break-words">{v}</dd>
                </div>
              ))}
            </dl>
          </article>

          <section className="mt-10" aria-labelledby="missions-entreprise">
            <div className="flex items-end justify-between gap-3">
              <h2 id="missions-entreprise" className="text-xl font-extrabold">Missions de cette entreprise</h2>
              <span className="text-sm font-bold text-slate-500">{open.length} ouverte(s)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">{open.map(m => <MissionCard key={m.id} m={m} />)}</div>
            {open.length === 0 && <div className="mt-4"><Empty text="Aucune mission publiée pour le moment. Suivez cette entreprise pour être alerté." cta="Voir toutes les missions" href="/missions" /></div>}
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 space-y-4">
          <div className="card p-6">
            <p className="font-extrabold flex items-center gap-2"><Briefcase size={16} className="text-[#2563EB]" />Recruter vos commerciaux ?</p>
            <p className="text-sm text-slate-600 mt-2">Publiez gratuitement vos missions et recevez des candidatures d&apos;agents de votre secteur. Vous payez 10 % seulement après une vente confirmée.</p>
            <Link href="/inscription?role=company" className="btn btn-p w-full mt-4">Créer un compte entreprise</Link>
            <Link href="/tarifs" className="btn btn-o w-full mt-2 !py-2 text-sm">Voir les tarifs</Link>
          </div>
          <div className="card p-6">
            <p className="font-extrabold flex items-center gap-2"><ShieldCheck size={16} className="text-emerald-600" />Confiance</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>Conditions écrites avant toute candidature.</li>
              <li>Confirmation de vente sous 7 jours.</li>
              <li>Litiges médiés par Sellink sous 10 jours ouvrés.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
