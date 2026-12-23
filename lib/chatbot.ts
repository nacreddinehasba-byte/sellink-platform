export interface ChatAnswer { text: string; links: { label: string; href: string }[]; intent: string }
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
interface Intent { id: string; keys: string[]; text: string; links: { label: string; href: string }[] }
export const CHAT_INTENTS: Intent[] = [
 { id:"commission", keys:["commission","7%","3%","10%","pourcentage","nisba","العمولة","عمولة"], text:"La commission est de 10% après une vente confirmée : 7% pour le commercial, 3% pour Sellink. Exemple : vente de 10 000 MAD → 700 MAD commercial, 300 MAD Sellink. C'est l'entreprise qui paie, le prix du client ne change pas.", links:[{label:"Calculateur de commission",href:"/tarifs"},{label:"FAQ commissions",href:"/faq"}] },
 { id:"inscription", keys:["inscription","inscrire","compte","register","sign up","تسجيل","ntsajjel","sajjel","gratuit","free","مجاني"], text:"L'inscription est gratuite, pour les entreprises comme pour les commerciaux. Choisissez votre profil et suivez les étapes guidées.", links:[{label:"Je suis une entreprise",href:"/inscription?role=company"},{label:"Je suis commercial",href:"/inscription?role=rep"}] },
 { id:"mission", keys:["mission","publier","postuler","candidature","offre","خدمة","مهمة","khdma"], text:"Les entreprises publient des missions gratuitement. Les commerciaux postulent, l'entreprise choisit, puis la vente déclarée avec preuve est confirmée sous 7 jours.", links:[{label:"Voir les missions",href:"/missions"},{label:"Comment ça marche",href:"/comment-ca-marche"}] },
 { id:"agent", keys:["agent","commercial","commerciaux","vendeur","recruter","trouver un","وكيل","تجاري"], text:"Vous pouvez découvrir les agents commerciaux par ville, secteur, compétences et langues, avec un score de compatibilité transparent.", links:[{label:"Agents commerciaux",href:"/agents"},{label:"Entreprises",href:"/entreprises"}] },
 { id:"confirmation", keys:["confirme","confirmation","preuve","vente confirmee","تأكيد","بيع"], text:"Une vente est confirmée quand le client a payé (ou commande signée + premier paiement en B2B) et que l'entreprise confirme dans la plateforme sous 7 jours, avec preuve. Sans réponse, Sellink examine le dossier en litige — pas de confirmation automatique.", links:[{label:"Règles Sellink",href:"/comment-ca-marche"},{label:"FAQ",href:"/faq"}] },
 { id:"paiement", keys:["paiement","payer","virement","delai","payment","pay","خلاص","دفع","khallas"], text:"Après confirmation, l'entreprise paie par virement sous 15 jours : 7% au commercial et 3% à Sellink. Sellink ne détient pas les fonds et ne propose pas de séquestre.", links:[{label:"Tarifs",href:"/tarifs"},{label:"FAQ paiements",href:"/faq"}] },
 { id:"annulation", keys:["annul","retour","rembours","cancel","إلغاء","رجوع"], text:"Si la vente est annulée ou le produit retourné sous 14 jours après confirmation, la commission est annulée ou déduite du prochain paiement.", links:[{label:"FAQ",href:"/faq"}] },
 { id:"litige", keys:["litige","desaccord","dispute","probleme","plainte","نزاع","مشكل","mochkil"], text:"En cas de désaccord, chaque partie fournit ses preuves et Sellink médie sous 10 jours ouvrés. La fraude entraîne une suspension du compte.", links:[{label:"Contacter le support",href:"/contact"},{label:"FAQ",href:"/faq"}] },
 { id:"contact", keys:["contact","support","aide","help","مساعدة","تواصل"], text:"Vous pouvez écrire à l'équipe Sellink via le formulaire de contact. Votre demande est enregistrée avec une référence de suivi.", links:[{label:"Contact & support",href:"/contact"},{label:"Centre d'aide FAQ",href:"/faq"}] },
 { id:"bonjour", keys:["bonjour","salut","hello","hi","salam","سلام","اهلا"], text:"Bonjour ! Je suis l'assistant Sellink. Je réponds à partir de la FAQ et des règles de la plateforme : commission, inscription, missions, confirmation et paiement.", links:[{label:"Voir les missions",href:"/missions"},{label:"Créer un compte",href:"/inscription"}] },
];
export const CHAT_FALLBACK: ChatAnswer = { intent:"fallback", text:"Je n'ai pas trouvé de réponse dans la FAQ Sellink. Reformulez avec un mot-clé (commission, inscription, mission, paiement…) ou écrivez à l'équipe via le formulaire de contact.", links:[{label:"Contacter le support",href:"/contact"},{label:"Voir la FAQ",href:"/faq"}] };
export function answerChat(query: string): ChatAnswer {
 const q = norm(query.trim()); if (!q) return CHAT_FALLBACK;
 let best: Intent | null = null; let score = 0;
 for (const it of CHAT_INTENTS) { let s = 0; for (const k of it.keys) if (q.includes(norm(k))) s += k.length; if (s > score) { score = s; best = it; } }
 return best ? { intent: best.id, text: best.text, links: best.links } : CHAT_FALLBACK;
}
export const QUICK_ACTIONS = [
 { label:"Commission 7% / 3%", query:"comment fonctionne la commission ?" },
 { label:"Inscription gratuite", query:"l'inscription est-elle gratuite ?" },
 { label:"Trouver une mission", query:"voir les missions" },
 { label:"Quand suis-je payé ?", query:"délai de paiement" },
];
