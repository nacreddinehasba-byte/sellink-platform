import { commission } from "./commission";
import { FAQ } from "./faq";
import { MOROCCAN_CITIES, SECTORS } from "./store";

// Assistant Sellink — version 2.
// Moteur déterministe (pas d'IA générative) : normalisation, synonymes FR/Darija/AR/EN,
// tolérance aux fautes de frappe, extraction d'entités (montant, ville, secteur),
// puis correspondance d'intentions et repli sur la FAQ.
export interface ChatLink { label: string; href: string }
export interface ChatAnswer { text: string; links: ChatLink[]; intent: string; suggestions?: string[]; confidence?: number; escalate?: boolean }
export interface ChatContext { path?: string; role?: "company" | "rep" | null; locale?: string }

const norm = (s: string) => s.toLowerCase()
  .replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660)) // chiffres arabo-indiens
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/\be[\s-]?mails?\b/g, "email") // « e-mail » / « e mail » -> « email »
  .replace(/['’]/g, " ").replace(/[^a-z0-9\u0600-\u06FF% ]/g, " ").replace(/\s+/g, " ").trim();

// Fautes fréquentes + synonymes Darija/EN/AR -> forme canonique
const SYNONYMS: [RegExp, string][] = [
  [/\b(comission|comision|commision|commissions|nisba|pourcentage|العمولة|عمولة|نسبة)\b/g, "commission"],
  [/\b(inscrition|inscrire|inscrit|s inscrire|register|signup|sign up|ntsajjel|tsajjel|sajjel|تسجيل|نسجل)\b/g, "inscription"],
  [/\b(payement|payements|paiements|payer|paye|payment|pay|paid|khallas|khalass|خلاص|دفع|يخلص)\b/g, "paiement"],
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
  [/\b(justificatif|justificatifs|piece jointe|pieces jointes|attachment|upload|televerser|تحميل الملف)\b/g, "preuve"],
  [/\b(confirmer mon email|verification email|email de verification|mail non recu|pas recu le mail|lien expire|renvoyer|resend)\b/g, "emailverif verification email renvoyer lien expire"],
  [/\b(installer|application mobile|android|iphone|ios|pwa|hors ligne|offline)\b/g, "pwa installer application android iphone"],
  [/\b(arabe|darija|anglais|english|arabic|traduction|rtl|اللغة)\b/g, "langues"],
  [/\b(rgpd|cndp|donnees personnelles|vie privee|confidentialite|privacy)\b/g, "vieprivee"],
  [/\b(scams?|arnaques?|faux profil|fraudes?|fraud|spams?|signaler un compte)\b/g, "securite arnaques fraude spam faux profil"],
];
const AR_SYNONYMS: [string, string][] = [["العمولة","commission"],["عمولة","commission"],["تسجيل","inscription"],["خلاص","paiement"],["دفع","paiement"],["مهمة","mission"],["مهام","mission"],["وكيل","agent"],["شركة","entreprise"],["مجاني","gratuit"],["بيع","vente"],["ثمن","tarifs"],["مساعدة","aide"],["عقد","contrat"],["نزاع","litige"],["إلغاء","annulation"],["توظيف","recrutement"],["مدينة","ville"],["قطاع","secteur"],["سلام","bonjour"],["شكرا","merci"]];

const canon = (s: string) => {
  let q = " " + norm(s) + " ";
  for (const [re, to] of SYNONYMS) q = q.replace(re, to);
  for (const [ar, to] of AR_SYNONYMS) q = q.split(ar).join(" " + to + " ");
  return q.replace(/\s+/g, " ").trim();
};

/** Distance d'édition bornée (tolérance aux fautes de frappe). */
function close(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1 || a.length < 5) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (a.length < b.length) j++;
    else { i++; j++; }
  }
  return true;
}

