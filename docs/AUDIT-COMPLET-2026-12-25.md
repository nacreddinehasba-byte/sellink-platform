# Sellink — revue complète du 2026-12-25

Audit mené sur `main` (`49d1a84`), serveur de production local (`npm start`), base réelle
(66 comptes, 39 missions, 25 ventes, 13 documents). **195 / 195** assertions au vert,
build 40 routes, `tsc` strict propre.

> Honnêteté d'abord : ce document remplace la note optimiste de 9,3/10. Le produit est
> **bon sur l'expérience** (design, mobile, contenu, parcours) et **moyen sur la mécanique
> de lancement** (SEO, performance, industrialisation, conformité). Note globale retenue :
> **8,1 / 10**.

---

## 1. Notes par axe

| Axe | Note | Ce que dit la mesure |
|---|---|---|
| Design & identité | **9** | Système cohérent (bleu #2563EB, cartes 20 px, ombres douces), 28 pages homogènes |
| UX mobile | **9** | Barre d'onglets 5 entrées, zones ≥ 44 px, champs 16 px, `safe-area`, 0 débordement mesuré (360→1440) |
| Contenu & pédagogie | **8,5** | 36 questions FAQ, page Paiement (simulateur, statuts, facture), chatbot 30 sujets |
| Parcours fonctionnels | **8,5** | Inscription → mission → candidature → vente + preuve → confirmation → paiement, e-mails à chaque étape |
| **SEO & partage** | **5,5** | Fiches et listes rendues **côté client** (`h1=0` en HTML initial), sitemap statique, `SearchAction` mort |
| **Performance** | **6** | ~595 Ko de JS sur l'accueil (dont 110 Ko de polyfills), 99 Ko de HTML, polices Google bloquantes |
| Accessibilité | **7,5** | Contrastes corrigés, `aria-live`, focus visible ; 13 champs sur 52 sans `label` explicite |
| Sécurité | **8** | CSP stricte, HSTS, `nosniff`, CSRF, scrypt, rate limit ; cookie `Secure` conditionnel, advisory `zod` |
| **Industrialisation** | **7** | SQLite durable + health, mais **aucune sauvegarde, aucun monitoring, aucune CI** |
| **Conformité Maroc** | **6** | Mentions/CGU/confidentialité présentes ; **déclaration CNDP, CGV, cookies non traitées** |

---

## 2. Ce qui est solide (vérifié, pas supposé)

- **Sécurité HTTP** : `Content-Security-Policy` sans `unsafe-eval`, `Strict-Transport-Security`,
  `X-Frame-Options: DENY`, `Permissions-Policy`, `X-Powered-By` supprimé, `frame-ancestors 'none'`.
- **Données** : SQLite natif (`WAL`), écriture atomique, migration douce du JSON, `/api/health`
  expose `storage.driver` / `durable` / volumétrie. Durabilité prouvée après redémarrage.
- **Preuves de vente** : 5 Mo max, PDF/JPG/PNG vérifiés par *magic bytes*, SHA-256, accès
  propriétaire + entreprise + admin seulement, `no-store` + `nosniff`.
- **E-mails** : vérification (24 h, usage unique), réinitialisation (1 h), 6 événements de vente ;
  Resend si `RESEND_API_KEY`, sinon outbox persistée (aucun échec silencieux).
- **Assistant** : moteur déterministe FR/Darija/AR/EN, calculs de commission, 30 sujets, historique
  local, aucune question stockée.
- **Tests** : 195 assertions de parcours réels (401/403/409/413/415/429 inclus).

---

## 3. Ce qui manque — constats vérifiés

### P0 — à faire avant toute acquisition payante

| # | Sujet | Constat (preuve) | Impact | Action | Effort |
|---|---|---|---|---|---|
| 1 | **SEO des fiches** | `/missions/demo-m1`, `/agents/demo-rep1`, `/entreprises/demo-co1` : `h1=0`, 10 squelettes `skeleton-shimmer` dans le HTML initial. `/missions` ne contient **aucun** titre de mission pour un robot | Google exécute le JS, mais Bing, les aperçus sociaux et les crawlers d'IA ne le font pas : 0 trafic organique sur le cœur du site | Passer ces 3 fiches en **composants serveur** (données via `db()` + `publicUser`), garder des îlots clients pour « Postuler / Contacter » | 1,5 j |
| 2 | **Filtres par URL morts** | `/missions` et `/agents` n'utilisent ni `useSearchParams` ni `searchParams` → `/missions?city=Casablanca` (liens du chatbot, sitemap `SearchAction`) affiche **tout** | Liens inutilisables, données structurées `SearchAction` invalides, partages de filtres cassés | Lire les paramètres au montage (et côté serveur après #1) | 0,5 j |
| 3 | **Sitemap statique** | `app/sitemap.ts` = 15 URLs codées en dur ; 0 entrée `/missions/…` ; `/inscription` absent ; `/statut` (noindex) non exclu explicitement | Missions jamais découvertes | Sitemap **dynamique** (missions publiées, agents, entreprises) + `lastModified` réel | 0,5 j |
| 4 | **Canonical global** | `/commerciaux` (redirect) renvoie `<link rel="canonical" href="https://sellink-platform.vercel.app/">` ; seules 9 pages sur 28 définissent leurs métadonnées | Risque de canonicalisation vers l'accueil | Canonical par route + `metadata` pour les 18 pages client (via layout serveur) | 0,5 j |
| 5 | **Aucune sauvegarde** | Rien dans `scripts/` ne copie `data/sellink.sqlite` ; `/api/health` n'expose pas l'âge du dernier backup | Perte définitive en cas de corruption/disque | `scripts/backup.mjs` (copie + rotation 7 j) + cron + indication dans `/statut` | 0,5 j |
| 6 | **Aucune CI** | Pas de dossier `.github/`, pas d'ESLint, pas de Prettier. Les 195 assertions ne tournent que si quelqu'un les lance | Régression silencieuse au prochain commit | Workflow GitHub Actions : `typecheck` + `build` + suite (base jetable), ESLint + Prettier | 0,5 j |
| 7 | **Cookie `Secure` conditionnel** | `lib/server.ts:72` : `Secure` ajouté **seulement** si `process.env.VERCEL` | Sur un VPS derrière HTTPS, cookie de session transmissible en clair | Toujours `Secure` en production (détection `NODE_ENV` + `x-forwarded-proto`) | 0,25 j |
| 8 | **Secrets non validés** | `SESSION_SECRET` absent → secret aléatoire par instance (sessions invalidées à chaque cold start) ; `SELLINK_DEMO_PASSWORD` absent → comptes démo inutilisables alors que la page Connexion affiche `demo-sellink-2026` | Sessions qui « sautent », support inondé au lancement | *Fail-fast* au démarrage en production + affichage conditionnel du bloc démo | 0,25 j |
| 9 | **Données privées cachables** | `GET /api/data` (données de session) ne renvoie **aucun** `Cache-Control` | Un proxy/CDN mal configuré peut mémoriser une réponse authentifiée | `Cache-Control: private, no-store` sur `/api/data`, `/api/documents/*`, `/api/actions` | 0,25 j |
| 10 | **Croissance non bornée** | 84 jetons e-mail et 169 notifications pour 66 comptes ; aucune purge. État = **1 ligne JSON de 140 Ko** réécrite à chaque mutation (O(n)) | À ~2 000 ventes, chaque action réécrit plusieurs Mo : latence qui s'effondre | Purge (jetons expirés, notifications > 90 j) + seuil documenté ; cible Postgres | 0,5 j |

**Total P0 ≈ 5,25 jours-homme.** Les items 1–4 sont les seuls qui rapportent des visiteurs ;
5–10 évitent les incidents classiques du lancement.

### P1 — crédibilité, coûts, conformité

| # | Sujet | Constat | Action | Effort |
|---|---|---|---|---|
| 11 | **PostgreSQL / Supabase** | SQLite durable mais **par instance** ; `/api/health` le dit (`ephemeral` sur Vercel) | Brancher Prisma sur `prisma/schema.prisma` (déjà aligné : `Document`, `EmailToken`) | 1,5 j |
| 12 | **Poids JS** | Accueil : 170 + 169 + 110 + 46 + 42 + 42 Ko ≈ 595 Ko brut, dont **110 Ko de polyfills legacy** ; chatbot chargé sur toutes les pages | `browserslist` moderne (retire les polyfills), `dynamic(() => import("@/components/chatbot"))`, `next/font` auto-hébergé | 1 j |
| 13 | **Polices Google** | `layout.tsx` charge `fonts.googleapis.com` (bloquant, 2 origines de plus dans la CSP, point RGPD) | `next/font/local` ou fichiers `.woff2` dans `public/` | 0,5 j |
| 14 | **`/admin` accessible sans session** | `/admin` répond **200** à un visiteur anonyme (coquille client, redirection après hydratation) | Garde serveur (layout `redirect("/connexion")` si `!isAdminUser`) | 0,25 j |
| 15 | **Vérification KYC** | Badge « vérifié » inexistant ; `verificationStatus` renseigné mais aucun parcours de dépôt ICE/RC | Upload ICE/RC + file de revue admin + badge réel | 2 j |
| 16 | **Paiement** | Statut « payée » déclaratif (documenté). Preuve désormais stockée, mais **aucun moyen de paiement** | Décider : virement + rapprochement manuel, ou Stripe (dispo Maroc ?), ou CMI | décision + 2 j |
| 17 | **i18n partielle** | 7 fichiers utilisent `useLocale`, 28 pages existent : missions, agents, tarifs, légal, tableaux de bord restent en français même en mode AR (RTL) | Masquer le sélecteur hors pages traduites **ou** traduire (choix assumé) | 0,5 j / 2 j |
| 18 | **Délivrabilité e-mail** | Aucun SPF/DKIM/DMARC documenté ; pas de préférences ni de désinscription | Configurer le domaine + pied de mail avec désinscription marketing | 0,5 j |
| 19 | **A11y : libellés** | 52 `<input>` pour 39 `htmlFor` → ~13 champs sans `label` explicite (placeholder seul) | Ajouter `label`/`aria-label` ; test lecteur d'écran (NVDA/VoiceOver) | 0,5 j |
| 20 | **Aucune mesure** | Zéro analytics, zéro monitoring, zéro alerte | Plausible/Umami (sans cookie) + Sentry + sonde uptime sur `/api/health` | 0,75 j |
| 21 | **Dépendances** | `npm audit` : **2 high + 1 moderate** — `zod < 4.6.6` (épuisement mémoire à la validation), `postcss` (via Next, build uniquement) | Passer `zod@4` (rupture douce : `z.string().email()` etc.) ; suivre `next@16` pour postcss | 0,5 j |
| 22 | **Conformité Maroc** | Mention CNDP absente, CGV non séparées des CGU, pas de bandeau cookies (aucun cookie tiers aujourd'hui — à documenter) | Déclaration CNDP + CGV + page cookies + mention accessibilité | 0,5 j + juriste |

### P2 — croissance et confort (après lancement)

23. **Avis / notes** après une vente confirmée (confiance, SEO : `AggregateRating`).
24. **Facture PDF** téléchargeable (aujourd'hui : détail + export CSV).
25. **Recherche plein texte** missions/agents, tri et pagination dans l'URL.
26. **Notifications push PWA** (manifest prêt) + centre de notifications.
27. **Tests unitaires** de `lib/match.ts`, `lib/chatbot.ts`, `lib/server.ts` (aujourd'hui : parcours uniquement).
28. **Back-office** : modération des signalements, journal d'actions, gestion des litiges.
29. **Mode sombre** (le design est « dark-safe » mais pas de thème sombre complet).
30. **Archivage / fermeture automatique** des missions sans activité (> 60 j).

---

## 4. Plan proposé (3 sprints de 3 jours)

**Sprint A — être trouvable (P0 1→4 + 7→9)** : fiches en rendu serveur, filtres par URL,
sitemap dynamique, canonical, cookie `Secure`, secrets validés, `no-store`.
Résultat mesurable : `h1` présent et contenu réel dans le HTML initial des 3 fiches,
sitemap ≥ 40 URLs, `/missions?city=…` filtré.

**Sprint B — être fiable (P0 5, 6, 10 + P1 14, 20)** : sauvegardes + rotation, CI GitHub Actions,
purges, garde `/admin`, monitoring + analytics, ESLint/Prettier.
Résultat : restauration testée, CI verte obligatoire avant merge, alerte si `/api/health` tombe.

**Sprint C — être vendable (P1 11, 12, 13, 16, 19, 21)** : Postgres/Supabase, allègement JS
(−110 Ko de polyfills, chatbot en *lazy*), polices auto-hébergées, décision paiement,
libellés accessibles, `zod@4`.
Résultat : 2 instances Vercel derrière le même état, JS initial < 450 Ko, 0 vulnérabilité haute.

---

## 5. Limites de cet audit (à ne pas masquer)

- **Aucun navigateur disponible** dans cet environnement (Chromium absent, téléchargement bloqué) :
  pas de Lighthouse, pas de mesure LCP/CLS/INP, pas de test lecteur d'écran réel. Les constats
  « rendu client » viennent du HTML brut (`h1=0`, squelettes), pas d'une capture.
- **Pas de test de charge** : les estimations de croissance (#10) sont arithmétiques, pas mesurées.
- **Pas de revue juridique** : les points CNDP/CGV sont des exigences à faire valider par un juriste marocain.
- **Pas d'audit d'intrusion** : les contrôles listés sont ceux du code, pas le résultat d'un pentest.

---

## 6. Si tu ne dois faire que cinq choses

1. **Rendre les fiches mission/agent/entreprise en HTML** (SEO = ton seul canal d'acquisition gratuit).
2. **Réparer les filtres par URL** (`?city=`, `?sector=`, `?q=`) : le chatbot et le sitemap pointent déjà dessus.
3. **Automatiser les sauvegardes** de `data/sellink.sqlite` (une perte = tout le produit).
4. **Ajouter une CI** (typecheck + build + 195 assertions) : c'est 30 minutes et ça protège tout le reste.
5. **Décider le paiement** (virement documenté ou prestataire) : le statut « payée » déclaratif est le dernier
   maillon non industriel du modèle.

---

## Remédiation — 25 décembre 2026 (soir)

| Constat P0 | État | Vérification |
|---|---|---|
| Fiches rendues côté client | ✅ | RSC + îlots clients ; `h1` et JSON-LD dans le HTML initial (`curl` sans JS) |
| `?city` / `?sector` / `?q` ignorés | ✅ | `useEffect` + `replaceState` synchronisés dans les deux sens |
| Sitemap statique | ✅ | `app/sitemap.ts` dynamique : 137 `<url>` dont toutes les fiches |
| Canonicals | ✅ | Canonical par route (fiches, listes, pages statiques) |
| Aucune sauvegarde | ✅ | `scripts/backup.mjs` (checkpoint WAL, copie, rotation), lancé et testé |
| Aucune CI ni lint | ✅ | `.github/workflows/ci.yml` (lint, typage, build, sauvegarde, serveur, parcours) ; ESLint 9 + Prettier |
| Cookie `Secure` conditionnel | ✅ | `Secure` en production, avertissement si secret absent |
| Secrets silencieux | ✅ | `sessionConfigured` exposé dans `/api/health` et en console au démarrage |
| Pas de `Cache-Control` | ✅ | `private, no-store, max-age=0` sur `/api/:path*` (vérifié) |
| Croissance non bornée | ✅ | Purge des jetons/notifications à chaque connexion à la base |

Reste ouvert (P1/P2, décisions produit ou infrastructure) : PostgreSQL managé, budget JS de la page
d'accueil et chargement différé de l'assistant, polices auto-hébergées, avis `npm audit` hérités de
`next`, décision de paiement, couverture i18n complète, pages CNDP/CGV/cookies, SPF/DKIM/DMARC,
analytics respectueux, tests unitaires, back-office d'administration.

### Suivi — sprint C (même journée)

| Constat P1 | État | Vérification |
|---|---|---|
| Budget JS de l'accueil / assistant eager | ✅ | Assistant isolé dans un chunk à la demande (44 Ko, −14,6 Ko gzip par page sur le layout) |
| Polices Google bloquantes | ✅ | Chargement `media=print` + bascule, repli système, `<noscript>` |
| Pages CNDP / cookies | ✅ | `/cookies` rédigée, reliée, canonique et dans le sitemap ; bouton d'effacement local |
| Tests unitaires | ✅ | 15 tests `node:test` (matching, assistant, formats), intégrés à la CI |
| Champs sans libellé (13) | ⚠️ **constat infirmé** | Vérification outillée des 19 candidats : tous étiquetés (label englobant, `aria-label` ou `htmlFor`) ; seul le honeypot est `aria-hidden` volontairement |
| Polyfills 110 Ko | ⚠️ **constat corrigé** | Servis en `noModule` : jamais téléchargés par un navigateur moderne (mesure sur fichier, pas sur réseau) |

### Suivi — sprint D (même journée)

| Constat P1 | État | Vérification |
|---|---|---|
| Multilingue incohérent (sélecteur) | ✅ **cause trouvée et corrigée** | `useLocale` avait un état par composant : la langue ne s'appliquait qu'à la barre de navigation. État global partagé + test de non-régression |
| Pages de découverte en français uniquement | ✅ | `/missions`, `/agents`, `/entreprises` traduites FR/EN/AR (42 clés), parité garantie par le typage |
| Clé de stockage erronée dans les pages légales | ✅ | `sellink:lang` → `sellink-loc`, constante unique `LOCAL_STORAGE_KEYS` |

### Suivi — sprint E (même journée)

| Constat P1 | État | Vérification |
|---|---|---|
| Tarifs en français uniquement | ✅ | `/tarifs` traduite FR/EN/AR (37 clés), simulateur inclus |
| Pages légales en français uniquement | ⚠️ **choix assumé** | Traduction juridique non fiable sans juriste : bandeau explicite en EN/AR, version française seule opposable |
| Tableaux de bord en français uniquement | ⬜ ouvert | Volume important, à arbitrer avec le lancement |

### Suivi — sprint F (même journée)

| Constat P1/P2 | État | Vérification |
|---|---|---|
| PostgreSQL managé | ✅ **vérifié (PGlite), à activer** | Réplication + hydratation prouvées de bout en bout par `npm run test:pg` (instance neuve qui retrouve l'état, mot de passe inclus, 10/10). Reste à fournir un `DATABASE_URL` hébergé : TLS, latence et concurrence multi-instances ne sont pas testés |
| Analytics | ✅ | Compteur interne sans cookie ni IP, `Do Not Track` respecté, carte Trafic dans l'admin, documenté dans `/cookies` |
| SPF / DKIM / DMARC | 🟡 **outillé, pas déployé** | `npm run email:dns` + `docs/EMAIL-DNS.md` ; les enregistrements DNS dépendent du domaine et de Resend |
| Décision de paiement | ✅ **documentée** | `docs/PAIEMENT.md` + référence de virement `SLK-AAAA-NNNN` sur chaque vente |
| Factures / reçus (P2) | ✅ | `/facture/[saleId]` imprimable (PDF navigateur), réservé aux parties, non fiscal — voir CHANGELOG (10) |
| Tableaux de bord i18n | ⬜ ouvert | Volume important, priorité plus faible que les pages publiques |

Toujours ouverts : PostgreSQL managé, avis `npm audit` hérités de `next`, décision de paiement,
couverture i18n complète (missions/agents/tableaux de bord), SPF/DKIM/DMARC, analytics,
back-office, avis clients. Non vérifiable ici : Lighthouse/CWV, lecteur d'écran, test de charge.
