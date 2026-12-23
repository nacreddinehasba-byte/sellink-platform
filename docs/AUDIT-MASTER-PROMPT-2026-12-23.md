# Sellink — Audit contre le Master Development Prompt (23/12/2026)

Source : `docs/Sellink_Master_Development_Prompt.docx`. Classification :
implémenté / partiel / cassé / manquant / bloqué externe.

| Section master prompt | État | Détail |
|---|---|---|
| 1 Vision, Maroc-first | Implémenté | FR défaut, AR RTL, EN, MAD, villes, +212, ICE/RC |
| 2 Audit avant build | Implémenté | Ce fichier + AUDIT-2026-12-23 |
| 3 Rôles | Partiel | Visiteur/entreprise/commercial OK serveur ; agence/distributeur/manager/admin manquants (pas d'écran factice) |
| 4 Site public + onboarding | Implémenté | Accueil, comment ça marche, tarifs, à propos, contact, FAQ, aide, conditions, confidentialité, inscription par rôle, profil complété % |
| 5 Profils + vérification | Partiel | Profils OK ; statut `unverified` posé, aucun badge ; upload logo/photo/CV manquant (Storage externe) |
| 6 Marketplace missions | Implémenté | Publier/éditer/pause/fermer/rouvrir, postuler, anti-doublon, pipeline accepté/refusé, invitations, favoris missions |
| 7 Matching | Partiel | Recherche/filtres/tri/pagination ; matching pondéré explicable = phase ultérieure |
| 8 Collaboration | Partiel | Candidature acceptée = collaboration de fait ; espace partagé dédié manquant |
| 9 Messagerie + notifications | Implémenté | 1-à-1, non lus, notifications ; temps réel et pièces jointes manquants ; email bloqué (Resend) |
| 10 CRM leads | Manquant | Phase 4 du master prompt, non commencé |
| 11 Ventes + attribution | Implémenté | Déclarée/confirmée/refusée/litige, preuve, anti-doublon, historique par statuts |
| 12 Commissions | Implémenté | 10% = 7% + 3%, payeur configurable, paiement 2 étapes, jamais « payée » sans réception confirmée ; encaissement réel bloqué (prestataire + légal) |
| 13 Contrats | Manquant | Modèles + signature : revue juridique marocaine requise d'abord |
| 14 Catalogue produits | Manquant | Phase 5 |
| 15 Campagnes | Manquant | Phase 5 |
| 16 Équipes + territoires | Partiel | Villes seulement ; régions/équipes manquantes |
| 17 Analytics | Partiel | Compteurs dashboard réels ; pas de graphiques/exports |
| 18 Academy/réputation | Manquant | Phase 6 ; aucun avis fabriqué |
| 19 IA | Manquant | Volontaire : données réelles d'abord |
| 20 Admin + support | Partiel | Centre d'aide + contact ; admin manquant |
| 21 Localisation Maroc | Implémenté | Voir section 1 ; loi 09-08/CNDP à faire relire |
| 22 Sécurité | Partiel | scrypt, cookie HMAC httpOnly, Zod serveur, autorisation propriété, rate limit, en-têtes, vie privée champs ; MFA, logs structurés, sauvegardes manquants |
| 23 Architecture | Implémenté | Next.js/TS/Tailwind/Zod conservés, pas de réécriture |
| 24 Base de données | Bloqué externe | Schéma Prisma + RLS prêts ; production = JSON serveur éphémère tant que Supabase n'est pas créé par Naçr |
| 25 UX/accessibilité | Partiel | Responsive, skeletons, états vides CTA, labels ; audit accessibilité complet à faire |
| 26 SEO | Partiel | Metadata, sitemap (tarifs/aide ajoutés), robots ; données structurées manquantes |
| 27 Intégrations | Bloqué externe | Resend/Stripe/Supabase documentés, non branchés, aucune clé demandée en chat |
| 28 Tests | Implémenté | 57/57 parcours + permissions + vie privée ; Playwright non installé |
| 29 GitHub workflow | Partiel | Repo public, commits locaux ; push en attente du « push » de Naçr ; CI GitHub Actions manquante |
| 30 Roadmap phases | Implémenté | Phase 1 fondation faite ; phases suivantes dans DEVELOPMENT_ROADMAP |
| 31 Priorisation | Implémenté | Plus petit parcours complet d'abord |
| 32 Documentation | Implémenté | 10 fichiers requis présents |
| 33 Rapport par phase | Implémenté | Ce fichier + CHANGELOG |
| Décisions produit | À confirmer | Payeur, monétisation, vérification, paiement, contrat, périmètre lancement |

## Cassé trouvé et corrigé dans cette passe
1. Email/téléphone/ICE/RC de tous les utilisateurs exposés aux visiteurs.
2. Jeton reset password inutilisable (hash d'un jeton jeté).
3. Candidature/vente déjà décidée modifiable, paiement déclarable 2 fois.

## Audit de l'état live et du dépôt — nouvelle passe

### Livraisons bloquées
- Le nom DNS `sellink-platform.vercel.app` ne résout actuellement pas (`NXDOMAIN`). Aucun lien public ne peut être considéré comme vérifié tant que le projet Vercel ou son domaine n'est pas restauré.
- Aucun workflow GitHub Actions de build/déploiement n'est identifié dans cette passe.
- La base JSON locale est éphémère sur Vercel. Supabase/PostgreSQL n'est pas configuré en production.
- `SESSION_SECRET` utilise une valeur de développement si elle est absente.

### Forces
- Parcours entreprise/commercial fonctionnels : inscriptions, missions, candidatures, ventes, commissions, messagerie et administration.
- Validation Zod côté serveur, cookie de session signé, vie privée des champs sensibles et tests métiers locaux.
- Support FR/EN/AR et RTL, plus villes marocaines, MAD, téléphone +212, ICE/RC.

### Risques prioritaires
1. P1 — base JSON non persistante en production.
2. P1 — secret de session par défaut hors production.
3. P1 — domaine live indisponible.
4. P1 — rôles agence/distributeur/manager absents.
5. P2 — shell visuel générique entre les écrans.
6. P2 — profils réels et démonstrations partageant la même interface.
7. P2 — pages EN/AR encore partiellement en français.
8. P2 — intégrations externes, logs, uploads privés et sauvegardes non configurés.

### Plan priorisé retenu
1. Shell visuel global : marque, navigation, footer, cartes, chargement et mobile.
2. Assistant de découverte local transparent pour missions, secteurs, villes et profils.
3. Renforcement des marketplaces et profils sans casser les workflows.
4. CRM/collaboration/contrats après persistance PostgreSQL.
5. Retour au déploiement Vercel après restauration du domaine ou création d'une nouvelle URL.
