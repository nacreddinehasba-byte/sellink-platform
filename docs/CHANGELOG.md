## 2026-12-25 (10) — Reçu de vente imprimable (PDF via le navigateur)

### Le besoin réel
Demander un virement à un commercial sans document, c'est un rapprochement bancaire au téléphone.
Chaque vente produit désormais un **reçu imprimable** : `Ctrl+P` (ou Partager → Imprimer sur mobile)
l'enregistre en PDF, sans dépendance ni service tiers.

### Ce que contient le reçu (`/facture/[saleId]`)
- référence de virement `SLK-AAAA-NNNN`, mission, entreprise, commercial, référence client, dates,
  statuts de vente et de paiement ;
- le détail des montants : vente, commission 10 %, part commercial 7 %, part Sellink 3 %, et le
  net à verser ;
- la preuve déclarée et le nom de la pièce jointe s'ils existent ;
- ICE / RC de l'entreprise quand ils sont renseignés (utile en comptabilité marocaine) ;
- une mention explicite : **ce document n'est pas une facture fiscale** — Sellink n'encaisse pas les
  fonds, prétendre le contraire serait faux.

### Accès et confidentialité
- Réservé aux **deux parties de la vente** et à l'administrateur ; un tiers reçoit « Reçu
  indisponible », un visiteur anonyme est renvoyé vers la connexion.
- Page en `noindex`, jamais dans le sitemap, aucune donnée envoyée à un tiers.
- Rendu serveur (les montants ne transitent pas par du JS client).

### Détails d'implémentation
- Styles `@media print` : navigation, tab bar mobile et pied de page masqués, ombres retirées.
- Lien « Reçu imprimable » ajouté sur chaque vente du tableau de bord.
- Le reçu reste lisible même si le commercial a changé de nom depuis : les données sont figées à la
  déclaration (nom du déclarant, intitulé de mission, montants).

### Vérifications
- **291 assertions** de parcours (+10) : accès anonyme sans fuite, accès entreprise, présence de la
  référence, détail 7 %/3 %, mention « pas une facture fiscale », `noindex`, refus à un tiers.
- 15 tests unitaires · `tsc` propre · lint 0 erreur.

## 2026-12-25 (9) — PostgreSQL vérifié de bout en bout (PGlite)

### Le doute levé
Au sprint précédent, le chemin PostgreSQL était écrit mais **jamais exécuté** faute de base
joignable. C'est maintenant testé pour de vrai, sans installer PostgreSQL : **PGlite** (PostgreSQL
compilé en WebAssembly) est exposé sur un port TCP compatible avec le protocole `pg`, donc le vrai
pilote `pg` s'y connecte.

`npm run test:pg` prouve, dans l'ordre :
1. démarrage de l'application avec `DATABASE_URL`, création de la table ;
2. une inscription est **répliquée** (révision qui monte, écriture horodatée) ;
3. **une seconde instance au répertoire vide** retrouve ce compte — c'est l'hydratation réelle ;
4. le mot de passe du compte migré fonctionne (état complet, pas partiel).

Résultat : **10 assertions, 0 échec**, exécutées aussi par la CI.

### Deux bugs trouvés par ce test
- **Verrou d'erreur définitif** : au premier échec de connexion, l'instance ne retentait plus jamais.
  Remplacé par une **reconnexion à délai croissant** (2 s → 5 s → 15 s → 60 s), avec
  `retryInSeconds` exposé dans `/api/health`. Indispensable quand la base démarre après l'application.
- **Variables d'environnement inertes en test** : sans `SELLINK_DATA_DIR`, deux instances partagent
  le même fichier SQLite, donc un test d'hydratation pouvait « réussir » sans PostgreSQL. Le
  répertoire de données est désormais isolable, et le test vérifie réellement l'instance neuve.

### Outillage
- `scripts/pglite-server.mjs` + `npm run pg:dev` : PostgreSQL jetable en local (aucune installation).
- `npm run test:pg` : intégration complète, ajoutée à la CI après le build.
- `docs/POSTGRES.md` mis à jour : ce qui est prouvé, et ce qui ne l'est pas (TLS, latence, coupures,
  concurrence entre instances).

