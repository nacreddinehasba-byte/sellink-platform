import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Compass, LifeBuoy, Search } from "lucide-react";

export const metadata: Metadata = { title: "Page introuvable", robots: { index: false, follow: false } };

const suggestions: [string, string][] = [
  ["/missions", "Missions commerciales"],
  ["/agents", "Agents commerciaux"],
  ["/entreprises", "Entreprises"],
  ["/tarifs", "Tarifs et commission"],
  ["/comment-ca-marche", "Comment ça marche"],
  ["/faq", "Questions fréquentes"],
];

export default function NotFound() {
  return (
    <div className="container-x py-16 lg:py-24">
      <div className="max-w-2xl mx-auto text-center">
        <span className="w-14 h-14 rounded-2xl bg-blue-50 text-[#2563EB] grid place-items-center mx-auto"><Compass size={26} /></span>
        <p className="eyebrow mt-5">Erreur 404</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-2">Cette page n'existe pas (ou plus).</h1>
        <p className="text-slate-600 mt-3 leading-relaxed">Le lien est peut-être ancien, ou l'adresse contient une faute de frappe. Voici par où continuer.</p>
        <div className="flex flex-wrap gap-2 justify-center mt-6">
          <Link href="/" className="btn btn-p">Retour à l'accueil <ArrowRight size={15} /></Link>
          <Link href="/missions" className="btn btn-o"><Search size={15} />Chercher une mission</Link>
          <Link href="/contact" className="btn btn-o"><LifeBuoy size={15} />Signaler un problème</Link>
        </div>
        <div className="card p-5 mt-8 text-start">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Pages les plus utiles</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mt-3">
            {suggestions.map(([href, label]) => (
              <Link key={href} href={href} className="flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-[#2563EB] py-1.5">
                <ArrowRight size={13} className="text-[#2563EB]" />{label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