interface Intent { id: string; keys: string[]; text: string; links: ChatLink[]; suggestions?: string[] }
const L = {
  missions: { label: "Voir les missions", href: "/missions" },
  agents: { label: "Agents commerciaux", href: "/agents" },
  entreprises: { label: "Entreprises", href: "/entreprises" },
  faq: { label: "FAQ complète", href: "/faq" },
  contact: { label: "Contact & support", href: "/contact" },
  aide: { label: "Aide technique", href: "/aide-technique" },
  simulateur: { label: "Simulateur", href: "/simulateur" },
  commande: { label: "Commander (COD) — démo", href: "/commande/nouvelle?mission=demo-m1" },
  publier: { label: "Publier une mission", href: "/connexion?next=%2Fdashboard%23publier" },
  candidater: { label: "Candidater aux missions", href: "/missions" },
  tarifs: { label: "Tarifs & calculateur", href: "/tarifs" },
  how: { label: "Comment ça marche", href: "/comment-ca-marche" },
  about: { label: "À propos de Sellink", href: "/a-propos" },
  co: { label: "Je suis une entreprise", href: "/inscription?role=company" },
  rep: { label: "Je suis commercial", href: "/inscription?role=rep" },
  login: { label: "Connexion", href: "/connexion" },
  dash: { label: "Tableau de bord", href: "/dashboard" },
  paiement: { label: "Paiement & facturation", href: "/paiement" },
  secu: { label: "Paramètres & sécurité", href: "/parametres" },
  reset: { label: "Nouveau mot de passe", href: "/connexion" },
};