### Vérifications
- 10 assertions PostgreSQL + **281 assertions de parcours** + 15 tests unitaires · `tsc` propre · lint 0 erreur.

## 2026-12-25 (8) — Sprint F : PostgreSQL, mesure d'audience, e-mail, paiement

### PostgreSQL : réplication réelle, sans casser le rendu serveur
`db()` est synchrone (26 appelants, dont des composants serveur) : brancher un client asynchrone
obligeait à tout réécrire. Le choix retenu est une **réplication write-behind** :
`dbReady()` hydrate l'état depuis PostgreSQL au démarrage, la mémoire reste la source de vérité de
l'instance, et chaque écriture est répliquée après un regroupement de 300 ms.
- Nouveau `lib/pg.ts` (pool, création de table, hydratation, flush, statut).
- **Garde-fou** : tant que l'hydratation n'a pas eu lieu, `persist()` refuse d'écrire — impossible
  d'écraser la base distante avec des données de démonstration.
- `await dbReady()` ajouté aux 15 points d'entrée (routes API, fiches, sitemap, `/statut`).
- `/api/health` expose `storage.postgres` (`off` / `ok` / `error`, révision, dernière écriture).
- `npm run db:migrate`, `npm run db:import`, `npm run db:status` + `docs/POSTGRES.md`.
- **Non vérifié** : aucune base PostgreSQL n'est joignable depuis cet environnement, donc le chemin
  connecté n'a pas été exécuté pour de vrai. Ce qui est testé : le mode sans `DATABASE_URL`, la
  dégradation propre et les scripts.

### Mesure d'audience maison (aucun cookie, aucun traceur tiers)
- Compteur SQLite `pageviews(path, day, count)` + `POST /api/track` (origine vérifiée, limite 90/min,
  chemins techniques ignorés, aucune IP conservée).
- `PageTracker` : un envoi **par page et par session**, `sendBeacon`, respect de `Do Not Track`.
- Carte « Trafic » dans l'administration (vues 7/30 jours, pages les plus vues).
- `/cookies` documente la mesure et la façon de la refuser.

### E-mail : SPF, DKIM, DMARC
- `scripts/email-dns.mjs` (`npm run email:dns`) : liste les enregistrements à créer et peut interroger
  le DNS réellement (`--check`).
- `docs/EMAIL-DNS.md` : enregistrements, sélecteur DKIM, vérification par `Authentication-Results`.
- Nouvelle documentation des variables (`SELLINK_MAIL_DOMAIN`, `DKIM_SELECTOR`, `DMARC_POLICY`,
  `PG_NO_SSL`, `PG_POOL_MAX`).

### Paiement : référence de virement + décision écrite
- Chaque vente reçoit une **référence `SLK-AAAA-NNNN`** affichée aux deux parties, à rappeler dans le
  libellé du virement (rapprochement bancaire possible sans tableur).
- `docs/PAIEMENT.md` : ce qui est implémenté, les deux options (virement vérifié / prestataire), ce
  qu'il resterait à faire pour un encaissement automatique, et pourquoi « ne pas décider » est un choix.

### Vérifications
- **279 assertions** de parcours, 0 échec · 15 tests unitaires · `tsc --noEmit` propre · lint 0 erreur.
- Nouveaux contrôles : santé PostgreSQL, `/api/track` (nominal, route technique en 204, origine
  étrangère en 403, aucun `Set-Cookie`), tracker monté et respectant DNT, page cookies à jour,
  scripts et documentation d'exploitation présents, format de la référence de vente.

## 2026-12-25 (7) — Sprint E : tarifs multilingues et honnêteté des pages légales

### `/tarifs` traduite FR / EN / AR
- Page commerciale entièrement branchée sur le dictionnaire : titres, deux cartes d'offre,
  simulateur de commission, règles (frais, paiement vérifié, annulation), notes TVA et devise —
  **37 clés** (`pricingPage.*`).
- Les deux listes d'avantages ne sont plus des tableaux figés en français : elles sont rendues
  depuis les clés traduites.
