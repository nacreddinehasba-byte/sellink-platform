// Guides FR Sellink — contenu éditorial, règles Sellink exactes (la commission = 7 + 3).
export interface Guide { slug: string; title: string; description: string; sections: { h: string; p: string[] }[] }

export const GUIDES: Guide[] = [
  {
    slug: "statut-agent-commercial-maroc",
    title: "Statut d'agent commercial indépendant au Maroc",
    description: "Auto-entrepreneur, patente ou société : comment vendre en indépendant au Maroc, en toute légalité, sans salaire fixe.",
    sections: [
      { h: "Indépendant, pas salarié", p: [
        "Sur Sellink, le commercial est un indépendant : il choisit ses missions, organise son temps et est payé à la commission après chaque vente confirmée (une part du montant). Il n'y a ni salaire fixe, ni lien de subordination, ni exclusivité sauf territoire protégé écrit sur la mission.",
        "Ce statut convient si vous voulez tester la vente, compléter un revenu ou construire un portefeuille de clients dans votre ville.",
      ]},
      { h: "Les formes d'activité les plus simples", p: [
        "Le statut d'auto-entrepreneur (via la plateforme officielle du Maroc) est la voie la plus simple pour facturer des prestations de services avec un plafond de chiffre d'affaires annuel. La patente / personne physique et la société (SARL) conviennent quand l'activité grandit.",
        "Vérifiez toujours les seuils, taux et démarches en vigueur sur les sites officiels (autoentrepreneur.ma, DGI, OMPIC) ou auprès d'un comptable : les règles évoluent et Sellink ne remplace pas un conseil fiscal.",
      ]},
      { h: "Ce que Sellink demande", p: [
        "Un profil complet (ville, secteur, langues, compétences, lien CV), une candidature motivée par mission, et pour chaque vente : une référence client et une preuve. L'entreprise confirme sous 7 jours ; le virement suit sous 15 jours.",
        "Gardez vos justificatifs : ils servent en cas de litige et pour votre comptabilité.",
      ]},
    ],
  },
  {
    slug: "commission-7-plus-3",
    title: "Commission = commission partagée, expliquée",
    description: "Qui paie quoi, quand, et ce qui se passe en cas de retour client : les règles d'argent Sellink sans surprise.",
    sections: [
      { h: "Le principe", p: [
        "L'inscription et la publication de missions sont gratuites. Sellink ne gagne que lorsqu'une vente est confirmée par l'entreprise : commission sur le montant confirmé, dont une part pour le commercial et une part pour Sellink. La TVA de 20 % s'applique uniquement sur la part Sellink (la part Sellink), jamais sur votre part.",
        "Exemple : vente confirmée de 10 000 MAD → 700 MAD pour le commercial, 300 MAD pour Sellink (+ 60 MAD de TVA sur les 300). Total payé par l'entreprise : 1 060 MAD.",
      ]},
      { h: "Les délais qui protègent les deux côtés", p: [
        "Confirmation : l'entreprise confirme, refuse avec motif ou ouvre un litige sous 7 jours. Silence après 7 jours = revue de litige, jamais confirmation automatique.",
        "Paiement : virement sous 15 jours après confirmation, déclaré par l'entreprise puis confirmé par le commercial. Sellink ne détient jamais les fonds (pas d'escrow).",
        "Retour client : si le client retourne le produit sous 14 jours après confirmation, la commission est annulée. Après 14 jours ou après paiement, c'est un litige, pas une annulation silencieuse.",
      ]},
      { h: "Pourquoi pas de commission libre ?", p: [
        "Un taux unique et public évite les négociations opaques et les promesses intenables. Entreprise et commercial savent exactement ce qu'ils paient et gagnent avant de commencer. Testez vos chiffres dans le simulateur Sellink.",
      ]},
    ],
  },
  {
    slug: "vente-cod-maroc",
    title: "Vendre en paiement à la livraison (COD) au Maroc",
    description: "Le COD domine l'e-commerce marocain : comment vendre, confirmer et sécuriser votre commission quand le client paie à la réception.",
    sections: [
      { h: "Pourquoi le COD compte", p: [
        "Au Maroc, une grande partie des acheteurs paient en espèces à la livraison. Pour un commercial, cela change tout : une commande n'est pas une vente tant que le client n'a pas reçu et payé.",
        "Sur Sellink, la commission naît à la vente confirmée par l'entreprise — pas à la promesse, pas au clic. C'est ce qui rend le modèle juste pour les deux côtés.",
      ]},
      { h: "Réduire les refus à la livraison", p: [
        "Qualifiez avant d'expédier : numéro joignable, adresse précise, prix total annoncé (produit + livraison), délai réaliste. Un appel ou message de confirmation avant l'envoi réduit fortement les retours.",
        "Suivez vos prospects dans le pipeline Sellink (Nouveau → Contacté → Qualifié → Gagné) avec une date de relance : un prospect relancé à temps se transforme, un prospect oublié se perd.",
      ]},
      { h: "Déclarer la vente COD", p: [
        "Après livraison et encaissement par l'entreprise, déclarez la vente avec la référence client et une preuve (bon de livraison, capture, facture). L'entreprise confirme sous 7 jours, paie sous 15 jours. Retour sous 14 jours : commission annulée, en toute transparence.",
      ]},
    ],
  },
];
