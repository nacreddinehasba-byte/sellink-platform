import Link from "next/link";
import { LegalShell } from "@/components/legal";

export const metadata = { alternates: { canonical: "/mentions-legales" }, title: "Mentions légales", description: "Mentions légales de Sellink : service, contact, hébergement et responsabilités." };

export default function Page() {
  return (
    <LegalShell
      eyebrow="Informations légales"
      title="Mentions légales"
      description="Éditeur, contact, hébergement et responsabilités de la plateforme Sellink."
      sections={[
        { id: "service", heading: "Éditeur du service", body: <>
          <p><b>Service :</b> Sellink, marketplace commerciale qui met en relation des entreprises et des commerciaux indépendants au Maroc. Sellink n'est pas l'employeur des commerciaux et ne garantit ni ventes ni revenus.</p>
        </> },
        { id: "contact", heading: "Contact", body: <>
          <p><b>Email :</b> <a href="mailto:nacreddinehasba@gmail.com">nacreddinehasba@gmail.com</a><br /><b>WhatsApp :</b> <a href="https://wa.me/212600324491" target="_blank" rel="noopener noreferrer">0600 324491</a><br /><b>Formulaire :</b> <Link href="/contact">page Contact</Link></p>
        </> },
        { id: "zone", heading: "Zone et réglages", body: <>
          <p>Service pensé pour le Maroc. Montants en dirhams (MAD), fuseau de référence Casablanca (GMT+1), français en langue principale, arabe disponible.</p>
        </> },
        { id: "hebergement", heading: "Hébergement", body: <>
          <p>Site hébergé sur Vercel. Les données de démonstration marquées « démo » sont des exemples, pas de vraies entreprises ni de vraies offres.</p>
        </> },
        { id: "responsabilites", heading: "Responsabilités", body: <>
          <p>Chaque utilisateur répond des informations de son profil, des missions qu'il publie et des ventes qu'il déclare. Les conditions de chaque mission sont écrites sur la plateforme avant toute candidature.</p>
        </> },
      ]}
      note={{ title: "En cours de formalisation", text: "La forme juridique définitive, l'identifiant fiscal et les numéros d'enregistrement seront publiés ici dès qu'ils existeront. Aucun numéro n'est affiché tant qu'il n'est pas réel. Un professionnel du droit marocain doit valider ces mentions avant lancement public." }}
    >
      <p className="mt-8 text-sm text-slate-500">Voir aussi : <Link href="/conditions">Conditions d'utilisation</Link> · <Link href="/confidentialite">Confidentialité</Link> · <Link href="/remboursement">Annulation et remboursement</Link> · <Link href="/paiement">Paiement</Link></p>
    </LegalShell>
  );
}