- Renommage `pricing.*` → `pricingPage.*` pour ne pas heurter la section tarifs de l'accueil
  (clés déjà existantes) : `tsc` détectait la collision.

### Pages légales : pas de fausse traduction
- Un document juridique traduit à la va-vite est un risque, pas un progrès. Les quatre pages légales
  restent **en français** (langue de référence), avec un **bandeau explicite** affiché uniquement
  en EN/AR : « ce document n'est disponible qu'en français ; en cas de litige, la version française
  fait foi ».
- Le bandeau est un **îlot client** (`LegalLangNotice`) : les pages légales restent rendues côté
  serveur (une première tentative avec `useLocale` dans `LegalShell` faisait échouer le prérendu de
  `/conditions` — corrigé avant livraison).

### Vérifications
- **264 assertions** de parcours, 0 échec · 15 tests unitaires · `tsc --noEmit` propre · lint 0 erreur.
- Nouveaux contrôles : `/tarifs` traduite et sans liste figée, bandeau légal présent, avertissement
  traduit dans les trois langues, pages légales toujours server-rendered.

## 2026-12-25 (6) — Sprint D : multilingue des pages publiques

### Bug de fond corrigé : le sélecteur de langue ne traduisait que la navigation
`useLocale` gardait **un état par composant** : cliquer sur « English » dans la barre de navigation
changeait les libellés du menu, mais la page (`Missions`, `Agents`, `Entreprises`, accueil…)
restait en français — exactement le constat d'audit « un visiteur arabophone bascule en RTL puis lit
du français ». La langue est désormais un **état global partagé** (abonnement unique), persisté dans
`sellink-loc`, appliqué à `<html lang>` et `<html dir>`.

### Pages de découverte traduites (FR / EN / AR)
- `/missions`, `/agents`, `/entreprises` : titres, sous-titres, placeholders, libellés ARIA, tris,
  panneaux de filtres, compteurs, états vides, messages d'erreur et appels à l'action — **42 clés
  ajoutées** dans les trois langues (`list.*`, `agents.*`, `companies.*`).
- La parité des dictionnaires est garantie par le typage : `Record<TranslationKey, string>` fait
  échouer `tsc` si une clé manque dans une langue.
