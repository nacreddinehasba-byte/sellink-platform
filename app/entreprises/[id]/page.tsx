"use client";
import { use } from "react";
import Link from "next/link";
import { useDB, Demo, Verified, Empty, MissionCard, Avatar } from "@/components/ui";
import { Building2, MapPin, Globe, MessageSquare, ShieldCheck, ArrowRight, Briefcase, Package, Target } from "lucide-react";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { db } = useDB();
  if (!db) return <div className="container-x py-16"><div className="skeleton-shimmer h-80 rounded-3xl" /></div>;
  const u = db.users.find(x => x.id === id && x.role === "company");
  if (!u) return <div className="max-w-2xl mx-auto px-4 py-16"><Empty text="Entreprise introuvable." cta="Voir les entreprises" href="/entreprises" /></div>;

  const missions = db.missions.filter(m => m.companyId === id);
  const open = missions.filter(m => (m.status ?? "publiée") === "publiée");
  const facts: [string, string, React.ComponentType<{ size?: number }>][] = [
    ["Secteur", u.sector, Building2],
    ["Ville", u.city, MapPin],
    ["Site web", u.website || "—", Globe],
    ["Produits", u.products || "—", Package],
    ["Clients cibles", u.targetCustomers || "—", Target],
  ];

  return (
    <div className="container-x py-8 lg:py-12">
      <nav aria-label="Fil d'Ariane" className="text-sm font-semibold text-slate-500 flex items-center gap-2">
        <Link href="/entreprises" className="hover:text-[#2563EB]">Entreprises</Link><span>/</span><span className="text-slate-800">{u.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-7 mt-6 items-start">
        <div className="min-w-0">
          <div className="card p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-4">
              <Avatar name={u.name} size={76} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl sm:text-3xl font-extrabold">{u.name}</h1>{u.demo && <Demo />}{u.verificationStatus === "verified" && <Verified />}</div>
                <p className="text-slate-500 mt-1">{u.sector} · {u.city}</p>
                <p className="text-xs font-bold text-slate-500 mt-1">{open.length} mission(s) ouverte(s) · membre depuis {u.id.slice(0, 4) === "u" ? "2024" : "2024"}</p>
              </div>
            </div>
            <p className="mt-5 leading-relaxed text-slate-700 whitespace-pre-line">{u.bio || "Cette entreprise n'a pas encore rédigé de présentation."}</p>

            <div className="flex flex-wrap gap-2 mt-5">
              <Link href={`/messages?to=${u.id}`} className="btn btn-p !py-2 text-sm"><MessageSquare size={15} />Contacter l'entreprise</Link>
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
          </div>

          <section className="mt-10">
            <div className="flex items-end justify-between gap-3">
              <h2 className="text-xl font-extrabold">Missions de cette entreprise</h2>
              <span className="text-sm font-bold text-slate-500">{open.length} ouverte(s)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">{open.map(m => <MissionCard key={m.id} m={m} />)}</div>
            {open.length === 0 && <div className="mt-4"><Empty text="Aucune mission publiée pour le moment. Suivez cette entreprise pour être alerté." cta="Voir toutes les missions" href="/missions" /></div>}
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 space-y-4">
          <div className="card p-6">
            <p className="font-extrabold flex items-center gap-2"><Briefcase size={16} className="text-[#2563EB]" />Recruter vos commerciaux ?</p>
            <p className="text-sm text-slate-600 mt-2">Publiez gratuitement vos missions et recevez des candidatures d'agents de votre secteur. Vous payez 10 % seulement après une vente confirmée.</p>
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
