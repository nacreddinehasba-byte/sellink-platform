import Link from "next/link";
import { LegalShell } from "@/components/legal";

export const metadata = { alternates: { canonical: "/confidentialite" }, title: "Confidentialité", description: "Données Sellink : comptes, profils publics, messagerie privée, droits d'accès et de suppression, conformité loi 09-08 (CNDP)." };

export default function Page() {
  return (
    <LegalShell
      eyebrow="Vos données"
      title="Confidentialité"
      description="Ce que Sellink collecte, pourquoi, qui peut le voir, et comment vous gardez la main sur vos informations."
      sections={[
        { id: "securite", heading: "Sécurité des comptes", body: <>
          <p>Les mots de passe ne sont jamais stockés en clair : ils sont hachés côté serveur (scrypt avec sel aléatoire). La session utilise un cookie <b>httpOnly signé</b>, inaccessible au JavaScript de la page et révoqué à la déconnexion.</p>
          <p>Les actions sensibles sont limitées en fréquence pour prévenir les abus, et les requêtes intersites sont refusées.</p>
        </> },
        { id: "usage", heading: "Utilisation des données", body: <>
          <p>Les données du compte (profil, missions, candidatures, messages, ventes déclarées) servent uniquement au fonctionnement de la plateforme. Les messages et candidatures ne sont visibles que par les personnes concernées.</p>
          <p>Les profils publics montrent le nom, la ville, le secteur et la présentation. <b>L'email et le téléphone ne sont jamais affichés publiquement.</b></p>
        </> },
        { id: "droits", heading: "Vos droits", body: <>
          <p>Vous pouvez exporter l'ensemble de vos données en JSON depuis <Link href="/parametres">Profil et paramètres → Mes données</Link>, et supprimer définitivement votre compte avec votre mot de passe.</p>
          <p>Pour toute demande d'accès, de rectification ou d'effacement, écrivez-nous via la <Link href="/contact">page Contact</Link> : une référence de suivi est attribuée à chaque demande.</p>
        </> },
        { id: "conservation", heading: "Durées de conservation", body: <>
          <p>Les données de compte sont conservées tant que le compte est actif. En cas de suppression, le profil, les missions, les candidatures et les messages sont effacés ; les ventes confirmées restent comptabilisées pour la comptabilité.</p>
          <p>Les demandes de support sont conservées le temps du traitement puis de l'archivage légal.</p>
        </> },
        { id: "cookies", heading: "Cookies", body: <>
          <p>Sellink utilise un cookie de session strictement nécessaire au fonctionnement (authentification) et un stockage local pour mémoriser votre langue et votre choix de compte. Aucun cookie publicitaire ni traceur tiers n'est déposé.</p>
        </> },
      ]}
      note={{ title: "À faire relire avant lancement public", text: "Version de travail : durée de conservation, droit d'accès et de suppression, hébergement des données et conformité à la loi marocaine 09-08 (CNDP) doivent être validés par un professionnel avant d'accueillir de vrais utilisateurs." }}
    >
      <p className="mt-8 text-sm text-slate-500">Voir aussi : <Link href="/conditions">Conditions d'utilisation</Link> · <Link href="/mentions-legales">Mentions légales</Link> · <Link href="/contact">Contact</Link></p>
    </LegalShell>
  );
}
