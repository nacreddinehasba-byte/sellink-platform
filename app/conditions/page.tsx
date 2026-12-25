import Link from "next/link";
import { LegalShell } from "@/components/legal";

export const metadata = { alternates: { canonical: "/conditions" }, title: "Conditions d'utilisation", description: "Conditions Sellink : inscription gratuite, commission 10% après vente confirmée, virement sous 15 jours, annulation sous 14 jours." };

export default function Page() {
  return (
    <LegalShell
      eyebrow="Cadre juridique"
      title="Conditions d'utilisation"
      description="Les règles claires qui encadrent la mise en relation entre entreprises et commerciaux indépendants sur Sellink, au Maroc."
      sections={[
        { id: "service", heading: "Le service", body: <>
          <p>Sellink met en relation des entreprises et des commerciaux indépendants au Maroc. Sellink n'est pas l'employeur des commerciaux et ne garantit ni ventes ni revenus. Les montants sont exprimés en dirhams (MAD) avec le fuseau de référence Casablanca (GMT+1).</p>
          <p>L'inscription est gratuite pour les deux rôles (Entreprise et Commercial) et la publication de missions est gratuite. Aucun abonnement n'est vendu aujourd'hui.</p>
        </> },
        { id: "commission", heading: "Commission et paiement", body: <>
          <p>La commission est de <b>10 % du montant d'une vente confirmée</b>, hors livraison et taxes : <b>7 %</b> pour le commercial, <b>3 %</b> pour Sellink. C'est l'entreprise qui paie, par virement sous <b>15 jours</b> après confirmation. Le prix payé par le client final ne change pas.</p>
          <p>Sellink ne détient pas les fonds et ne collecte pas de paiement par carte : il n'y a pas de séquestre. Une commission n'est marquée « payée » qu'après déclaration du paiement par l'entreprise et confirmation de réception par le commercial. Détail : <Link href="/paiement">page Paiement</Link>.</p>
        </> },
        { id: "cod", heading: "Paiement à la livraison (COD)", body: <>
          <p>Le client peut payer l'entreprise <b>en espèces à la livraison</b> du produit ou du service vendu par le commercial. Les espèces du COD vont directement du client à l'entreprise ou à son livreur : Sellink ne les collecte pas et ne détient aucun fonds.</p>
          <p>Le COD ne modifie pas la commission : après paiement du client et confirmation de la vente, l'entreprise verse <b>10 %</b> (7 % commercial, 3 % Sellink) par virement sous <b>15 jours</b>. Tout surcoût COD ou frais de livraison est fixé et annoncé par l'entreprise avant la vente. En cas de refus ou de retour sous <b>14 jours</b>, la vente n'est pas confirmée et aucune commission n'est due.</p>
        </> },
        { id: "confirmation", heading: "Confirmation, annulation et litiges", body: <>
          <p>Le commercial déclare chaque vente avec une preuve. L'entreprise confirme ou refuse avec un motif sous <b>7 jours</b> ; sans réponse, le dossier passe en revue de litige, sans confirmation automatique.</p>
          <p>En cas d'annulation ou de retour du client sous <b>14 jours</b> après confirmation, la commission est annulée ou déduite du paiement suivant. Les désaccords sont médiés par Sellink sous <b>10 jours ouvrés</b>, preuves des deux parties à l'appui.</p>
          <p>Déclarer deux fois la même vente est interdit et peut entraîner une suspension du compte.</p>
        </> },
        { id: "responsabilites", heading: "Responsabilités", body: <>
          <p>Chaque utilisateur est responsable des informations de son profil, des missions qu'il publie et des ventes qu'il déclare. Les ventes déclarées sans preuve peuvent être refusées ou mises en litige.</p>
          <p>Les profils et missions marqués « démo » sont des exemples de démonstration, pas de vraies entreprises ni de vraies offres. Aucun avis client n'est publié tant qu'il n'est pas réel et vérifiable.</p>
        </> },
        { id: "fiscalite", heading: "Facturation et TVA", body: <>
          <p>Quand la TVA marocaine de 20 % s'applique à la facturation du service Sellink, elle est indiquée sur la facture. Chaque partie reste responsable de ses propres obligations fiscales et déclaratives.</p>
        </> },
      ]}
      note={{ title: "À faire relire avant lancement public", text: "Ces conditions sont une version de travail. Un professionnel du droit marocain doit valider : le statut des commerciaux indépendants, les contrats de commission, la facturation et la TVA, ainsi que la protection des données personnelles (loi 09-08 et CNDP)." }}
    >
      <p className="mt-8 text-sm text-slate-500">Voir aussi : <Link href="/mentions-legales">Mentions légales</Link> · <Link href="/confidentialite">Confidentialité</Link> · <Link href="/remboursement">Annulation et remboursement</Link> · <Link href="/contact">Contact</Link></p>
    </LegalShell>
  );
}
