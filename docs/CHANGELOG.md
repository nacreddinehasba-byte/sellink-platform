# Sellink — Journal des changements

## 2026-12-25 — Adaptation mobile complète + refonte du paiement
- **Cause racine du débordement horizontal corrigée** : les classes du design system
  (`.btn`, `.card`, `.input`, `.badge`…) étaient définies hors `@layer`, elles écrasaient donc
  les utilitaires Tailwind (`hidden`, `!px-3`, `truncate`, `min-w-0`). Elles sont désormais dans
  `@layer components` (avec les bases dans `@layer base`), ce qui répare le menu mobile, les
  boutons et tous les ajustements responsives d'un coup.
- **En-tête mobile repensé** : logo compact, sélecteur de langue resserré, libellé « S'inscrire »
  sur petit écran, menu déroulant en panneau plein écran avec tous les liens + langue, fermeture
  automatique à la navigation et via Échap. Liens secondaires masqués entre 1024 et 1280 px pour
  ne plus déborder à 1024 px.
- **Barre d'onglets mobile** (fixe, 5 entrées) : Accueil · Missions · Agents · Espace/Compte ·
  Assistant (ouvre le chatbot, qui n'est plus une pastille flottante en travers du contenu).
  Espace réservé `env(safe-area-inset-bottom)` et marge compensatoire dans le pied de page.
- **Paiement / commissions : page entièrement reconstruite** (`app/paiement/page.tsx`) en 7 blocs
  avec sommaire collant : simulateur (préréglages, curseur, répartition 7/3, reste entreprise,
  copie du récapitulatif), parcours en 5 étapes (responsable + délai), 6 statuts expliqués,
  facturation avec exemple de facture `SLK-2026-0042`, preuves acceptées + zone de dépôt locale,
  tableau moyens/délais, FAQ et CTA final.
- **Mobile sur toutes les pages** : tableaux dans des conteneurs défilants (`.table-wrap`),
  grilles en `minmax(0,1fr)` (fin des colonnes qui poussent la page à 1 500 px), messagerie en
  une seule colonne (liste ↔ conversation avec retour), filtres repliables avec `aria-expanded`,
  onglets paramètres sur 3 colonnes, barre d'action « Postuler » collante sur les fiches mission,
  pied de page réorganisé (contacts pleine largeur, plus de lien de 430 px), champs à 16 px sur
  mobile pour éviter le zoom iOS, cibles tactiles ≥ 44 px.
- **PWA / mobile** : `app/manifest.ts` (nom, icônes, raccourcis Missions/Agents/Paiement),
  `viewport-fit=cover`, `theme-color`, `appleWebApp`, `formatDetection`, `maximumScale`.
- **Sécurité / DX** : la CSP bloquait `eval` en développement (hydratation cassée, toutes les
  pages restaient en squelette) — `'unsafe-eval'` ajouté uniquement hors production ;
  `poweredByHeader: false` (plus de `X-Powered-By`).
- **Vérifications** : build 35 routes, `tsc` propre, suite de parcours **134/134** (7 assertions
  ajoutées), et 25 routes mesurées à 360 / 390 / 768 / 1024 / 1440 px — **zéro débordement
  horizontal** (contre 48 px sur mobile et 113 px à 1024 px avant).

## 2026-12-25 — Revue complète + correctifs (voir docs/REVIEW-2026-12-25.md)
- **CSP** : les polices Google étaient bloquées en production (`style-src`/`font-src`) —
  autorisation de `fonts.googleapis.com` et `fonts.gstatic.com`, ajout `object-src 'none'`
  et `upgrade-insecure-requests`. La typographie premium s'affiche désormais réellement.
- **SEO** : métadonnées par route (`missions`, `agents`, `entreprises`, `connexion`,
  `inscription`, `tarifs`) et `generateMetadata` dynamique pour les fiches mission / agent /
  entreprise (titre, description, canonical, OpenGraph, `noindex` sur les profils démo).
- **Titres** : suppression du double suffixe (« FAQ — Sellink · Sellink »).
- **404 brandée** (`app/not-found.tsx`) en français, avec actions et raccourcis.
- **Pages privées** (`dashboard`, `messages`, `parametres`, `admin`) en `noindex`.
- **Recherche d'accueil** : le filtre de type de mission (Terrain / À distance / Hybride) est
  maintenant transmis à `/missions`.
- **Données structurées** : ajout d'un JSON-LD `WebSite` + `SearchAction`.
- **Tests** : assertions obsolètes corrigées et harnais rendu rejouable (IP synthétique par
  exécution, le rate limit par IP bloquait la seconde exécution), suite à **127/127**.
- Reste à traiter (documenté et priorisé) : PostgreSQL/Prisma, emails Resend, rendu serveur
  des fiches, uploads de preuves, contrastes AA, image de partage.

## 2026-12-25 — Refonte premium & pilotage entreprise
- **Design system premium** (`app/globals.css`) : palette navy/bleu/émeraude,
  cartes arrondies, boutons (`btn-p`, `btn-o`, `btn-ghost`, `btn-white`,
  `btn-dark`, `btn-danger`), formulaires, badges, tableaux, squelettes de
  chargement, animations douces, styles d'accessibilité (focus visible,
  `prefers-reduced-motion`, skip link).
