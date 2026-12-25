import Link from "next/link";
import { LegalShell } from "@/components/legal";

export const metadata = { alternates: { canonical: "/remboursement" }, title: "Annulation et remboursement", description: "Annulation ou retour sous 14 jours : la commission Sellink est annulée ou déduite du paiement suivant." };

export default function Page() {
  return (
    <LegalShell
      eyebrow="Paiements"
      title="Annulation et remboursement"
      description="Rien à rembourser avant une vente : la seule somme en jeu est la commission de 10 % après une vente confirmée."
      sections={[
        { id: "principe", heading: "Le principe", body: <>
          <p>L'inscription et la publication de missions sont gratuites : il n'y a donc rien à rembourser avant une vente. La seule somme en jeu est la commission de <b>10 %</b> après une vente confirmée (7 % commercial, 3 % Sellink).</p>
        </> },
        { id: "quatorze-jours", heading: "Annulation ou retour sous 14 jours", body: <>
          <p>Si le client annule ou retourne le produit sous <b>14 jours</b> après la confirmation de la vente, la commission est <b>annulée</b>. Si elle a déjà été versée, elle est déduite du paiement suivant.</p>
          <p>L'entreprise signale l'annulation avec une preuve (retour, remboursement client, annulation de commande).</p>
        </> },
        { id: "apres", heading: "Après 14 jours", body: <>
          <p>Le cas est traité en désaccord : preuves des deux parties, médiation Sellink sous <b>10 jours ouvrés</b>, décision enregistrée sur la plateforme.</p>
        </> },
        { id: "limites", heading: "Ce que Sellink ne fait pas", body: <>
          <p>Sellink ne détient pas les fonds et ne collecte pas de paiement par carte : il n'y a pas de séquestre à rembourser. Les paiements se font par virement, de l'entreprise vers le commercial et vers Sellink, sous 15 jours après confirmation.</p>
          <p>Une question sur un cas précis ? Écrivez-nous via la <Link href="/contact">page Contact</Link> ou consultez <Link href="/paiement">Comment le paiement fonctionne</Link>.</p>
        </> },
      ]}
    />
  );
}
