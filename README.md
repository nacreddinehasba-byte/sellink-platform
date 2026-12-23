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

Les profils et missions marqués « démo » sont des exemples. Aucun identifiant
démo n'est publié : crée ton propre compte depuis « Inscription gratuite »
(entreprise ou commercial) pour tester les parcours.

## Ce qui marche déjà (mode local)

- Page d'accueil, comment ça marche, à propos, FAQ, contact, conditions, confidentialité
- Liste des missions, des commerciaux et des entreprises, avec recherche et filtres
- Page de chaque mission, chaque commercial, chaque entreprise
- Inscription et connexion (entreprise ou commercial)
- Tableau de bord entreprise : publier une mission, voir les candidatures, accepter/refuser
- Tableau de bord commercial : postuler, suivre ses candidatures, déclarer une vente
- Ventes et commissions : déclaration, confirmation entreprise, 10% = 7% + 3%, paiement en deux étapes, anti-doublon
- Notifications et messages non lus
- Messagerie entre utilisateurs, favoris, paramètres du profil
- Langues : français (défaut), anglais, arabe avec RTL (bouton FR/EN/عربي en haut)

Sans base en ligne, les données vivent sur le serveur (fichier `data/sellink.json` en local, éphémère sur Vercel). Mots de passe hachés côté serveur, session en cookie httpOnly.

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
Traductions dans `lib/i18n.ts`. Types dans `lib/store.ts`, serveur et auth dans `lib/server.ts`, API dans `app/api/`. Règles RLS Supabase dans `supabase/rls.sql`.

## Mettre en ligne plus tard

Ce projet est une application Next.js : il lui faut un hébergeur qui exécute un serveur,
par exemple **Vercel (offre gratuite)**. **GitHub Pages ne peut pas le faire tourner**
(GitHub Pages ne sert que des fichiers statiques, comme l'ancien site Sellink du TP,
qui reste inchangé).

Dépôt : https://github.com/nacreddinehasba-byte/sellink-platform — site live : https://sellink-platform.vercel.app/

<!-- audit 2026-12-23: paiements visibles, comptes démo soutenance -->