- La langue reste **100 % côté client** (aucune URL `/en/…`, aucune duplication d'index) : choix
  assumé, documenté dans l'audit.

### Correction de conformité
- La page `/cookies` et le bouton « Effacer les données locales » citaient une clé inexistante
  (`sellink:lang`). Les vraies clés sont `sellink-loc`, `sellink-signup`, `sellink:chat:v2`, et elles
  sont maintenant exposées par une constante unique (`LOCAL_STORAGE_KEYS`) utilisée par la page
  légale et par les paramètres — plus de divergence possible.

### Vérifications
- Suite de parcours : **256 assertions, 0 échec** (parité des dictionnaires, absence de texte figé
  dans les trois listes, rendu des titres traduits, clé de langue unique).
- 15 tests unitaires verts, `tsc --noEmit` propre, `npm run lint` 0 erreur.

## 2026-12-25 (5) — Sprint C : performance, conformité, tests unitaires

### Performance
- **Assistant chargé à la demande** : le panneau et son moteur (44 Ko) quittent le bundle commun
  (chargé sur *toutes* les pages) pour un chunk séparé, téléchargé au premier clic, à la première
  interaction ou après 12 s. Le bouton flottant reste identique avant chargement.
  Mesure : dépendances du layout **528 484 → 487 342 octets** bruts (−14,6 Ko gzip par page).
- **Polices non bloquantes** : Google Fonts n'est plus une feuille de style bloquante
  (`media="print"` + bascule immédiate, préconnexions conservées, repli `<noscript>`). La page
  s'affiche avec la pile système, la police arrive ensuite.
- `next/font` (auto-hébergement) testé puis écarté : il exige un accès réseau à Google **au build**,
  ce qui casserait les builds hors ligne. Repli documenté.

### Conformité (loi 09-08 / CNDP)
- Nouvelle page **`/cookies`** : cookie de session `sellink_session` (httpOnly, SameSite=Lax, Secure
  en prod), les trois clés de stockage local (`sellink:lang`, `sellink-signup`, `sellink:chat:v2`),
  le service tiers (Google Fonts) et la procédure d'effacement. Reliée au pied de page, au sommaire
  légal et au sitemap, avec canonical.
- Bouton **« Effacer les données locales »** dans Profil et paramètres → Mes données (avec note
  explicative et lien vers `/cookies`).

### Moteur de correspondance
- Comparaison **insensible aux accents** : « cosmetiques » correspond désormais à « Cosmétiques »
  (normalisation NFD), casse et espaces superflus ignorés.

### Qualité
- **15 tests unitaires** (`node:test`, sans dépendance) sur le score de correspondance, le moteur de
  l'assistant (FR/EN/Darija, fautes de frappe, repli honnête, aucune promesse de paiement immédiat)
  et le formatage monétaire. Script `npm run test:unit`, exécuté par la CI avant le build.
- Suite de parcours portée à **238 assertions** (page cookies, non-blocage des polices, chunk
  séparé de l'assistant, action locale).

### Corrections d'audit (vérifications refaites)
- Les **polyfills Next sont servis en `noModule`** : aucun navigateur moderne ne les télécharge.
  Le constat « 110 Ko de polyfills » de l'audit était mesuré sur le fichier, pas sur le réseau.
- Les **champs de formulaire sont tous étiquetés** (label englobant via `Field`, `aria-label`, ou
  `htmlFor`) après vérification outillée des 19 candidats ; seul le champ anti-robots est
  volontairement `aria-hidden`.

## 2026-12-25 (4) — Remédiation de l'audit (sprints A et B)

### Rendu côté serveur et référencement
- **Fiches mission, agent et entreprise converties en composants serveur** : `h1`, description,
  compétences, missions et **JSON-LD** (`JobPosting`, `Person`, `Organization`, `BreadcrumbList`)
  présents dans le HTML initial, plus de squelettes de chargement pour les robots ni pour les
  aperçus de partage (WhatsApp, LinkedIn).
- Les interactions personnelles sont isolées dans cinq **îlots clients** autonomes
  (`ApplyForm`, `MissionActions`, `CommissionSimulator`, `AgentActions`, `InviteForm`) qui lisent
  eux-mêmes le store : les pages restent statiques côté serveur.
- **Sitemap dynamique** généré depuis la base : 137 URLs (contre 15 statiques), fiches incluses,
  `lastModified` réel par entité.
- **Filtres d'URL** sur `/missions` (`?q`, `?city`, `?sector`, `?mode`) et `/agents`
  (`?q`, `?city`, `?sector`, `?lang`, `?mission`) : liens partageables et indexables.
- Identifiant inconnu : page **404 complète** (« Cette page n'existe pas ») et `noindex`
  (Next 15 diffuse le document en flux ; le code HTTP reste 200, comportement documenté).

### Sécurité et API
- Cookie de session **`Secure` en production** + avertissement explicite si `SESSION_SECRET` manque.
- `/api/:path*` : `Cache-Control: private, no-store, max-age=0` (plus de données personnelles en cache).
- **Profil public assaini** (`publicProfile`) : e-mail, téléphone, ICE et RC ne sont plus sérialisés
  vers le navigateur (fuite détectée par les tests sur la fiche agent).
- `/admin` fermé par un **layout serveur** et sorti de l'index ; page de connexion passée en
  enveloppe serveur, boutons de démonstration conditionnés par `SELLINK_DEMO_PASSWORD`.
- Purge des jetons de vérification et notifications à chaque ouverture de la base.
- `zod` porté en **4.6.7** ; reste 2 avis `npm audit` hérités de `next` (correctif en 15.5+).

### Exploitation et qualité
- **Sauvegarde** `scripts/backup.mjs` (checkpoint WAL + copie + rotation `--keep`), testée.
- **CI GitHub Actions** : lint, typage strict, typage + code mort, build, sauvegarde, démarrage du
  serveur, suite de parcours complète.
- **ESLint 9 (flat config) + Prettier** ajoutés (`npm run lint`, `npm run format`), zéro erreur.
- Suite de tests portée de 195 à **220 assertions** (rendu serveur, JSON-LD, 404, filtres d'URL,
  sitemap, no-store, garde `/admin`, sauvegarde, CI, outillage).

## 2026-12-25 (3) — Revue complète du site

- Nouveau document **`docs/AUDIT-COMPLET-2026-12-25.md`** : notes par axe (design 9, mobile 9, contenu 8,5,
  parcours 8,5, SEO 5,5, performance 6, accessibilité 7,5, sécurité 8, industrialisation 7, conformité 6),
  note globale **8,1/10**, 30 constats vérifiés et plan en 3 sprints.
- Constats principaux vérifiés : fiches mission/agent/entreprise rendues côté client (`h1=0`,
  10 squelettes dans le HTML initial), filtres `?city=`/`?sector=`/`?q=` ignorés, sitemap statique
  (15 URLs, 0 fiche), canonical global, aucune sauvegarde ni CI, cookie `Secure` conditionnel,
  `/api/data` sans `Cache-Control`, jetons e-mails et notifications sans purge, ~595 Ko de JS
  dont 110 Ko de polyfills, 2 vulnérabilités hautes (`zod`, `postcss`).
- Note de la revue précédente corrigée : 9,3 → **8,1** (le SEO et l'industrialisation n'étaient pas mesurés).

## 2026-12-25 (2) — Assistant v2, robustesse, SEO et nettoyage

### Assistant Sellink v2
- **Moteur réécrit** (`lib/chatbot.ts`) : normalisation FR/EN/Darija/AR (`e-mail` = `email`),
  28 synonymes, tolérance aux fautes de frappe (distance d'édition ≤ 1), extraction de montants
  (`20 000`, `20.000`, `20k`, chiffres arabo-indiens), détection ville/secteur, arbitrage
  intention vs FAQ pondéré (une intention explicite pèse 3×).
- **8 sujets ajoutés** : déclarer une vente, preuves jointes, e-mail de vérification, mot de passe
  oublié, facture/comptabilité, installation PWA, langues/RTL, vie privée (CNDP), sécurité/arnaques.
- **Interface repensée** (`components/chatbot.tsx`) : plein écran mobile avec verrou de scroll,
  indicateur de frappe, historique local (`localStorage`), suggestions contextuelles, liens d'action,
  « Parler à un humain », réinitialisation, `aria-live`, anneau de focus, `prefers-reduced-motion`.
- **`POST /api/chat`** : même moteur côté serveur (clients mobiles, tests, intégrations), 40 req/min,
  aucune question stockée.

### Robustesse
- `app/error.tsx` : erreur applicative avec référence `digest`, « Réessayer », accueil, support.
- `app/global-error.tsx` : panne du layout racine, page autonome.
- `app/loading.tsx` : transition entre routes avec squelettes (`aria-busy`).

### SEO & confiance
- `app/opengraph-image.tsx` + `app/twitter-image.tsx` : carte 1200×630 générée à la volée (marque,
  promesse, 4 preuves), `alt` renseigné.
- `app/faq/layout.tsx` : métadonnées + données structurées **FAQPage** (24 questions).
- `app/statut` : page publique d'état (stockage, e-mails, sessions, volumétrie), lien en pied de page.
- `docs/API_DOCUMENTATION.md` : assistant, e-mails, preuves, santé documentés.

### Accessibilité et propreté
- 93 occurrences de `text-slate-400` (2,6:1 sur blanc) passées en `text-slate-500` (4,6:1) ;
  textes du hero et du pied de page repassés en `slate-300`/`slate-400` sur fond navy (≥ 7:1).
- `.focus-ring` ajouté et appliqué aux contrôles de l'assistant ; écran de chargement annoncé.
- Suppressions : dossier `designs/` (maquettes mortes), imports inutilisés (`tsc --noUnusedLocals`
  propre), `OPTIONS`/`void db` de la route de vérification, libellés redondants.

### Vérifications
- `tsc --noEmit` **et** `--noUnusedLocals --noUnusedParameters` propres · build **40 routes**.
- Suite parcours : **195 assertions, 195 réussies** (+32), dont 23 formulations FR/Darija/AR/EN
  de l'assistant, l'image OG (1200×630 réelle), le balisage FAQPage et la page d'état.

## 2026-12-25 — P0 infrastructure : persistance durable, e-mails réels, preuves stockées

**Objectif** : rendre le site lançable pour de vrai, sans changer l'expérience visible.
Les trois blocages P0 de `docs/REVIEW-2026-12-25.md` sont levés.

### Persistance
- Nouveau `lib/persist.ts` : **SQLite natif de Node 22** (`node:sqlite`, mode WAL, `busy_timeout`,
  écriture transactionnelle) — zéro dépendance npm, zéro service externe.
- Repli automatique sur le fichier JSON si le runtime n'expose pas `node:sqlite` (Node < 22.3).
- **Migration douce** : un `data/sellink.json` existant est importé une seule fois dans SQLite.
- `db()` / `persist()` conservent leur signature : les ~10 points d'appel n'ont pas bougé.
- `/api/health` expose désormais `storage.driver`, `storage.durable`, `email.provider` et la volumétrie.
- `prisma/schema.prisma` aligné sur le runtime : modèles `Document`, `EmailToken`, `User.emailVerifiedAt`,
  `Sale.evidenceDocId` — prêt pour PostgreSQL/Supabase en multi-instances.

### E-mails (vérification + réinitialisation)
- `lib/email.ts` : envoi **Resend** (`RESEND_API_KEY`) avec appel HTTP direct et timeout 8 s ;
  sans clé, l'e-mail est **persisté dans une outbox** et journalisé — plus aucun envoi silencieux.
- Gabarits HTML + texte : bienvenue, vérification, réinitialisation, et 6 événements de vente
  (déclarée, confirmée, refusée, litige, paiement déclaré, payé).
- Inscription : e-mails de bienvenue et de vérification envoyés **avant** la réponse (pas de promesse
  non attendue qui serait coupée en serverless).
- `GET/POST /api/auth/verify` : jeton à usage unique (24 h, SHA-256 stocké, un seul actif par type),
  redirection vers `/parametres?email=verifie` ou réponse JSON.
- `POST /api/auth/resend` : renvoi limité à 3 par heure.
- Réinitialisation : lien réellement envoyé (`/reinitialiser?token=…`), page dédiée en rendu serveur,
  mot de passe à 8 caractères minimum, jeton invalidé après usage.

### Preuves de vente (fin du « texte seulement »)
- `POST /api/documents` : session obligatoire, **5 Mo max**, PDF/JPG/PNG **vérifiés par magic bytes**
  (un `.txt` renommé en `.pdf` est refusé), empreinte SHA-256, id aléatoire, 20 dépôts/heure.
- `GET /api/documents/[id]` : accès réservé au propriétaire, à l'entreprise de la vente ou à l'admin ;
  `Content-Disposition` inline, `Cache-Control: private, no-store`, `X-Content-Type-Options: nosniff`.
- Déclaration de vente : pièce jointe rattachée (`evidenceDocId`, `evidenceName`), lien « Voir la pièce
  jointe » côté commercial et entreprise.
- Tableau de bord : sélecteur de fichier (PDF/JPG/PNG), état d'envoi, badge du fichier joint, retrait.
- `/paiement` : la section « Preuves » dit la vérité sur le stockage réel et ses limites.

### Vérifications
- `tsc --noEmit` propre · build production **37 routes**.
- Suite parcours : **163 assertions, 163 réussies** (+29 sur P0).
- **Durabilité prouvée** : document déposé → serveur arrêté → serveur relancé → document toujours
  téléchargeable (200, `application/pdf`), session valide, compteurs `users/sales/documents` inchangés.
- Jetons : réutilisation refusée (400), ancien mot de passe refusé (401), accès tiers à une preuve (403),
  dépôt anonyme (401), format invalide (415), fichier trop lourd (413).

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
