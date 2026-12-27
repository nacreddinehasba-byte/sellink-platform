import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Award, ShieldCheck } from "lucide-react";
import { db, dbReady } from "@/lib/server";
import { repTrust, certCode } from "@/lib/trust";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  await dbReady();
  const { id } = await params;
  const agent = db().users.find(x => x.id === id && x.role === "rep");
  if (!agent) return {};
  return {
    title: `Certificat vérifiable — ${agent.name}`,
    description: `Ventes confirmées Sellink de ${agent.name} (${agent.city} · ${agent.sector}), vérifiables en ligne.`,
    alternates: { canonical: `/certificat/${agent.id}` },
  };
}

/** Certificat public vérifiable : uniquement des ventes confirmées réelles.
 *  Code déterministe + lien de cette page (aucun service QR externe). */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await dbReady();
  const { id } = await params;
  const d = db();
  const agent = d.users.find(x => x.id === id && x.role === "rep");
  if (!agent) notFound();
  const trust = repTrust(d.sales, agent.id);
  const code = certCode(agent.id, trust.confirmed);
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://sellink-platform.vercel.app";

  return (
    <div className="container-x py-10 lg:py-14">
      <div className="max-w-2xl mx-auto">
        <section className="card p-7 sm:p-10 text-center !bg-[#070D1F] !border-[#070D1F] text-white relative overflow-hidden" aria-label="Certificat Sellink">
          <span className="w-16 h-16 rounded-3xl bg-[#F97316] grid place-items-center mx-auto"><Award size={30} /></span>
          <p className="eyebrow mt-5 !text-[#FB923C]">Certificat Sellink vérifiable</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-2">{agent.name}</h1>
          <p className="text-slate-300 mt-1.5">{agent.title || "Agent commercial indépendant"} · {agent.city} · {agent.sector}</p>
          {agent.demo && <p className="mt-3 inline-block rounded-full bg-amber-400/15 text-amber-300 text-xs font-extrabold px-3 py-1">Profil de démonstration</p>}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-8 text-start">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <p className="text-3xl font-extrabold text-[#FB923C]">{trust.confirmed}</p>
              <p className="text-xs font-bold text-slate-300 mt-1">Vente(s) confirmée(s) sur Sellink</p>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <p className="text-3xl font-extrabold text-[#FB923C]">{trust.confirmationRate !== null ? `${trust.confirmationRate} %` : "—"}</p>
              <p className="text-xs font-bold text-slate-300 mt-1">Taux de confirmation{trust.decided ? ` (${trust.decided} décision(s))` : " (pas encore de décision)"}</p>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <p className="text-3xl font-extrabold text-[#FB923C]">{trust.avgPaymentDays !== null ? `${trust.avgPaymentDays} j` : "—"}</p>
              <p className="text-xs font-bold text-slate-300 mt-1">Délai moyen de paiement reçu</p>
            </div>
          </div>

          {trust.label === "nouveau" && (
            <p className="text-sm text-slate-300 mt-6">Nouveau sur Sellink : aucune vente confirmée pour le moment — ce certificat se remplira avec des résultats réels, jamais inventés.</p>
          )}

          <div className="mt-8 rounded-2xl bg-white/5 border border-dashed border-white/20 p-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1.5"><ShieldCheck size={14} /> Code de vérification</p>
            <p className="font-mono font-extrabold text-lg mt-1.5 tracking-wide">{code}</p>
            <p className="text-xs text-slate-400 mt-1.5 break-all">{site}/certificat/{agent.id}</p>
          </div>
        </section>

        <div className="flex flex-wrap gap-2 justify-center mt-6">
          <Link href={`/agents/${agent.id}`} className="btn btn-o min-h-11">Voir le profil complet</Link>
          {agent.cvUrl && <a href={agent.cvUrl} target="_blank" rel="noopener noreferrer" className="btn btn-o min-h-11">Voir le CV</a>}
          <Link href="/missions" className="btn btn-p min-h-11">Missions ouvertes</Link>
        </div>
        <p className="text-xs text-slate-400 text-center mt-5 leading-relaxed">
          Chiffres calculés en direct depuis les ventes confirmées par les entreprises sur Sellink (retours sous 14 jours exclus).
          Partagez ce lien : quiconque l&apos;ouvre voit les mêmes chiffres et le même code.
        </p>
      </div>
    </div>
  );
}
