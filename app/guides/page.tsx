import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { GUIDES } from "@/lib/guides";

export const metadata = {
  alternates: { canonical: "/guides" },
  title: "Guides — agent commercial au Maroc",
  description: "Statut d'agent indépendant au Maroc, commission 7 % + 3 %, vente en paiement à la livraison (COD) : les guides Sellink.",
};

export default function Page() {
  return (
    <div className="container-x py-10 lg:py-14">
      <header className="max-w-3xl">
        <p className="eyebrow">Guides Sellink</p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-2">Vendre en indépendant au Maroc, sans zones grises.</h1>
        <p className="text-slate-600 mt-3 leading-relaxed">Statut, commission, COD : trois guides courts, les règles exactes de la plateforme, zéro promesse inventée.</p>
      </header>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-9">
        {GUIDES.map(g => (
          <article key={g.slug} className="card card-hover p-6 flex flex-col">
            <span className="w-11 h-11 rounded-2xl bg-emerald-50 text-[#065F46] grid place-items-center"><BookOpen size={20} /></span>
            <h2 className="font-extrabold mt-3.5 leading-snug">{g.title}</h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed flex-1">{g.description}</p>
            <Link href={`/guides/${g.slug}`} className="btn btn-o !py-2 text-sm mt-4">Lire le guide <ArrowRight size={14} /></Link>
          </article>
        ))}
      </div>
      <div className="card p-6 mt-8 flex flex-wrap items-center gap-4 !bg-[#0B2E2A] !border-[#0B2E2A] text-white">
        <p className="font-bold flex-1 min-w-56 text-white">Prêt à tester ? Inscription gratuite, commission seulement après vente confirmée.</p>
        <Link href="/missions" className="btn btn-p !py-2.5 text-sm">Voir les missions</Link>
        <Link href="/simulateur" className="btn btn-white !py-2.5 text-sm">Simuler mon revenu</Link>
      </div>
    </div>
  );
}