- **Accueil reconstruite** : hero avec recherche à onglets (missions / agents),
  statistiques réelles avec états de chargement, double CTA, aperçu marketplace,
  calculateur de commission, missions à la une, secteurs, parcours en 4 étapes,
  blocs entreprise/commercial, démonstration du matching, transparence, FAQ, CTA.
- **Pilotage entreprise** : entonnoir de conversion, performance par mission
  (vues, candidatures, acceptées, ventes, CA), taux de réponse, top KPI,
  commissions dues, export CSV candidatures/ventes, modèles de mission,
  aperçu en direct, simulateur de commission, duplication de mission.
- **Analytics** : champ `Mission.views`, action `trackView` (jamais pour le
  propriétaire), action `duplicateMission` (copie en publiée, 0 vue).
- **Pipeline candidatures** : filtres par statut, recherche, score de
  correspondance, dates lisibles, messagerie directe.
- **Pages refondues** : `/missions` (barre de recherche + filtres collants +
  états vides), `/missions/[id]` (deux colonnes, simulateur, entreprise,
  missions similaires, candidature guidée), `/agents` (filtres, comparaison à
  une mission, shortlist), `/agents/[id]` (profil, correspondance, invitation),
  `/entreprises` et `/entreprises/[id]`, `/connexion` (panneau valeur + accès
  démo), `/tarifs` (simulateur), `/parametres` (sections + mot de passe +
  export/suppression), `/messages` (messagerie deux volets), `/contact`,
  `/aide`, `/faq`, `/admin`.
- **Pages légales** : composant partagé `LegalShell` (sommaire, sections
  numérotées, encart de validation, liens croisés) pour conditions,
  confidentialité, mentions légales, annulation/remboursement.
- **Sécurité / comptes** : action `changePassword` (mot de passe actuel vérifié,
  nouveau haché avec scrypt, notification), sessions stables en développement
  via `SESSION_SECRET`, `views:0` à la publication.
- **Routage** : `/commerciaux` redirige vers `/agents` (suppression du doublon),
  `/commerciaux/[id]` vers `/agents/[id]`, sitemap nettoyé.
- Build de production vérifié (toutes les routes), parcours testés en local :
  connexion démo, publication, duplication, compteur de vues, changement de
  mot de passe puis reconnexion.

## 2026-12-23 — Redesign complet (milestones 1-6)
- Nouvelle section **Agents commerciaux** : /agents (recherche ville/secteur/
  langue/disponibilité/expérience) et /agents/[id] (profil complet, vie privée,
  invitation), même système de profils que /commerciaux (conservé).
- **Matching transparent** « Trouver le bon agent » : score de démonstration
  expliqué (secteur 40, ville 30, compétences 20, langues 10), pas d'IA opaque.