export const CHAT_INTENTS: Intent[] = [
  { id: "commission", keys: ["commission", "votre part", "la part Sellink", "la commission", "700", "300", "combien je touche", "ma part"], text: "La commission n'est due qu'après une vente confirmée : elle est partagée entre le commercial et Sellink — soit 700 MAD pour toi sur une vente de 10 000 MAD. C'est l'entreprise qui paie, le prix du client ne change pas. Donne-moi un montant (ex. « 20000 ») et je calcule.", links: [L.tarifs, L.faq], suggestions: ["Calcule pour 20000 MAD", "Quand la commission est-elle due ?", "Qui paie la commission ?"] },
  { id: "inscription", keys: ["inscription", "gratuit", "gratuite", "creer un compte", "ouvrir un compte", "s inscrire", "combien coute l inscription"], text: "L'inscription est gratuite, pour les entreprises comme pour les commerciaux, et la publication de mission aussi. En 4 étapes : profil, informations de contact (+212), profil business ou professionnel, sécurité. Aucun frais caché, aucune carte bancaire demandée.", links: [L.co, L.rep], suggestions: ["Comment publier une mission ?", "Comment postuler ?", "C'est quoi Sellink ?"] },
  { id: "mission", keys: ["mission", "missions ouvertes", "voir les missions"], text: "Une mission = une opportunité de vente publiée gratuitement par une entreprise (produit/service, secteur, ville, conditions et commission). Les agents postulent, l'entreprise choisit, l'agent vend puis déclare la vente avec preuve ; l'entreprise confirme sous 7 jours.", links: [L.missions, L.how], suggestions: ["Missions à Casablanca", "Comment être sélectionné ?", "Statuts de candidature"] },
  { id: "agent", keys: ["agent", "trouver un", "profil", "recruter un commercial"], text: "Les agents commerciaux sont des vendeurs indépendants. Filtre par ville, secteur, compétences, langues et disponibilité, avec un score de compatibilité transparent (secteur 40, ville 30, compétences 20, langues 10 — calcul affiché, pas une IA opaque). Email et téléphone ne sont jamais publics.", links: [L.agents, L.entreprises], suggestions: ["Agents à Rabat", "Comment marche le matching ?", "Créer un profil commercial"] },
  { id: "declarer", keys: ["declarer", "declaration de vente", "declarer une vente", "saisir une vente"], text: "Déclarer une vente : tableau de bord → « Déclarer une vente » (une candidature acceptée est nécessaire). Renseigne la mission, le montant, la référence client et le détail, puis joins la preuve (PDF/JPG/PNG, 5 Mo). La commission est calculée automatiquement (commission partagée) et l'entreprise doit confirmer sous 7 jours. Une même vente (client + montant) ne peut pas être déclarée deux fois.", links: [L.dash, L.paiement], suggestions: ["Quelles preuves fournir ?", "L'entreprise a refusé ma vente", "Quand suis-je payé ?"] },
  { id: "confirmation", keys: ["confirme", "confirmee", "confirmation", "confirmer", "vente confirmee", "تأكيد", "7 jours"], text: "Une vente confirmée = le client a payé (ou commande signée + premier paiement en B2B), l'agent déclare avec preuve (facture, bon de commande, reçu), et l'entreprise confirme dans la plateforme sous 7 jours. Sans réponse : revue en litige, jamais de confirmation automatique. Un refus est toujours motivé.", links: [L.how, L.faq], suggestions: ["Quelles preuves fournir ?", "Délai de paiement", "Que faire en cas de désaccord ?"] },
  { id: "preuve", keys: ["preuve", "facture jointe", "bon de commande", "document", "piece jointe"], text: "Preuves acceptées : facture, bon de commande signé, bon de livraison, reçu, preuve de paiement client ou capture d'une commande. Depuis le tableau de bord, tu joins réellement un fichier (PDF, JPG ou PNG, 5 Mo maximum) au moment de déclarer la vente. Seuls toi, l'entreprise concernée et l'administration pouvez l'ouvrir.", links: [L.dash, L.paiement], suggestions: ["Comment déclarer une vente ?", "L'entreprise peut-elle refuser ?", "Que faire en cas de désaccord ?"] },
  { id: "paiement", keys: ["paiement", "virement", "delai", "15 jours", "quand suis je paye", "quand est ce paye"], text: "Après confirmation, l'entreprise paie par virement sous 15 jours : une part à l'agent et une part à Sellink. Sellink ne détient pas les fonds et ne promet pas de paiement automatique. Le statut ne passe à « payée » qu'après confirmation de réception par l'agent.", links: [L.tarifs, L.faq], suggestions: ["Calcule pour 50000 MAD", "Annulation et retour", "Suivi des commissions"] },
  { id: "annulation", keys: ["annulation", "rembours", "retour produit", "14 jours"], text: "Annulation ou retour sous 14 jours après confirmation : la commission est annulée ou déduite du prochain paiement. Au-delà, le dossier passe en désaccord avec les preuves des deux parties.", links: [L.faq, L.paiement], suggestions: ["Comment sont traités les désaccords ?", "Quand la commission est-elle due ?"] },
  { id: "litige", keys: ["litige", "probleme", "signaler", "desaccord", "contester", "refusee", "vente refusee", "refus"], text: "En cas de désaccord : statut litige sur la vente, preuves des deux parties, médiation Sellink sous 10 jours ouvrés, décision consignée. La fraude entraîne une suspension du compte. Pour signaler, utilise le formulaire de contact avec les références de la mission ou de la vente.", links: [L.contact, L.faq], suggestions: ["Contacter le support", "Quelles preuves fournir ?"] },
  { id: "matching", keys: ["matching", "score", "compatibilite", "bon agent", "recommande"], text: "« Trouver le bon agent » : score transparent sur 100 — même secteur 40 points, même ville 30, compétences citées dans la mission 20, langues renseignées 10. Les raisons sont affichées et l'entreprise décide toujours.", links: [L.agents, L.missions], suggestions: ["Voir les agents", "Comment choisir un commercial ?"] },
  { id: "statuts", keys: ["statut", "statuts", "en attente", "acceptee", "refusee", "retiree", "suivi candidature"], text: "Statuts de candidature : en attente → acceptée ou refusée par l'entreprise ; l'agent peut retirer sa candidature (retirée) puis re-postuler. Statuts de vente : déclarée → confirmée / refusée / litige. Paiement : à payer → paiement déclaré → payée.", links: [L.dash, L.missions], suggestions: ["Comment postuler ?", "Comment suivre mes ventes ?"] },
  { id: "dashboard", keys: ["dashboard", "tableau de bord", "espace", "mes ventes", "mes candidatures", "notifications", "messages", "messagerie"], text: "Le tableau de bord s'adapte à ton rôle : missions, candidatures, ventes déclarées/confirmées, commissions estimées vs payées, messages et notifications. L'entreprise y confirme les ventes et déclare les paiements ; le commercial y suit candidatures, ventes et commissions.", links: [L.dash, L.login], suggestions: ["Comment publier une mission ?", "Suivi des commissions"] },
  { id: "contrat", keys: ["contrat", "juridique", "legal", "loi", "obligations"], text: "Les conditions de la mission et l'historique de la plateforme documentent l'accord. Nous recommandons un accord écrit entre entreprise et agent avant de commencer. Sellink ne fournit pas de certification juridique ni de garantie légale.", links: [L.faq, L.how], suggestions: ["Comment une vente est-elle confirmée ?", "Protection des informations"] },
  { id: "verification", keys: ["verification", "verifie", "badge", "ice", "rc", "confiance"], text: "Le statut de vérification est affiché sur les profils. Aucun badge « vérifié » sans contrôle réel : la vérification documentaire complète (ICE/RC pour les entreprises) est en cours de mise en place. Les profils de démonstration sont étiquetés « démo ».", links: [L.agents, L.entreprises], suggestions: ["Comment protéger mes informations ?", "C'est quoi un profil démo ?"] },
  { id: "compte", keys: ["parametres", "exporter", "connexion", "connecter", "modifier mes informations", "mon compte"], text: "Compte : modifie tes informations dans Paramètres, exporte tes données en JSON, ou supprime le compte avec confirmation par mot de passe. Ta session est un cookie httpOnly signé, valable 7 jours.", links: [L.secu, L.login], suggestions: ["J'ai oublié mon mot de passe", "Comment contacter Sellink ?", "Mes données sont-elles protégées ?"] },
  { id: "motdepasse", keys: ["motdepasse", "mot de passe oublie", "reinitialiser", "oublie", "changer de mot de passe"], text: "Mot de passe oublié : depuis la page Connexion, saisis ton email puis « Mot de passe oublié ». Un lien valable 1 heure arrive par email et ouvre la page de nouveau mot de passe (8 caractères minimum, lien à usage unique). Si le mail n'arrive pas, regarde les indésirables puis écris au support.", links: [L.reset, L.contact], suggestions: ["Je n'ai pas reçu l'e-mail", "Sécurité du compte", "Contacter le support"] },
  { id: "emailverif", keys: ["emailverif", "email non recu", "email de verification", "verification email", "confirmer mon email", "lien expire", "renvoyer l email", "pas recu", "aucun mail"], text: "À l'inscription, un e-mail de confirmation part automatiquement (valable 24 h). Pour le renvoyer : Paramètres → Sécurité → « Renvoyer l'e-mail de confirmation » (3 renvois par heure maximum). Pense à vérifier les spams et à saisir la bonne adresse.", links: [L.secu, L.contact], suggestions: ["Changer mon mot de passe", "Contacter le support"] },
  { id: "tarifs", keys: ["tarifs", "combien ca coute", "combien coute", "frais", "abonnement", "prix"], text: "Tarifs Sellink : inscription gratuite, publication de mission gratuite, aucun abonnement. Seule la commission après vente confirmée (commission partagée), payée par l'entreprise. La page Paiement contient un simulateur et une facture d'exemple.", links: [L.tarifs, L.paiement], suggestions: ["Calcule pour 10000 MAD", "Sellink ou recrutement classique ?", "Quand la commission est-elle due ?"] },
  { id: "facture", keys: ["facture sellink", "comptabilite", "tva", "justificatif de commission", "document comptable"], text: "Chaque commission confirmée peut être documentée par le détail de la vente (montant, parts du commercial et de Sellink, dates) exportable en CSV depuis le tableau de bord. Une facture officielle Sellink est émise par l'équipe comptable ; la TVA de 20% s'applique lorsque la prestation est assujettie.", links: [L.paiement, L.dash], suggestions: ["Voir la facture d'exemple", "Qui paie la commission ?"] },
  { id: "about", keys: ["a propos", "qui etes vous", "sellink c est quoi", "c est quoi sellink", "quoi sellink", "presentation", "maroc", "slogan"], text: "Sellink — « Vendez plus. Recrutez zéro. » Une marketplace commerciale pensée pour le Maroc : les entreprises publient des missions, les commerciaux indépendants vendent, la commission (commission partagée) n'est due qu'après une vente confirmée. Français, arabe (RTL) et anglais.", links: [L.about, L.how], suggestions: ["Comment ça marche ?", "Voir les missions", "Voir les agents"] },
  { id: "recrutement", keys: ["recrutement", "salaire", "embauche", "difference", "comparaison", "vs"], text: "Recrutement classique : salaire fixe, coûts et délais d'embauche, engagement long. Sellink : inscription et publication gratuites, commerciaux indépendants par mission, commission seulement après vente confirmée. Cela ne supprime pas les obligations légales de chaque partie.", links: [L.how, L.tarifs], suggestions: ["Publier une mission", "Tarifs Sellink"] },
  { id: "secteurs", keys: ["secteur", "domaines", "categories"], text: "Secteurs sur Sellink : " + SECTORS.join(", ") + ". Clique un secteur sur la page Missions pour filtrer — les compteurs ne s'affichent que s'il y a de vraies missions.", links: [L.missions], suggestions: ["Missions cosmétiques", "Missions immobilier", "Voir les agents"] },
  { id: "villes", keys: ["ville", "ou etes vous", "regions", "disponible ou"], text: "Villes marocaines couvertes par les filtres : " + MOROCCAN_CITIES.join(", ") + ". Plateforme pensée pour le Maroc (+212, FR/AR) ; nous ne prétendons pas une présence physique partout. Dis-moi une ville et je te donne le lien filtré.", links: [L.missions, L.agents], suggestions: ["Missions à Agadir", "Agents à Tanger"] },
  { id: "glossaire", keys: ["glossaire", "definition", "que veut dire", "signifie", "c est quoi une mission", "c est quoi un agent"], text: "Glossaire : Mission = opportunité de vente publiée par une entreprise. Agent commercial = vendeur indépendant. Vente confirmée = client payé + confirmation entreprise sous 7 jours avec preuve. Commission = partagée entre le commercial et Sellink, après vente confirmée. Matching = score transparent secteur/ville/compétences/langues. Litige = désaccord traité avec preuves et médiation sous 10 jours ouvrés.", links: [L.how, L.faq], suggestions: ["Comment ça marche ?", "Comment marche la commission ?"] },
  { id: "langues", keys: ["langue", "arabe", "darija", "anglais", "traduction", "rtl"], text: "Le site est en français par défaut. Le sélecteur FR / EN / AR change la navigation, l'accueil, la FAQ, le contact et l'inscription ; l'arabe s'affiche en RTL. Le reste des pages est en cours de traduction — nous préférons l'annoncer plutôt que d'afficher une traduction approximative.", links: [L.faq, L.contact], suggestions: ["C'est quoi Sellink ?", "Contacter le support"] },
  { id: "pwa", keys: ["installer", "application mobile", "installer l application", "application", "android", "iphone", "pwa", "hors ligne"], text: "Sellink s'installe comme une application : ouvrez le site dans Chrome ou Safari, puis « Ajouter à l'écran d'accueil ». L'interface est pensée mobile d'abord (barre d'onglets, zones tactiles ≥ 44 px, champs à 16 px sans zoom iOS).", links: [L.missions, L.dash], suggestions: ["Comment postuler ?", "Voir le tableau de bord"] },
  { id: "vieprivee", keys: ["rgpd", "cndp", "donnees personnelles", "vie privee", "confidentialite", "privacy", "privees", "privee", "protegees", "protection des donnees"], text: "Vos coordonnées ne sont jamais publiques : un visiteur voit le nom, la ville, le secteur et les compétences, jamais l'email ni le téléphone. La messagerie interne remplace les échanges directs. Vos données sont exportables en JSON et supprimables depuis Paramètres.", links: [L.secu, L.faq], suggestions: ["Supprimer mon compte", "Comment protéger mes informations ?"] },
  { id: "securite", keys: ["securite", "arnaque", "arnaques", "faux profil", "fraude", "spam", "signaler un compte", "escroquerie", "usurpation"], text: "Pour signaler un comportement suspect (faux profil, demande de paiement hors plateforme, propos abusifs) : formulaire de contact avec la référence du profil ou de la mission. Les échanges hors plateforme ne sont pas couverts par la médiation Sellink.", links: [L.contact, L.faq], suggestions: ["Comment sont traités les désaccords ?", "Contacter le support"] },
  { id: "contact", keys: ["contact", "aide", "equipe", "parler a", "humain", "support"], text: "Écris à l'équipe via le formulaire de contact : la demande est enregistrée avec une référence de suivi (SUP-…). Aucun email ni numéro fictif n'est affiché. La FAQ répond aussi à 36 questions.", links: [L.contact, L.faq], suggestions: ["Voir la FAQ", "Signaler un problème"] },
  { id: "publier", keys: ["publier une mission", "creer une mission", "poster une mission", "post a mission", "n9ayed mission", "publier"], text: "Publier une mission (entreprise, gratuit) : connectez-vous, tableau de bord → « Publier une mission », décrivez produit, ville, client cible et conditions, puis publiez. Les commerciaux postulent, vous choisissez. Le lien ci-dessous vous connecte puis vous ramène directement au formulaire.", links: [L.publier, L.co], suggestions: ["Comment choisir un commercial ?", "Territoire protégé, c'est quoi ?"] },
  { id: "candidater", keys: ["candidater", "postuler a une mission", "comment postuler"], text: "Candidater (commercial, gratuit) : ouvrez une mission, lisez les conditions écrites, puis « Postuler » avec un message court. L'entreprise accepte ou refuse ; vous suivez le statut dans votre tableau de bord. Les missions démo sont étiquetées « démo ».", links: [L.candidater, L.rep], suggestions: ["Missions à Casablanca", "Comment déclarer une vente ?"] },
  { id: "cod", keys: ["cod", "commander", "commande", "paiement a la livraison", "livraison", "suivre ma commande"], text: "Commande COD : depuis une mission, « Commander (COD) » en 1 clic, formulaire nom/téléphone/adresse/montant, référence CMD-… de suivi public. Vous payez à la livraison au livreur ou à l'entreprise ; Sellink ne détient aucun fonds. Essayez la démo ci-dessous.", links: [L.commande, L.missions], suggestions: ["Quand la commission est-elle due ?", "Suivi des commissions"] },
  { id: "simulateur", keys: ["simulateur", "simuler", "combien je vais gagner", "revenu estime"], text: "Le simulateur calcule en MAD : part du commercial par vente confirmée, et pour l'entreprise le coût après vente contre le coût fixe d'un recrutement. Hypothèses étiquetées, aucun revenu garanti.", links: [L.simulateur, L.tarifs], suggestions: ["Calcule pour 20000 MAD", "Tarifs Sellink"] },
  { id: "oauth", keys: ["google", "github", "oauth", "connexion externe", "se connecter avec"], text: "Connexion Google/GitHub : boutons sur Connexion et Inscription. Si le badge « Bientôt » s'affiche, les identifiants du fournisseur ne sont pas encore configurés sur cet environnement — utilisez e-mail + mot de passe ou une passkey. Un compte existant avec le même e-mail doit d'abord se connecter par mot de passe.", links: [L.login, L.aide], suggestions: ["Passkey, comment ça marche ?", "Mot de passe oublié", "Créer un ticket support"] },
  { id: "passkey", keys: ["passkey", "empreinte", "face id", "cle de securite", "biometrie"], text: "Passkey : Connexion → « Se connecter avec une passkey » (empreinte/visage de votre appareil, aucun mot de passe envoyé). Pour l'enregistrer : Paramètres → Sécurité. Si l'appareil ne la propose pas, vérifiez le navigateur à jour, puis réessayez ou utilisez le mot de passe.", links: [L.login, L.secu, L.aide], suggestions: ["Mot de passe oublié", "Créer un ticket support"] },
  { id: "login-bloque", keys: ["je ne peux pas me connecter", "connexion impossible", "compte bloque", "identifiants incorrects", "ca ne marche pas", "bug", "erreur technique", "page blanche"], text: "Dépannage connexion : 1) vérifiez l'e-mail exact et les majuscules du mot de passe ; 2) « Mot de passe oublié » envoie un lien valable 1 h (regardez les indésirables) ; 3) Google/GitHub « Bientôt » = fournisseur non configuré, utilisez l'e-mail ; 4) passkey refusée = réessayez sur l'appareil d'origine. Toujours bloqué ? Créez un ticket : l'équipe le voit dans l'administration.", links: [L.aide, L.login], suggestions: ["Mot de passe oublié", "Créer un ticket support"] },
  { id: "ticket", keys: ["ticket", "humain", "escalade", "plainte technique", "parler a un humain", "support technique"], text: "Je peux créer un ticket support : cliquez « Créer un ticket support » sous cette réponse, décrivez le problème, vous recevez une référence SUP-… Le ticket arrive dans la boîte support de l'administration. Réponse honnête : pas de délai garanti affiché, l'équipe répond dès que possible.", links: [L.aide, L.contact], suggestions: ["Aide technique pas à pas", "Voir la FAQ"] },
  { id: "aide-technique", keys: ["aide technique", "guide pas a pas", "tutoriel", "statut du service"], text: "L'aide technique regroupe : statut du service en direct, guides pas à pas (connexion, OAuth, passkey, publier, candidater, commander COD, paiement), et le formulaire de ticket.", links: [L.aide], suggestions: ["Créer un ticket support", "Comment publier une mission ?"] },
  { id: "territoire", keys: ["territoire", "zone protegee", "exclusivite"], text: "Territoire protégé : l'entreprise peut réserver une ville + un secteur au commercial accepté, pour une durée écrite dans la mission. Visible avant de candidater, pas négocié après coup.", links: [L.missions, L.how], suggestions: ["Voir les missions", "Anti-doublon, c'est quoi ?"] },
  { id: "antidoublon", keys: ["anti doublon", "antidoublon", "doublon", "meme prospect"], text: "Anti-doublon : quand vous ajoutez un prospect à votre pipeline, Sellink vous alerte si un autre commercial le suit déjà. Le contact est hashé : son identité n'est jamais révélée.", links: [L.dash, L.how], suggestions: ["Comment postuler ?", "Voir les missions"] },
  { id: "bonjour", keys: ["bonjour", "salut", "hello", "salam", "سلام", "merci", "شكرا"], text: "Bonjour ! Assistant Sellink — je réponds sur la commission, l'inscription, les missions, les agents, les preuves, le paiement, les litiges, les langues et le compte. Pose ta question, même en Darija, ou donne un montant à calculer.", links: [L.missions, L.faq], suggestions: ["C'est quoi Sellink ?", "Comment marche la commission ?", "Missions à Casablanca"] },
];

