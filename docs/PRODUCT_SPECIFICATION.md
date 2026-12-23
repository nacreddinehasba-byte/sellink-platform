# Sellink — Spécification produit

**Vendez plus. Recrutez zéro.** Marketplace B2B Maroc : entreprises ↔
commerciaux indépendants. Inscription gratuite. Commission 10% seulement
après vente confirmée : 7% commercial, 3% Sellink. Payeur configurable
par mission (entreprise ou partagée selon contrat) — décision commerciale
finale à confirmer par Naçr.

## Rôles
- **Visiteur** : pages publiques, missions publiées, profils publics
  (sans email/téléphone/ICE/RC).
- **Entreprise** : profil (ICE/RC optionnels), publier/éditer/mettre en
  pause/fermer/rouvrir des missions, inviter des commerciaux, décider
  les candidatures, confirmer/refuser/litige les ventes, déclarer le
  paiement, messagerie, notifications, favoris.
- **Commercial indépendant** : profil (compétences, langues, expérience,
  ville), postuler (une candidature par mission), sauvegarder des
  missions, déclarer une vente après candidature acceptée, confirmer la
  réception du paiement, messagerie, notifications.
- **Agence / Distributeur / Manager / Admin** : non implémentés (Phase
  ultérieure du master prompt). Aucun écran factice.

## Parcours vérifiés par tests (57/57)
Inscription entreprise/commercial → publication mission → candidature →
acceptation → message → déclaration vente → confirmation → commission
10 000 DH = 1 000 (700 + 300) → paiement déclaré → réception confirmée.
Permissions, doublons, statuts verrouillés, vie privée, pause de mission,
export et suppression de compte : testés.

## Localisation
Français par défaut, arabe RTL, anglais. MAD/DH. Villes marocaines,
téléphone +212 validé, ICE 15 chiffres, RC.

## Décisions à confirmer (ne pas décider à la place de Naçr)
Payeur final de la commission, monétisation au-delà des 3%, politique de
vérification (ICE/RC réels), prestataire de paiement, modèle de contrat,
périmètre du lancement public.
