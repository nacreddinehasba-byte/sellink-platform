import { FAQ } from "./faq";
import { MOROCCAN_CITIES, SECTORS } from "./store";

// Assistant Sellink : réponses basées sur la FAQ et les règles Sellink v1.
// Pas une IA générative : correspondance de mots-clés, synonymes et FAQ.
export interface ChatAnswer { text: string; links: { label: string; href: string }[]; intent: string; suggestions?: string[] }

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/['’]/g, " ").replace(/[^a-z0-9\u0600-\u06FF% ]/g, " ").replace(/\s+/g, " ").trim();

// Fautes fréquentes + synonymes Darija/EN/AR -> forme canonique
const SYNONYMS: [RegExp, string][] = [
  [/\b(comission|comision|commision|commissions|nisba|pourcentage|العمولة|عمولة|نسبة)\b/g, "commission"],
  [/\b(inscrition|inscrire|inscrit|s inscrire|register|signup|sign up|ntsajjel|tsajjel|sajjel|تسجيل|نسجل)\b/g, "inscription"],
  [/\b(payement|paiements|payer|paye|payment|pay|paid|khallas|khalass|خلاص|دفع|يخلص)\b/g, "paiement"],
  [/\b(misson|missions|offre|offres|khdma|khedma|خدمة|مهمة|مهام)\b/g, "mission"],
  [/\b(commercial|commerciaux|vendeur|vendeurs|agent|agents|وكيل|تجاري|بائع)\b/g, "agent"],
  [/\b(entreprise|entreprises|societe|company|companies|business|شركة|شركات)\b/g, "entreprise"],
  [/\b(gratuit|gratuite|free|fabor|مجاني|بلاش)\b/g, "gratuit"],
  [/\b(postuler|candidature|candidater|apply|application|ترشيح|نقدم)\b/g, "postuler"],
  [/\b(vente|ventes|vendre|sale|sales|sell|بيع|نبيع)\b/g, "vente"],
  [/\b(prix|tarif|tarifs|cost|price|ثمن|سعر)\b/g, "tarifs"],
  [/\b(aide|help|support|مساعدة|عاوني)\b/g, "aide"],
  [/\b(mot de passe|password|كلمة السر)\b/g, "motdepasse"],
  [/\b(supprimer|delete|حذف|نحذف)\b/g, "supprimer"],
  [/\b(contrat|accord|contract|عقد|اتفاق)\b/g, "contrat"],
  [/\b(litige|desaccord|dispute|plainte|mochkil|مشكل|نزاع)\b/g, "litige"],
  [/\b(annulation|annuler|retour|remboursement|cancel|إلغاء|رجوع)\b/g, "annulation"],
  [/\b(recrutement|recruter|embaucher|hiring|توظيف)\b/g, "recrutement"],
  [/\b(ville|villes|city|مدينة)\b/g, "ville"],
  [/\b(secteur|secteurs|domaine|industry|مجال|قطاع)\b/g, "secteur"],
];
const AR_SYNONYMS: [string, string][] = [["العمولة","commission"],["عمولة","commission"],["تسجيل","inscription"],["خلاص","paiement"],["دفع","paiement"],["مهمة","mission"],["مهام","mission"],["وكيل","agent"],["شركة","entreprise"],["مجاني","gratuit"],["بيع","vente"],["ثمن","tarifs"],["مساعدة","aide"],["عقد","contrat"],["نزاع","litige"],["إلغاء","annulation"],["توظيف","recrutement"],["مدينة","ville"],["قطاع","secteur"],["سلام","bonjour"],["شكرا","merci"]];
const canon = (s: string) => { let q = " " + norm(s) + " "; for (const [re, to] of SYNONYMS) q = q.replace(re, to); for (const [ar, to] of AR_SYNONYMS) q = q.split(ar).join(" " + to + " "); return q.replace(/\s+/g, " ").trim(); };

interface Intent { id: string; keys: string[]; text: string; links: ChatAnswer["links"]; suggestions?: string[] }
const L = {
  missions: { label: "Voir les missions", href: "/missions" },
  agents: { label: "Agents commerciaux", href: "/agents" },
  entreprises: { label: "Entreprises", href: "/entreprises" },
  faq: { label: "FAQ complète", href: "/faq" },
  contact: { label: "Contact & support", href: "/contact" },
  tarifs: { label: "Tarifs & calculateur", href: "/tarifs" },
  how: { label: "Comment ça marche", href: "/comment-ca-marche" },
  about: { label: "À propos de Sellink", href: "/a-propos" },
  co: { label: "Je suis une entreprise", href: "/inscription?role=company" },
  rep: { label: "Je suis commercial", href: "/inscription?role=rep" },
  login: { label: "Connexion", href: "/connexion" },
  dash: { label: "Tableau de bord", href: "/dashboard" },
};

export const CHAT_INTENTS: Intent[] = [
  { id: "commission", keys: ["commission", "7%", "3%", "10%", "700", "300"], text: "La commission est de 10% après une vente confirmée : 7% pour le commercial, 3% pour Sellink. Exemple : vente de 10 000 MAD → 700 MAD commercial, 300 MAD Sellink, 1 000 MAD total. C'est l'entreprise qui paie, le prix du client ne change pas. Donnez-moi un montant (ex. « 20000 ») et je calcule.", links: [L.tarifs, L.faq], suggestions: ["Calcule pour 20000 MAD", "Quand la commission est-elle due ?", "Qui paie la commission ?"] },
  { id: "inscription", keys: ["inscription", "gratuit", "gratuite", "creer un compte", "ouvrir un compte"], text: "L'inscription est gratuite, pour les entreprises comme pour les commerciaux, et la publication de mission aussi. Guide : 1) choisissez votre profil, 2) informations et contact (+212), 3) profil business ou professionnel, 4) sécurité. Aucun frais caché.", links: [L.co, L.rep], suggestions: ["Comment publier une mission ?", "Comment postuler ?", "C'est quoi Sellink ?"] },
  { id: "mission", keys: ["mission", "publier", "postuler"], text: "Une mission = une opportunité de vente publiée gratuitement par une entreprise (produit/service, secteur, ville, conditions). Les agents postulent, l'entreprise choisit, l'agent vend, déclare la vente avec preuve, l'entreprise confirme sous 7 jours.", links: [L.missions, L.how], suggestions: ["Missions à Casablanca", "Comment être sélectionné ?", "Statuts de candidature"] },
  { id: "agent", keys: ["agent", "trouver un", "profil"], text: "Les agents commerciaux sont des vendeurs indépendants. Vous pouvez les découvrir par ville, secteur, compétences, langues et disponibilité, avec un score de compatibilité transparent (secteur 40, ville 30, compétences 20, langues 10 — pas une IA opaque). Email et téléphone ne sont jamais publics.", links: [L.agents, L.entreprises], suggestions: ["Agents à Rabat", "Comment marche le matching ?", "Créer un profil commercial"] },
  { id: "confirmation", keys: ["confirme", "confirmee", "confirmation", "confirmer", "preuve", "vente confirmee", "تأكيد"], text: "Une vente confirmée = le client a payé (ou commande signée + premier paiement en B2B), l'agent déclare avec preuve (facture, commande, paiement client), et l'entreprise confirme dans la plateforme sous 7 jours. Sans réponse : revue en litige, pas de confirmation automatique. Refus toujours motivé.", links: [L.how, L.faq], suggestions: ["Quelles preuves fournir ?", "Délai de paiement", "Que faire en cas de désaccord ?"] },
  { id: "paiement", keys: ["paiement", "virement", "delai", "quand suis je", "quand est ce"], text: "Après confirmation, l'entreprise paie par virement sous 15 jours : 7% à l'agent et 3% à Sellink. Sellink ne détient pas les fonds, pas de séquestre, pas de paiement automatique promis. Le paiement n'est marqué « payé » qu'après confirmation de réception par l'agent.", links: [L.tarifs, L.faq], suggestions: ["Calcule pour 50000 MAD", "Annulation et retour", "Suivi des commissions"] },
  { id: "annulation", keys: ["annulation", "rembours"], text: "Annulation ou retour sous 14 jours après confirmation : la commission est annulée ou déduite du prochain paiement. Au-delà, le cas est traité en désaccord avec preuves des deux parties.", links: [L.faq], suggestions: ["Comment sont traités les désaccords ?", "Quand la commission est-elle due ?"] },
  { id: "litige", keys: ["litige", "probleme", "signaler"], text: "En cas de désaccord : statut litige sur la vente, preuves des deux parties, médiation Sellink sous 10 jours ouvrés, décision consignée. La fraude entraîne une suspension du compte. Pour signaler : page Contact avec les références de la mission ou de la vente.", links: [L.contact, L.faq], suggestions: ["Contacter le support", "Quelles preuves fournir ?"] },
  { id: "matching", keys: ["matching", "score", "compatibilite", "bon agent", "recommande"], text: "« Trouver le bon agent » : score transparent sur 100 — même secteur 40 points, même ville 30, compétences citées dans la mission 20, langues renseignées 10. Les raisons sont affichées. C'est un calcul défini, pas une évaluation par IA, et l'entreprise décide toujours.", links: [L.agents, L.missions], suggestions: ["Voir les agents", "Comment choisir un commercial ?"] },
  { id: "statuts", keys: ["statut", "statuts", "en attente", "acceptee", "refusee", "retiree", "suivi candidature"], text: "Statuts de candidature : en attente → acceptée ou refusée par l'entreprise ; l'agent peut retirer sa candidature (retirée) puis re-postuler. Statuts de vente : déclarée → confirmée/refusée/litige. Paiement : à payer → paiement déclaré → payée.", links: [L.dash, L.missions], suggestions: ["Comment postuler ?", "Comment suivre mes ventes ?"] },
  { id: "dashboard", keys: ["dashboard", "tableau de bord", "espace", "mes ventes", "mes candidatures", "notifications", "messages", "messagerie"], text: "Le tableau de bord regroupe selon votre rôle : missions, candidatures, ventes déclarées/confirmées, commissions estimées vs payées, messages et notifications. L'entreprise y confirme les ventes et déclare les paiements ; l'agent y suit candidatures, ventes et commissions.", links: [L.dash, L.login], suggestions: ["Comment publier une mission ?", "Suivi des commissions"] },
  { id: "contrat", keys: ["contrat", "juridique", "legal", "cndp", "loi"], text: "Les conditions de la mission et l'historique sur la plateforme documentent l'accord. Nous recommandons un accord écrit entre entreprise et agent avant de commencer. Sellink ne fournit pas de certification juridique ni de garantie légale.", links: [L.faq, L.how], suggestions: ["Comment une vente est-elle confirmée ?", "Protection des informations"] },
  { id: "verification", keys: ["verification", "verifie", "badge", "ice", "rc", "confiance"], text: "Le statut de vérification est affiché sur les profils. Aucun badge « vérifié » sans contrôle réel : la vérification documentaire complète (ICE/RC pour les entreprises) est en cours de mise en place. Les profils de démonstration sont étiquetés « démo ».", links: [L.agents, L.entreprises], suggestions: ["Comment protéger mes informations ?", "C'est quoi un profil démo ?"] },
  { id: "compte", keys: ["motdepasse", "supprimer", "modifier mes informations", "parametres", "exporter", "donnees", "connexion", "connecter"], text: "Compte : modifiez vos informations dans Paramètres, exportez vos données en JSON, ou supprimez le compte avec confirmation par mot de passe. Mot de passe oublié : page Connexion (l'email automatique dépend du fournisseur configuré ; sinon contactez le support).", links: [L.login, L.contact], suggestions: ["Comment contacter Sellink ?", "Inscription gratuite"] },
  { id: "tarifs", keys: ["tarifs", "combien ca coute", "combien coute", "frais"], text: "Tarifs Sellink : inscription gratuite, publication de mission gratuite, aucun abonnement. Seule la commission de 10% après vente confirmée (7% agent, 3% Sellink), payée par l'entreprise.", links: [L.tarifs, L.co], suggestions: ["Calcule pour 10000 MAD", "Sellink ou recrutement classique ?"] },
  { id: "about", keys: ["a propos", "qui etes vous", "sellink c est quoi", "c est quoi sellink", "quoi sellink", "presentation", "maroc", "slogan"], text: "Sellink — « Vendez plus. Recrutez zéro. » Marketplace commerciale pensée pour le Maroc : les entreprises publient des missions, les agents indépendants vendent, la commission (10% = 7% + 3%) n'est due qu'après une vente confirmée. Français, arabe (RTL) et anglais.", links: [L.about, L.how], suggestions: ["Comment ça marche ?", "Voir les missions", "Voir les agents"] },
  { id: "recrutement", keys: ["recrutement", "salaire", "embauche", "difference", "comparaison", "vs"], text: "Recrutement classique : salaire fixe, coûts et délais d'embauche, engagement long. Sellink : inscription et publication gratuites, agents indépendants par mission, commission seulement après vente confirmée. Cela ne supprime pas les obligations légales applicables à chaque partie.", links: [L.how, L.tarifs], suggestions: ["Publier une mission", "Tarifs Sellink"] },
  { id: "secteurs", keys: ["secteur", "domaines", "categories"], text: "Secteurs sur Sellink : " + SECTORS.join(", ") + ". Cliquez un secteur sur la page Missions pour filtrer — les compteurs ne s'affichent que s'il y a de vraies missions.", links: [L.missions], suggestions: ["Missions cosmétiques", "Missions immobilier", "Voir les agents"] },
  { id: "villes", keys: ["ville", "ou etes vous", "regions", "disponible ou"], text: "Villes marocaines couvertes par les filtres : " + MOROCCAN_CITIES.join(", ") + ". Plateforme pensée pour le Maroc (+212, FR/AR) ; nous ne prétendons pas une présence physique partout. Dites-moi une ville, je vous donne le lien filtré.", links: [L.missions, L.agents], suggestions: ["Missions à Agadir", "Agents à Tanger"] },
  { id: "glossaire", keys: ["glossaire", "definition", "que veut dire", "signifie", "c est quoi une mission", "c est quoi un agent"], text: "Glossaire : Mission = opportunité de vente publiée par une entreprise. Agent commercial = vendeur indépendant. Vente confirmée = client payé + confirmation entreprise sous 7 jours avec preuve. Commission = 10% (7% agent, 3% Sellink). Matching = score transparent secteur/ville/compétences/langues. Litige = désaccord traité avec preuves et médiation sous 10 jours ouvrés.", links: [L.how, L.faq], suggestions: ["Comment ça marche ?", "Commission 7% / 3%"] },
  { id: "contact", keys: ["contact", "aide", "equipe", "parler a"], text: "Écrivez à l'équipe via le formulaire de contact : demande enregistrée avec une référence de suivi (SUP-…). Aucun email ni numéro fictif n'est affiché. La FAQ répond aussi à 36 questions.", links: [L.contact, L.faq], suggestions: ["Voir la FAQ", "Signaler un problème"] },
  { id: "bonjour", keys: ["bonjour", "salut", "hello", "salam", "سلام", "merci", "شكرا"], text: "Bonjour ! Assistant Sellink — je réponds sur tout le domaine : commission, inscription, missions, agents, secteurs, villes, confirmation, paiement, litiges, compte. Posez votre question, même en Darija, ou donnez un montant à calculer.", links: [L.missions, L.faq], suggestions: ["C'est quoi Sellink ?", "Commission 7% / 3%", "Missions à Casablanca"] },
];

export const CHAT_FALLBACK: ChatAnswer = {
  intent: "fallback",
  text: "Je n'ai pas trouvé de réponse dans la base Sellink (FAQ + règles v1). Essayez un mot-clé : commission, inscription, mission, agent, paiement, litige, secteur, ville… ou écrivez à l'équipe via le formulaire de contact.",
  links: [L.contact, L.faq],
  suggestions: ["C'est quoi Sellink ?", "Commission 7% / 3%", "Comment postuler ?"],
};

const fmt = (n: number) => n.toLocaleString("fr-FR").replace(/ /g, " ") + " MAD";

function amountAnswer(q: string): ChatAnswer | null {
  const m = q.replace(/(\d)[ .](\d{3})\b/g, "$1$2").match(/\b(\d{3,9})\b/);
  if (!m) return null;
  const amount = parseInt(m[1], 10);
  const bare = /^\d{3,9}( mad| dh| dirhams?)?$/.test(q.trim());
  if (!amount || amount < 100 || (!bare && !/(commission|mad|dh|dirham|vente|calcul|montant|pour)/.test(q))) return null;
  return {
    intent: "calcul",
    text: `Pour une vente confirmée de ${fmt(amount)} : agent 7% = ${fmt(Math.round(amount * 7) / 100)}, Sellink 3% = ${fmt(Math.round(amount * 3) / 100)}, total 10% = ${fmt(Math.round(amount * 10) / 100)}, payé par l'entreprise par virement sous 15 jours après confirmation. Exemple illustratif, selon les conditions de la mission.`,
    links: [L.tarifs, L.faq],
    suggestions: ["Quand suis-je payé ?", "Comment une vente est-elle confirmée ?"],
  };
}

function placeAnswer(q: string): ChatAnswer | null {
  const city = MOROCCAN_CITIES.find(c => q.includes(norm(c)));
  const sector = SECTORS.find(s => q.includes(norm(s)) || q.includes(norm(s).replace(/s$/, "")));
  if (!city && !sector) return null;
  const params = new URLSearchParams();
  if (city) params.set("city", city);
  if (sector) params.set("sector", sector);
  const where = [sector, city].filter(Boolean).join(" · ");
  return {
    intent: "lieu-secteur",
    text: `Voici les missions ${where ? "filtrées (" + where + ")" : ""} et les agents correspondants. Les résultats réels s'affichent sur les pages ; les profils de démonstration sont étiquetés « démo ».`,
    links: [
      { label: "Missions " + where, href: "/missions" + (params.toString() ? "?" + params.toString() : "") },
      { label: "Agents " + where, href: "/agents" + (city ? "?city=" + encodeURIComponent(city) : "") },
    ],
    suggestions: ["Comment postuler ?", "Comment marche le matching ?"],
  };
}

const STOP = new Set("le la les de des du un une et est sont je tu il nous vous comment quel quelle quels quelles que qui quoi ou a au aux en dans sur pour par avec sans plus peut peux doit dois faire etre avoir the how what when where why can is are do does".split(" "));
function faqAnswer(q: string): (ChatAnswer & { faqScore?: number }) | null {
  const words = q.split(" ").filter(w => w.length > 2 && !STOP.has(w));
  if (!words.length) return null;
  let best: (typeof FAQ)[number] | null = null; let score = 0;
  for (const f of FAQ) {
    const hay = canon(f.q + " " + f.cat);
    let s = 0;
    for (const w of words) if (hay.includes(w)) s += w.length;
    if (s > score) { score = s; best = f; }
  }
  if (!best || score < 6) return null;
  return { intent: "faq", faqScore: score, text: best.a, links: [L.faq, L.contact], suggestions: ["Autre question ?", "Voir les missions", "Commission 7% / 3%"] };
}

export function answerChat(query: string): ChatAnswer {
  const q = canon(query);
  if (!q) return CHAT_FALLBACK;
  const calc = amountAnswer(q); if (calc) return calc;
  let best: Intent | null = null; let score = 0;
  for (const it of CHAT_INTENTS) {
    let s = 0;
    for (const k of it.keys) if ((" " + q + " ").includes(" " + norm(k) + " ") || q.includes(norm(k)) && k.includes("%")) s += k.length + 4;
    if (s > score) { score = s; best = it; }
  }
  const place = placeAnswer(q);
  if (place && (!best || best.id === "mission" || best.id === "agent" || best.id === "villes" || best.id === "secteurs")) return place;
  const faq = faqAnswer(q);
  if (faq && (faq.faqScore ?? 0) >= 14 && best?.id !== "calcul") return faq;
  if (best && score >= 8) return { intent: best.id, text: best.text, links: best.links, suggestions: best.suggestions };
  if (faq) return faq;
  if (place) return place;
  return CHAT_FALLBACK;
}

export const QUICK_ACTIONS = [
  { label: "Commission 7% / 3%", query: "comment fonctionne la commission ?" },
  { label: "Calculer un montant", query: "commission pour 20000 MAD" },
  { label: "Inscription gratuite", query: "l'inscription est-elle gratuite ?" },
  { label: "Missions à Casablanca", query: "missions à Casablanca" },
  { label: "Quand suis-je payé ?", query: "délai de paiement" },
  { label: "C'est quoi Sellink ?", query: "c'est quoi Sellink ?" },
];
