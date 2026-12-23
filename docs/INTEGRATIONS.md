# Sellink — Intégrations (Supabase, Stripe, Resend)

Guide simple pour brancher les services externes de Sellink.

**Point important : le mode local fonctionne sans aucune clé.**
Sans configuration, l'application démarre, les données restent sur le serveur, et les fonctions liées à Supabase, Stripe et Resend sont
simplement désactivées. On ajoute les clés quand on en a besoin, un
service à la fois. Toutes les variables sont listées dans `.env.example` :
copiez-le en `.env.local`, remplissez ce que vous avez, laissez le reste vide.

Rappel du modèle Sellink : **inscription gratuite**, commission de **10 %
uniquement après une vente confirmée** (7 % pour le commercial, 3 % pour
Sellink). Aucun service ci-dessous ne change ce modèle.

---

## 1. Supabase — base de données + authentification

À quoi ça sert : héberger la base PostgreSQL (schéma dans
`prisma/schema.prisma`) et gérer les comptes utilisateurs.

Étapes :

1. Créer un compte sur [supabase.com](https://supabase.com) et créer un
   nouveau projet (choisir une région proche, ex. Europe).
2. Dans **Project Settings → API**, copier :
   - l'URL du projet → `NEXT_PUBLIC_SUPABASE_URL`
   - la clé `anon` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - la clé `service_role` → `SUPABASE_SERVICE_ROLE_KEY`
     (secret : serveur uniquement, jamais dans le navigateur)
3. Dans **Project Settings → Database → Connection string**, copier :
   - l'URL « pooler » (port 6543) → `DATABASE_URL`
     (ajouter `?pgbouncer=true` à la fin)
   - l'URL « direct connection » (port 5432) → `DIRECT_URL`
4. Créer les tables depuis le schéma Prisma :
   `npx prisma migrate dev` (ou `npx prisma db push` pour un premier test).
   Puis exécuter `supabase/rls.sql` dans le SQL Editor Supabase (Row Level Security).
5. Dans **Authentication → Providers**, activer Email (et les autres
   fournisseurs voulus). Vérifier les e-mails de confirmation dans
   **Authentication → Email Templates** si besoin.

Sans Supabase : comptes et données vivent sur le serveur de l'application
(fichier JSON ; éphémère sur Vercel). Définir `SESSION_SECRET` en production.

## 2. Stripe — encaissement des commissions

À quoi ça sert : encaisser la commission de 10 % après une vente confirmée.
Ce n'est pas un abonnement et l'inscription est gratuite.

Étapes :

1. Créer un compte sur [stripe.com](https://stripe.com).
   ⚠️ Vérifier d'abord la disponibilité de Stripe pour le pays de
   l'entreprise qui encaisse ; si ce n'est pas possible, garder le suivi
   des commissions en manuel le temps de choisir un autre moyen de paiement.
2. Rester en **mode test** au début (interrupteur « Test mode » dans le
   dashboard). Dans **Developers → API keys**, copier :
   - la clé publique → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - la clé secrète → `STRIPE_SECRET_KEY` (secret, serveur uniquement)
3. Dans **Developers → Webhooks**, créer un endpoint vers
   `https://votre-domaine/api/stripe/webhook` et copier son secret →
   `STRIPE_WEBHOOK_SECRET`. Le webhook sert à confirmer qu'un paiement
   est bien passé.
4. Tester avec les cartes de test Stripe (ex. `4242 4242 4242 4242`),
   puis seulement passer en mode live et remplacer les clés.

Sans Stripe : les ventes confirmées et les commissions dues sont suivies
dans l'application, le paiement se fait hors plateforme.

## 3. Resend — envoi d'e-mails

À quoi ça sert : envoyer les e-mails (nouvelle candidature, nouveau
message, vente confirmée…). Les notifications dans l'application
fonctionnent sans Resend.

Étapes :

1. Créer un compte sur [resend.com](https://resend.com).
2. Dans **API Keys**, créer une clé → `RESEND_API_KEY`.
3. Pour tester tout de suite, garder
   `RESEND_FROM_EMAIL="Sellink <onboarding@resend.dev>"`
   (limité aux tests, envoi vers votre propre adresse).
4. Pour la production : dans **Domains**, ajouter votre domaine et créer
   les enregistrements DNS indiqués (SPF/DKIM), puis mettre
   `RESEND_FROM_EMAIL="Sellink <contact@votre-domaine>"`.

Sans Resend : aucun e-mail n'est envoyé, rien ne casse.

---

## Récapitulatif

| Service  | Rôle                              | Obligatoire ? |
|----------|-----------------------------------|---------------|
| Supabase | Base de données + comptes         | Non (mode local sans) |
| Stripe   | Encaisser la commission de 10 %   | Non (suivi manuel sans) |
| Resend   | E-mails de notification           | Non (notifications in-app sans) |

Ordre conseillé : d'abord Supabase (les données), ensuite Resend (les
e-mails), Stripe en dernier (quand il y a de vraies ventes à encaisser).

Sécurité : ne jamais committer le fichier `.env.local`, ne jamais partager
`SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY` ni `RESEND_API_KEY`.
