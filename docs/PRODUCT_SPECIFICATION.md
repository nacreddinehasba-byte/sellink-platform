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

## Règles commerciales Sellink v1 (configurables, le propriétaire peut les changer)
- L'entreprise paie 10 % du montant de la vente confirmée, hors livraison et taxes sauf mention dans la mission : 7 % au commercial, 3 % à Sellink. Le prix client ne change pas, sauf si la mission le précise.
- Vente confirmée : le client a payé l'entreprise (ou, en B2B, signé la commande et versé le premier paiement prévu par la mission) et l'entreprise confirme sur la plateforme sous 7 jours. Sans réponse après preuve + 7 jours : revue de litige par Sellink, pas de confirmation automatique.
- Le commercial déclare la vente avec preuve (facture, bon de commande, preuve de paiement) ; l'entreprise confirme ou refuse avec motif.
- Paiement : l'entreprise paie par virement sous 15 jours après confirmation. Sellink ne détient pas les fonds (pas de séquestre) tant qu'un prestataire de paiement n'est pas validé.
- Annulation/retour sous 14 jours après confirmation : commission annulée ou déduite du paiement suivant. Au-delà : litige au cas par cas.
- Litiges : preuves des deux parties, médiation Sellink sous 10 jours ouvrés, décision enregistrée. Fraude = suspension.
- Ces règles ne constituent pas une garantie juridique ; relecture par un conseil au Maroc requise avant usage contractuel.
