import Link from "next/link";
import { LegalShell } from "@/components/legal";

export const metadata = {
  alternates: { canonical: "/cookies" },
  title: "Cookies et stockage local",
  description:
    "Cookies Sellink : un seul cookie de session strictement nécessaire, aucun traceur publicitaire, et ce qui est mémorisé dans votre navigateur (langue, brouillon d'inscription, historique de l'assistant).",
};

export default function Page() {
  return (
    <LegalShell
      eyebrow="Transparence"
      title="Cookies et stockage local"
      description="Sellink n'utilise ni cookie publicitaire, ni traceur tiers, ni profil comportemental. Voici la liste exacte de ce qui est déposé sur votre appareil, et comment l'effacer."
      sections={[
        {
          id: "essentiels",
          heading: "Cookie de session (indispensable)",
          body: (
            <>
              <p>
                Le cookie principal est <code>sellink-session</code>. Si la double authentification est activée, un second cookie temporaire <code>sellink_totp_pending</code> (signé, httpOnly, 5 minutes, limité aux routes d'authentification) relie l'étape mot de passe/OAuth à l'étape code, puis il est effacé. Il contient un identifiant de session signé,
                <b> httpOnly</b> (inaccessible au JavaScript de la page), <b>SameSite=Lax</b> et <b>Secure</b> en production.
                Il sert uniquement à vous garder connecté.
              </p>
              <p>
                Durée : 7 jours, ou jusqu'à la déconnexion. Le supprimer vous déconnecte immédiatement, sans autre effet.
              </p>
              <p>
                Base légale : intérêt légitime / exécution du service — ce cookie est <b>strictement nécessaire</b>, il ne
                requiert donc pas de consentement préalable au sens de la loi 09-08.
              </p>
            </>
          ),
        },
        {
          id: "local",
          heading: "Stockage local (fonctionnel)",
          body: (
            <>
              <p>Trois clés sont enregistrées dans votre navigateur, jamais transmises au serveur :</p>
              <ul className="list-disc ps-5 space-y-1">
                <li><code>sellink-loc</code> — la langue choisie (FR, EN, AR) pour vous la servir à la prochaine visite.</li>
                <li><code>sellink-signup</code> — le brouillon du formulaire d'inscription, pour ne pas tout perdre si vous fermez l'onglet.</li>
                <li><code>sellink:chat:v2</code> — l'historique de vos échanges avec l'assistant, conservé chez vous uniquement.</li>
              </ul>
              <p>
                Supprimez-les à tout moment depuis <Link href="/parametres">Profil et paramètres</Link> (bouton
                « Effacer les données locales ») ou via les réglages de votre navigateur.
              </p>
            </>
          ),
        },
        {
          id: "mesure",
          heading: "Mesure d'audience",
          body: (
            <>
              <p>
                Sellink mesure la fréquentation avec un <b>compteur interne</b> : à chaque page visitée, un compteur
                anonyme est incrémenté (chemin de la page + jour). Aucune adresse IP, aucun identifiant, aucune
                empreinte de navigateur n'est enregistrée, et aucun cookie n'est déposé.
              </p>
              <p>
                Le navigateur envoie au maximum <b>un signal par page et par session</b> (mémorisé en mémoire d'onglet,
                effacé à la fermeture). Si votre navigateur transmet <code>Do Not Track</code>, aucune mesure n'est
                envoyée.
              </p>
              <p>
                Résultat visible uniquement par l'administrateur de la plateforme, sous forme de totaux (pages
                les plus vues sur 7 et 30 jours).
              </p>
            </>
          ),
        },
        {
          id: "tiers",
          heading: "Services tiers",
          body: (
            <>
              <p>
                Les polices d'affichage sont chargées depuis Google Fonts (<code>fonts.googleapis.com</code>), ce qui
                transmet votre adresse IP à Google au premier affichage. Ce chargement est <b>non bloquant</b> : la page
                s'affiche immédiatement avec les polices du système. Aucun autre service tiers (analytics, publicité,
                réseau social) n'est appelé.
              </p>
              <p>
                Si vous préférez éviter cette requête, bloquez <code>fonts.googleapis.com</code> : le site reste
                parfaitement utilisable.
              </p>
            </>
          ),
        },
        {
          id: "desactiver",
          heading: "Comment tout effacer",
          body: (
            <>
              <p>
                <b>Ordinateur</b> : Paramètres du navigateur → Confidentialité → Cookies et données de sites → rechercher
                « sellink » → supprimer. <b>Android / iOS</b> : Paramètres du navigateur → Données des sites → Sellink →
                effacer.
              </p>
              <p>
                Vous pouvez aussi vous déconnecter depuis le menu de votre compte : le cookie de session est révoqué côté
                serveur, il devient inutilisable même s'il reste sur l'appareil.
              </p>
            </>
          ),
        },
        {
          id: "contact",
          heading: "Vos droits et contact",
          body: (
            <>
              <p>
                Pour toute question sur les cookies ou vos données personnelles, écrivez-nous via la page{" "}
                <Link href="/contact">Contact</Link> : chaque demande reçoit une référence de suivi. Les modalités
                complètes figurent dans la <Link href="/confidentialite">politique de confidentialité</Link>.
              </p>
              <p>
                Les traitements sont déclarés conformément à la loi marocaine 09-08 relative à la protection des données
                à caractère personnel (CNDP).
              </p>
            </>
          ),
        },
      ]}
      note={{
        title: "Version de travail",
        text: "Ce document décrit l'état réel du code au 25 décembre 2026. Il doit être relu par un juriste avant un lancement commercial, en même temps que les conditions d'utilisation.",
      }}
    >
      <p className="mt-8 text-sm text-slate-500">
        Voir aussi : <Link href="/conditions">Conditions d&apos;utilisation</Link> ·{" "}
        <Link href="/confidentialite">Confidentialité</Link> · <Link href="/mentions-legales">Mentions légales</Link> ·{" "}
        <Link href="/contact">Contact</Link>
      </p>
    </LegalShell>
  );
}