export const CHAT_FALLBACK: ChatAnswer = {
  intent: "fallback",
  escalate: true,
  confidence: 0,
  text: "Je n'ai pas trouvé de réponse dans la base Sellink (FAQ + règles v1). Essaie un mot-clé : commission, inscription, mission, agent, preuve, paiement, litige, secteur, ville… ou écris à l'équipe via le formulaire de contact.",
  links: [L.contact, L.faq],
  suggestions: ["C'est quoi Sellink ?", "Comment marche la commission ?", "Comment postuler ?"],
};

const fmt = (n: number) => n.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ") + " MAD";

/** Extrait un montant : « 20 000 », « 20.000 », « 20k », « 20000 MAD », chiffres arabo-indiens. */
function extractAmount(raw: string): number | null {
  const q = norm(raw).replace(/(\d)\s(\d{3})\b/g, "$1$2").replace(/(\d)\.(\d{3})\b/g, "$1$2");
  const k = q.match(/\b(\d{1,3})\s?k\b/);
  if (k) return parseInt(k[1], 10) * 1000;
  const m = q.match(/\b(\d{3,9})\b/);
  return m ? parseInt(m[1], 10) : null;
}

function amountAnswer(q: string): ChatAnswer | null {
  const amount = extractAmount(q);
  if (!amount || amount < 100) return null;
  const compact = q.trim().replace(/(\d)\s(\d{3})\b/g, "$1$2");
  const bare = /^\d{3,9}( mad| dh| dirhams?)?$/.test(compact);
  if (!bare && !/(commission|mad|dh|dirham|vente|calcul|montant|pour|touche|part|gagne|gain|encaisse|combien|sur|net|brut)/.test(q)) return null;
  const { rep: repShare, platform: platformShare, total: totalShare } = commission(amount);
  return {
    intent: "calcul",
    confidence: 95,
    text: `Pour une vente confirmée de ${fmt(amount)} : part du commercial = ${fmt(repShare)}, part Sellink = ${fmt(platformShare)}, total = ${fmt(totalShare)}. C'est l'entreprise qui paie, par virement sous 15 jours après confirmation. Exemple illustratif : les conditions de la mission font foi.`,
    links: [L.tarifs, L.faq],
    suggestions: ["Quand suis-je payé ?", "Comment une vente est-elle confirmée ?", "Voir la facture d'exemple"],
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
    confidence: 88,
    text: `Voici les missions ${where ? "filtrées (" + where + ")" : ""} et les agents correspondants. Les résultats réels s'affichent sur les pages ; les profils de démonstration sont étiquetés « démo ».`,
    links: [
      { label: "Missions " + where, href: "/missions" + (params.toString() ? "?" + params.toString() : "") },
      { label: "Agents " + where, href: "/agents" + (city ? "?city=" + encodeURIComponent(city) : "") },
    ],
    suggestions: ["Comment postuler ?", "Comment marche le matching ?", "Comment marche la commission ?"],
  };
}