- Navigation : Agents commerciaux, Tarifs, À propos ajoutés.
- Homepage : aperçu marketplace dans le hero (missions/profils réels, démo
  étiquetée), agents à la une, témoignages fictifs étiquetés « démo fictive ».
- Candidatures : expérience/compétences au formulaire, statut « retirée »
  (retrait + re-candidature), badges de statut partout.
- Dashboard : barre latérale par rôle, graphique des ventes, commissions
  estimées vs payées distinguées. Messages avec horodatage.
- **Administration** /admin : tableaux utilisateurs/missions/ventes/support,
  pause/republication, arbitrage des litiges. Accès réservé au compte dont
  l'email = variable SELLINK_ADMIN_EMAIL (à définir par le propriétaire).
- Seed démo enrichi (4 agents, 3 missions, tous étiquetés démo).
- Tests : 104/104. Scénario démo complet vérifié par les tests : inscription
  entreprise + agent → mission → candidature → acceptation → message →
  vente 10 000 DH → commission 700/300/1 000 → paiement déclaré → réception.

## 2026-12-23 — Homepage 3.0
- Homepage reconstruite : hero « Vendez plus. Recrutez zéro. », double CTA,
  recherche réelle vers /missions (mot-clé, secteur, ville, type dans l'URL),
  calculateur de commission interactif, missions réelles (démo étiquetée,
  états chargement/erreur/vide), 15 secteurs (comptes réels seulement),
  4 étapes, sections entreprises/commerciaux, profils réels/démo étiquetés,
  confiance/transparence, FAQ 6, CTA final par rôle.
- Aucune statistique ni témoignage inventés : section avantages à la place.
- Navigation : Accueil ajouté, état actif, menu mobile ; footer 4 colonnes
  sans réseaux sociaux ni contact fictifs.
- Missions : champ mode (Terrain / À distance / Hybride) à la publication,
  filtre type sur /missions, filtres synchronisés dans l'URL.
- Tests : 95/95. Titres/CTA traduits FR/EN/AR RTL, corps détaillé FR.

## 2026-12-23 — Master prompt, Phase 1 (local, non poussé)
- Vie privée : email/téléphone/ICE/RC visibles seulement par leur
  propriétaire (avant : exposés à tout visiteur via `/api/data`).
- Jeton de réinitialisation du mot de passe corrigé (avant : le jeton
  stocké ne correspondait jamais à celui envoyé).
- Missions : statuts publiée / en pause / fermée / archivée, édition,
  pause/fermeture/réouverture depuis le tableau de bord ; candidature
  refusée sur mission non publiée ; mission en pause cachée du public.
- Favoris missions (sauvegarder/retirer), affichés au tableau de bord.
- Export des données personnelles (JSON) et suppression de compte avec
  confirmation par mot de passe, dans Paramètres.
- Pages Tarifs et Centre d'aide ajoutées (liens pied de page + sitemap).
- Garde-fous : candidature déjà décidée non modifiable, vente payée
  verrouillée, paiement non déclarable deux fois, favori inexistant refusé.
- Statut de vérification `unverified` à l'inscription (aucun badge affiché
  sans vérification réelle).
- Documentation complète (10 fichiers) + copie du master prompt dans `docs/`.
- Tests : 57/57 (41 avant + 16 nouveaux). Build 27 routes OK.

## 2026-12-23 — Audit + Sprint 01 (local)
Auth serveur scrypt + cookie httpOnly, ventes/commissions/litiges,
notifications, invitations, recherche/tri/pagination, champs Maroc,
payeur de commission configurable, docs Phase 1.

## 2026-12-23 — Inscription gratuite
« 0 DH entrée » remplacé par « Inscription gratuite » partout.

## 2026-12-23 — Plateforme initiale
Design A corporate navy, annuaires, dashboards, messagerie, FR/EN/AR RTL.
Repo GitHub public `sellink-platform`, déploiement Vercel.
