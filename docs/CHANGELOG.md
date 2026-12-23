# Sellink — Journal des changements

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