const STOP = new Set("le la les de des du un une et est sont je tu il nous vous comment quel quelle quels quelles que qui quoi ou a au aux en dans sur pour par avec sans plus peut peux doit dois faire etre avoir the how what when where why can is are do does mon ma mes ton ta tes son sa ses ce cet cette ces d l s n y".split(" "));

function faqAnswer(q: string): (ChatAnswer & { faqScore?: number }) | null {
  const words = q.split(" ").filter(w => w.length > 2 && !STOP.has(w));
  if (!words.length) return null;
  let best: (typeof FAQ)[number] | null = null;
  let score = 0;
  for (const f of FAQ) {
    const hay = canon(f.q + " " + f.cat + " " + f.a);
    let s = 0;
    for (const w of words) {
      if (hay.includes(w)) s += w.length;
      else if (close(w, hay.split(" ").find(x => close(w, x)) ?? "")) s += Math.max(0, w.length - 2);
    }
    if (s > score) { score = s; best = f; }
  }
  if (!best || score < 6) return null;
  return { intent: "faq", faqScore: score, confidence: Math.min(85, 40 + score * 2), text: best.a, links: [L.faq, L.contact], suggestions: ["Autre question ?", "Voir les missions", "Comment marche la commission ?"] };
}

const PAGE_HINTS: [string, string, ChatLink[]][] = [
  ["/missions", "Vous êtes sur les missions : filtrez par ville/secteur, ouvrez une mission pour candidater ou commander en COD.", [L.candidater, L.commande]],
  ["/dashboard", "Vous êtes dans votre tableau de bord : publier, candidatures, ventes, prospects anti-doublon et commandes COD y sont regroupés.", [L.dash, L.aide]],
  ["/connexion", "Vous êtes sur la connexion : e-mail + mot de passe, Google/GitHub si configurés, ou passkey. Après connexion, vous revenez à la page demandée.", [L.aide, L.login]],
  ["/commande", "Vous êtes sur une commande COD : la référence CMD-… suit la commande jusqu'à « livrée payée », paiement à la livraison.", [L.commande, L.aide]],
  ["/paiement", "Vous êtes sur le paiement : commission après vente confirmée, virement sous 15 jours, retour 14 jours.", [L.paiement, L.simulateur]],
  ["/aide-technique", "Vous êtes sur l'aide technique : guides pas à pas et ticket support ci-dessous.", [L.aide]],
];

