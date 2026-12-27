# Sellink — plateforme entreprises ↔ commerciaux indépendants

**Vendez plus. Recrutez zéro.**
Inscription gratuite. Commission de 10% seulement après une vente confirmée : 7% pour le commercial, 3% pour Sellink.

## Lancer le site sur ton ordinateur (sans aucune clé)

Ouvre un terminal dans ce dossier, puis :

```bash
npm install
npm run dev
```

Ensuite ouvre ton navigateur sur : http://localhost:3000

Pour arrêter : `Ctrl + C` dans le terminal.

## Comptes démo

Les profils et missions marqués « démo » sont des exemples : aucune vraie
entreprise, aucun vrai paiement.

Pour activer les boutons « Démo entreprise » / « Démo commercial » de la page
Connexion, démarre le serveur avec un mot de passe démo connu :

```bash
SESSION_SECRET="dev-secret-local" SELLINK_DEMO_PASSWORD="Demo-Sellink-2026" npm run dev
```

Comptes démo (mot de passe public approuvé pour la soutenance) :
`demo-entreprise@sellink.local` et `demo-commercial@sellink.local`, mot de passe
`Demo-Sellink-2026` — connexion par email sur `/connexion` ou boutons démo.
Sur Vercel : Settings → Environment Variables → `SELLINK_DEMO_PASSWORD` =
`Demo-Sellink-2026` (Production) → Redeploy. Sans cette variable, la démo est
fermée côté serveur (403) et les comptes démo ne peuvent pas se connecter.

`SESSION_SECRET` évite que les sessions soient invalidées à chaque rechargement
du serveur en développement (sans lui, un secret aléatoire est généré au
démarrage). Sans `SELLINK_DEMO_PASSWORD`, les comptes démo existent mais leur mot
de passe est aléatoire : crée simplement ton propre compte depuis
« Inscription gratuite » pour tester les parcours.

## Ce qui marche déjà (mode local)

- Page d'accueil, comment ça marche, à propos, FAQ, contact, aide, tarifs,
  conditions, confidentialité, mentions légales, remboursement, paiement
- Liste des missions, des commerciaux et des entreprises, avec recherche et filtres
- Page de chaque mission, chaque commercial, chaque entreprise
- Inscription et connexion (entreprise ou commercial), passkeys, Google/GitHub (si configurés), **double authentification TOTP appliquée à la connexion** (mot de passe et OAuth exigent le code ; codes de récupération à usage unique ; Paramètres > Sécurité)
- Tableau de bord entreprise : publier une mission, voir les candidatures, accepter/refuser
- **Pilotage entreprise** : entonnoir de conversion, performance par mission
  (vues, candidatures, ventes, CA), taux de réponse, commissions dues
- **Pipeline de candidatures** : filtres par statut, recherche, score de
  correspondance, export CSV, messagerie directe
- **Modèles de mission** (terrain, B2B, à distance), aperçu en direct et
  simulateur de commission avant publication
- **Analytics** : compteur de vues par mission (hors propriétaire),
  dupliquer une mission en un clic, mise en pause / fermeture / réouverture
- Tableau de bord commercial : postuler, suivre ses candidatures, déclarer une vente
- Ventes et commissions : déclaration, confirmation entreprise, 10% = 7% + 3%, paiement en deux étapes, anti-doublon
- Notifications et messages non lus
- Messagerie en deux volets (contacts, non lus, recherche, horodatage), favoris
- Paramètres du profil en sections : profil public complété (checklist),
  sécurité (changement de mot de passe), données (export JSON, suppression)
- Langues : français (défaut), anglais, arabe avec RTL (bouton FR/EN/عربي en haut)
- **Page paiement** : simulateur de commission (préréglages, répartition 7 % / 3 %),
  parcours de la vente au virement en 5 étapes, 6 statuts expliqués, facturation
  avec exemple de facture, preuves acceptées, moyens et délais, FAQ paiement
