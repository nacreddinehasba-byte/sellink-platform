import Link from "next/link";
import { LifeBuoy, Rocket, Briefcase, Wallet, ShieldCheck, MessageSquare, ArrowRight, CheckCircle2 } from "lucide-react";

export const metadata = { alternates: { canonical: "/aide" }, title: "Centre d'aide", description: "Aide Sellink : compte, missions, candidatures, ventes et commissions." };

const guides: { icon: React.ComponentType<{ size?: number }>; title: string; text: string; steps: string[]; href: string; cta: string }[] = [
  { icon: Rocket, title: "Créer un compte", text: "Inscription gratuite, en tant qu'entreprise ou commercial indépendant.", steps: ["Choisissez votre rôle", "Complétez ville, secteur, langues", "Téléphone +212 · ICE/RC pour les entreprises"], href: "/inscription", cta: "S'inscrire" },
  { icon: Briefcase, title: "Publier une mission", text: "Tableau de bord → Publier une mission. Mettez en pause, fermez ou rouvrez à tout moment.", steps: ["Décrivez produit, zone et objectifs", "Précisez qui paie la commission", "Publiez : c'est gratuit et immédiat"], href: "/dashboard#publier", cta: "Publier" },
  { icon: MessageSquare, title: "Postuler à une mission", text: "Missions → ouvrir une mission → envoyer votre message. Une seule candidature par mission.", steps: ["Filtrez par ville et secteur", "Lisez les conditions écrites", "Envoyez un message concret"], href: "/missions", cta: "Voir les missions" },
  { icon: Wallet, title: "Déclarer une vente", text: "Après une candidature acceptée : tableau de bord → Déclarer une vente, avec référence client et preuve.", steps: ["Référence client (facture, bon)", "L'entreprise confirme, refuse ou ouvre un litige", "Commission calculée après confirmation"], href: "/dashboard#vente", cta: "Déclarer" },
  { icon: CheckCircle2, title: "Commissions", text: "10 % après vente confirmée : 7 % commercial, 3 % Sellink. Le paiement est déclaré par l'entreprise puis confirmé par le commercial.", steps: ["Virement sous 15 jours après confirmation", "« Payée » seulement après confirmation de réception", "Annulation sous 14 jours : commission annulée"], href: "/paiement", cta: "Comprendre" },
  { icon: ShieldCheck, title: "Problème ou litige", text: "Utilisez le statut litige sur la vente concernée et contactez-nous via la page Contact.", steps: ["Réunissez vos preuves", "Médiation sous 10 jours ouvrés", "Décision enregistrée sur la plateforme"], href: "/contact", cta: "Contacter" },
];

export default function Page() {
  return (
    <div className="container-x py-10 lg:py-14">
      <header className="max-w-3xl">
        <p className="eyebrow">Centre d'aide</p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-2">Tout ce qu'il faut pour démarrer.</h1>
        <p className="text-slate-600 mt-3 leading-relaxed">Des guides courts, les règles de commission et les bons réflexes. Une question précise ? La FAQ répond en quelques secondes.</p>
        <div className="flex flex-wrap gap-2 mt-5">
          <Link href="/faq" className="btn btn-p !py-2.5 text-sm">Rechercher dans la FAQ <ArrowRight size={15} /></Link>
          <Link href="/contact" className="btn btn-o !py-2.5 text-sm"><LifeBuoy size={15} />Contacter le support</Link>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-9">
        {guides.map(({ icon: Icon, title, text, steps, href, cta }) => (
          <article key={title} className="card card-hover p-6 flex flex-col">
            <span className="w-11 h-11 rounded-2xl bg-blue-50 text-[#FB923C] grid place-items-center"><Icon size={20} /></span>
            <h2 className="font-extrabold mt-3.5">{title}</h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{text}</p>
            <ol className="mt-3 space-y-1.5 text-sm text-slate-600 flex-1">
              {steps.map((st, i) => <li key={st} className="flex gap-2"><span className="text-[#FB923C] font-extrabold text-xs mt-0.5">{i + 1}</span>{st}</li>)}
            </ol>
            <Link href={href} className="btn btn-o !py-2 text-sm mt-4">{cta} <ArrowRight size={14} /></Link>
          </article>
        ))}
      </div>

      <div className="card p-6 mt-8 flex flex-wrap items-center gap-4 !bg-[#0A1128] !border-[#0A1128] text-white">
        <LifeBuoy size={22} className="text-emerald-300" />
        <p className="font-bold flex-1 min-w-56">Besoin d'une réponse humaine ? Chaque demande reçoit une référence de suivi.</p>
        <Link href="/contact" className="btn btn-white !py-2 text-sm">Ouvrir une demande</Link>
      </div>
    </div>
  );
}