export function answerChat(query: string, ctx: ChatContext = {}): ChatAnswer {
  const q = canon(query);
  if (!q) return CHAT_FALLBACK;
  // Contexte page : question vague (« aide », « comment ? ») -> réponse de la page.
  if (ctx.path && /^(aide|help|comment|quoi faire|et maintenant|support)$/.test(q)) {
    const hint = PAGE_HINTS.find(([p]) => ctx.path!.startsWith(p));
    if (hint) return { intent: "contexte-page", confidence: 90, text: hint[1], links: hint[2], suggestions: ["Créer un ticket support", "Comment marche la commission ?"] };
  }

  // 1) Montant (le plus spécifique)
  const calc = amountAnswer(q);
  if (calc) return calc;

  // 2) Intention : mots-clés exacts puis tolérance aux fautes
  const padded = " " + q + " ";
  const words = q.split(" ").filter(Boolean);
  let best: Intent | null = null;
  let score = 0;
  for (const it of CHAT_INTENTS) {
    let s = 0;
    for (const k of it.keys) {
      const nk = norm(k);
      if (padded.includes(" " + nk + " ") || q.includes(nk)) s += nk.length + 4;
      else if (!nk.includes(" ") && words.some(w => close(w, nk))) s += Math.max(2, nk.length - 2);
    }
    if (s > score) { score = s; best = it; }
  }

  // 3) Lieu / secteur explicite (on ne court-circuite pas une intention forte)
  const place = placeAnswer(q);
  const placeWanted = !best || ["mission", "agent", "villes", "secteurs"].includes(best.id);
  if (place && placeWanted && score < 20) return place;

  // 4) Arbitrage : une intention reconnue pèse trois fois plus qu'une correspondance FAQ
  const faq = faqAnswer(q);
  if (best && score >= 8 && score * 3 >= (faq?.faqScore ?? 0)) {
    const roleLink = ctx.role === "company" ? L.publier : ctx.role === "rep" ? L.candidater : null;
    const links = roleLink && !best.links.some(l => l.href === roleLink.href) ? [...best.links, roleLink] : best.links;
    return { intent: best.id, text: best.text, links, suggestions: best.suggestions, confidence: Math.min(96, 55 + score * 2), escalate: ["ticket", "login-bloque", "oauth", "passkey", "litige", "contact"].includes(best.id) };
  }
  if (faq) return faq;
  if (place) return place;
  return CHAT_FALLBACK;
}

/** Questions suggérées à l'ouverture (6 chips, ordre = priorité commerciale). */
export const QUICK_ACTIONS: { label: string; query: string; href?: string }[] = [
  { label: "Publier une mission", query: "comment publier une mission ?", href: "/connexion?next=%2Fdashboard%23publier" },
  { label: "Candidater", query: "comment postuler ?", href: "/missions" },
  { label: "Commander (COD)", query: "commander en COD", href: "/commande/nouvelle?mission=demo-m1" },
  { label: "Simulateur", query: "simulateur", href: "/simulateur" },
  { label: "Aide technique", query: "aide technique", href: "/aide-technique" },
  { label: "Commission ?", query: "comment fonctionne la commission ?" },
  { label: "Calculer 20 000 MAD", query: "commission pour 20000 MAD" },
  { label: "Ticket support", query: "créer un ticket support" },
];

/** Sujets proposés après une réponse (repli quand l'intention est floue). */
export const CHAT_TOPICS = [
  "Preuve de vente : quoi joindre ?",
  "Mot de passe oublié",
  "Quelles preuves fournir ?",
  "Comment publier une mission ?",
  "Installer l'application",
  "Parler à un humain",
];