- **Mobile d'abord** : barre d'onglets fixe (Accueil, Missions, Agents, Espace,
  Assistant), menu en panneau plein écran, filtres repliables, messagerie une
  colonne, barre « Postuler » collante, tableaux défilants, manifest PWA.
  Vérifié sans débordement horizontal de 360 px à 1440 px.

### Stockage et e-mails

Les données vivent dans **SQLite natif** (`node:sqlite`, mode WAL) : `data/sellink.sqlite` en local,
`/tmp/sellink/` sur Vercel (éphémère — brancher PostgreSQL/Supabase pour un état partagé).
Un ancien `data/sellink.json` est migré automatiquement au premier démarrage. Un repli fichier existe
si le runtime n'expose pas `node:sqlite`. `/api/health` publie le driver réellement utilisé :

```bash
curl -s localhost:3000/api/health | jq .storage
# { "driver": "sqlite", "ephemeral": false, "durable": true }
```

Les preuves de vente (PDF/JPG/PNG ≤ 5 Mo) sont stockées côté serveur dans `data/uploads/` et servies
uniquement au propriétaire, à l'entreprise de la vente et à l'administration.

Les e-mails passent par **Resend** dès que `RESEND_API_KEY` est défini ; sinon ils sont persistés dans
une *outbox* (`data/outbox.json` ou table `outbox`) et journalisés — rien n'est perdu silencieusement.

Mots de passe hachés côté serveur (scrypt), session en cookie httpOnly signé (HMAC, 7 jours).

## Ce qui est préparé mais pas encore branché

Ces services demandent des comptes et des clés. Rien n'est créé, rien n'est payé :

- **Base de données en ligne** (PostgreSQL + Prisma) : le schéma est dans `prisma/schema.prisma`
- **Connexion sécurisée** (Supabase Auth + Storage pour photos/CV)
- **Emails** (Resend)
- **Paiement** (Stripe, si disponible au Maroc)

Les variables à remplir sont listées dans `.env.example`.
Le guide pas à pas est dans `docs/INTEGRATIONS.md`.

## Commandes utiles

```bash
npm run dev        # lancer en local
npm run build      # vérifier que tout compile
npm run typecheck  # vérifier le TypeScript
npm start          # lancer la version compilée (après build)
```

## Technique

Next.js (App Router) + TypeScript + Tailwind CSS + Lucide (icônes) + Zod.
Traductions dans `lib/i18n.ts`. Types et helpers de formatage dans `lib/store.ts`,
serveur et auth dans `lib/server.ts`, API dans `app/api/`. Règles RLS Supabase dans `supabase/rls.sql`.

**Design system** : `app/globals.css` définit les jetons visuels (navy `#0B1226`,
bleu `#2563EB`, émeraude pour les montants gagnés), les classes `container-x`,
`card`, `card-hover`, `btn` (`btn-p`, `btn-o`, `btn-ghost`, `btn-white`,
`btn-dark`, `btn-danger`), `input`, `badge-*`, `chip-toggle`, `table-sellink`,
`hero-bg`, `prose-sellink` et les animations. Les composants partagés
(navigation, footer, cartes mission/agent/entreprise, `MatchBar`, `Toast`,
`LegalShell`) vivent dans `components/`. Toute nouvelle page réutilise ces
classes pour rester cohérente.

## Mettre en ligne plus tard

Ce projet est une application Next.js : il lui faut un hébergeur qui exécute un serveur,
par exemple **Vercel (offre gratuite)**. **GitHub Pages ne peut pas le faire tourner**
(GitHub Pages ne sert que des fichiers statiques, comme l'ancien site Sellink du TP,
qui reste inchangé).

Dépôt : https://github.com/nacreddinehasba-byte/sellink-platform — site live : https://sellink-platform.vercel.app/

<!-- audit 2026-12-23: paiements visibles, comptes démo soutenance -->
