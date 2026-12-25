# Paiement des commissions — décision et état réel

## Le modèle (rappel)

- Inscription et publication **gratuites**.
- Commission de **10 %** du montant de la vente, **uniquement après une vente confirmée**.
- Répartition : **7 %** pour le commercial qui a vendu, **3 %** pour Sellink.
- **Sellink ne détient jamais les fonds** : l'entreprise paie directement le commercial par virement.

## Ce qui est déjà implémenté et testé

| Élément | État |
|---|---|
| Cycle de vie de la vente | `déclarée` → `confirmée` / `refusée` / `litige` (transitions contrôlées côté serveur, testées) |
| Paiement | `à payer` → `paiement déclaré` (par le commercial) → `payée` (double confirmation) |
| Preuve d'achat | dépôt PDF/JPG/PNG (5 Mo max, magic bytes, SHA-256), lié à la vente |
| **Référence de virement** | `SLK-AAAA-NNNN` générée à la déclaration, affichée aux deux parties pour le rapprochement bancaire |
| Litiges | gel du statut, médiation documentée (≤ 10 jours ouvrés) |
| E-mails | un message à chaque étape (déclarée, confirmée, refusée, litige, paiement) |

## La décision à prendre

Deux options réalistes, et une troisième qui n'en est pas une.

### A. Virement bancaire avec référence (recommandé au lancement)

- **Coût** : zéro commission de prestataire, seulement les frais bancaires ordinaires.
- **Pourquoi ça marche** : la référence `SLK-AAAA-NNNN` rend le rapprochement vérifiable ; la preuve
  d'achat et la double confirmation limitent les faux déclaratifs.
- **Limite honnête** : c'est déclaratif. Sellink ne peut pas prouver qu'un virement a eu lieu ; la
  confiance repose sur la confirmation du commercial et la conservation des preuves. En cas de litige,
  la médiation se fait sur pièces.

### B. Prestataire d'encaissement (Stripe ou passerelle marocaine type CMI)

- **Apport réel** : encaissement automatique, remboursements, réconciliation par API.
- **Ce que je ne peux pas affirmer** : la disponibilité de Stripe pour des comptes marocains, les
  conditions d'ouverture CMI, et les frais exacts **ne se devinent pas et changent** — à vérifier
  auprès du prestataire avant d'écrire quoi que ce soit dans les CGV. Le code contient déjà des
  variables `STRIPE_*` (`.env.example`) qui restent inutilisées tant qu'aucune clé n'est fournie.
- **Contrainte de modèle** : si le prestataire encaisse la commission, Sellink **détient les fonds**
  entre la vente et le reversement au commercial — ce qui change le statut juridique du service
  (et la formulation des CGV, aujourd'hui : « Sellink ne détient pas les fonds »).

### C. « On verra plus tard » — à éviter

Ne pas choisir, c'est laisser la réconciliation se faire par messages WhatsApp et tableurs. Les
preuves existent, mais personne ne peut reconstituer l'historique des paiements six mois plus tard.

## Recommandation

1. **Lancer en A**, avec la référence de virement déjà en place et un export CSV des ventes.
2. **Instrumenter** : nombre de ventes confirmées non payées après 15 jours (indicateur du tableau
   de bord), c'est le signal qui dira si A suffit.
3. **Basculer vers B** seulement si le volume dépasse la capacité de rapprochement manuel — et à ce
   moment-là, faire relire les CGV avant, pas après.

## Ce qui reste à faire, concrètement, pour B

- Créer le compte prestataire et vérifier l'éligibilité (pays, KYC, plafonds).
- Encoder les clés (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`).
- Implémenter le webhook de confirmation (aujourd'hui aucune route de ce type n'existe) et une table
  de réconciliation (`payment_id` prestataire ↔ référence `SLK-…`).
- Réécrire les CGV et la page `/paiement` : qui encaisse, quand, et qui rembourse en cas de retour.

Tant que ces quatre points ne sont pas faits, la page `/paiement` dit exactement la vérité : le
paiement se fait par virement, sous 15 jours après confirmation, sans intermédiaire financier.
