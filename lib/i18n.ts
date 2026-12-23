// Sellink UI translations. French is the default locale.
// Keys are flat and dotted by section. Every locale carries the same keys.

export type Locale = "fr" | "en" | "ar";

export const defaultLocale: Locale = "fr";

const fr = {
  // Navigation
  "nav.home": "Accueil",
  "nav.missions": "Missions",
  "nav.reps": "Commerciaux",
  "nav.companies": "Entreprises",
  "nav.howItWorks": "Comment ça marche",
  "nav.login": "Connexion",
  "nav.signup": "Inscription",
  "nav.dashboard": "Tableau de bord",
  "nav.messages": "Messages",
  "nav.settings": "Paramètres",
  "nav.agents": "Agents commerciaux",
  "nav.pricing": "Tarifs",
  "nav.about": "À propos",

  // Hero
  "hero.badge": "Plateforme commerciale au Maroc",
  "hero.title": "Vendez plus. Recrutez zéro.",
  "hero.subtitle":
    "Sellink met les entreprises en relation avec des commerciaux indépendants. Vous publiez une mission, un commercial vend pour vous, et vous ne payez qu'après une vente confirmée.",
  "hero.ctaCompany": "Publier une mission",
  "hero.ctaRep": "Trouver des missions",
  "hero.note": "Inscription gratuite. Commission uniquement sur les ventes confirmées.",

  // How it works
  "how.title": "Comment ça marche",
  "how.subtitle": "Le parcours est le même pour tout le monde, du dépôt de la mission au paiement.",
  "how.step1Title": "L'entreprise publie une mission",
  "how.step1Text":
    "Elle décrit le produit ou le service à vendre, le prix, et la zone couverte. La publication ne coûte rien.",
  "how.step2Title": "Un commercial postule",
  "how.step2Text":
    "Les commerciaux inscrits voient la mission et postulent. L'entreprise choisit avec qui elle veut travailler.",
  "how.step3Title": "La vente est confirmée",
  "how.step3Text":
    "Le commercial prospecte et conclut la vente. L'entreprise confirme la vente sur Sellink avant tout paiement.",
  "how.step4Title": "La commission est versée",
  "how.step4Text":
    "Une fois la vente confirmée, la commission de 10 % est répartie : 7 % pour le commercial, 3 % pour Sellink.",

  // Benefits
  "benefits.title": "Ce que Sellink change pour vous",
  "benefits.companyTitle": "Pour les entreprises",
  "benefits.company1": "Aucun salaire fixe à payer, vous payez après la vente.",
  "benefits.company2": "Pas de recrutement à gérer pour un besoin ponctuel.",
  "benefits.company3": "Vous gardez la main : chaque vente passe par votre confirmation.",
  "benefits.company4": "Vous pouvez tester un nouveau marché sans ouvrir de poste.",
  "benefits.repTitle": "Pour les commerciaux",
  "benefits.rep1": "Des missions à choisir selon votre ville et votre secteur.",
  "benefits.rep2": "7 % de commission sur chaque vente confirmée.",
  "benefits.rep3": "Vous travaillez à votre rythme, sans horaires imposés.",
  "benefits.rep4": "Votre historique de ventes reste visible sur votre profil.",

  // Pricing
  "pricing.title": "Tarifs",
  "pricing.subtitle": "Un seul tarif, annoncé dès le départ. Rien à payer avant la première vente confirmée.",
  "pricing.rate": "10 %",
  "pricing.rateLabel": "de commission sur chaque vente confirmée",
  "pricing.repShare": "7 %",
  "pricing.repShareLabel": "pour le commercial qui a conclu la vente",
  "pricing.sellinkShare": "3 %",
  "pricing.sellinkShareLabel": "pour Sellink, pour le suivi et la plateforme",
  "pricing.entry": "Inscription gratuite",
  "pricing.entryLabel": "pour les entreprises comme pour les commerciaux",
  "pricing.exampleTitle": "Exemple",
  "pricing.exampleText":
    "Pour une vente confirmée de 10 000 DH, la commission est de 1 000 DH : 700 DH pour le commercial et 300 DH pour Sellink.",
  "pricing.note":
    "Pas de vente confirmée, pas de commission. Le prix de vente reste fixé par l'entreprise.",

  // Forms
  "forms.loginTitle": "Connexion",
  "forms.signupTitle": "Créer un compte",
  "forms.fullName": "Nom complet",
  "forms.email": "Adresse e-mail",
  "forms.password": "Mot de passe",
  "forms.phone": "Numéro de téléphone",
  "forms.companyName": "Nom de l'entreprise",
  "forms.city": "Ville",
  "forms.sector": "Secteur d'activité",
  "forms.role": "Je m'inscris en tant que",
  "forms.roleCompany": "Entreprise",
  "forms.roleRep": "Commercial",
  "forms.missionTitle": "Titre de la mission",
  "forms.description": "Description",
  "forms.price": "Prix de vente (DH)",
  "forms.deadline": "Date limite",
  "forms.submit": "Envoyer",
  "forms.save": "Enregistrer",
  "forms.cancel": "Annuler",
  "forms.apply": "Postuler",
  "forms.send": "Envoyer le message",
  "forms.search": "Rechercher",
  "forms.filter": "Filtrer",
  "forms.forgotPassword": "Mot de passe oublié ?",
  "forms.haveAccount": "Vous avez déjà un compte ?",
  "forms.noAccount": "Pas encore de compte ?",
  "forms.required": "Champ obligatoire",
  "forms.optional": "Facultatif",

  // Dashboard
  "dashboard.welcome": "Bienvenue",
  "dashboard.overview": "Vue d'ensemble",
  "dashboard.myMissions": "Mes missions",
  "dashboard.myApplications": "Mes candidatures",
  "dashboard.newMission": "Nouvelle mission",
  "dashboard.activeMissions": "Missions en cours",
  "dashboard.totalSales": "Ventes confirmées",
  "dashboard.earnings": "Commissions gagnées",
  "dashboard.pending": "En attente",
  "dashboard.confirmed": "Confirmée",
  "dashboard.paid": "Payée",
  "dashboard.profile": "Mon profil",
  "dashboard.notifications": "Notifications",
  "dashboard.viewAll": "Tout voir",
  "dashboard.status": "Statut",
  "dashboard.date": "Date",
  "dashboard.amount": "Montant",
  "dashboard.client": "Client",

  // FAQ
  "faq.title": "Questions fréquentes",
  "faq.q1": "Combien coûte l'inscription ?",
  "faq.a1":
    "Rien. L'inscription est gratuite pour les entreprises et pour les commerciaux. Sellink ne prend sa part que sur les ventes confirmées.",
  "faq.q2": "Qui fixe le prix de vente ?",
  "faq.a2": "L'entreprise. Elle indique le prix dans sa mission, et le commercial vend à ce prix.",
  "faq.q3": "Quand la commission est-elle payée ?",
  "faq.a3":
    "Après la confirmation de la vente par l'entreprise. La commission de 10 % est alors répartie entre le commercial (7 %) et Sellink (3 %).",
  "faq.q4": "Que se passe-t-il si une vente n'aboutit pas ?",
  "faq.a4": "Il n'y a rien à payer. Sans vente confirmée, aucune commission n'est due.",
  "faq.q5": "Qui peut s'inscrire comme commercial ?",
  "faq.a5":
    "Toute personne qui veut vendre pour des entreprises, avec ou sans expérience. L'entreprise reste libre de choisir ses candidats.",

  // Footer
  "footer.tagline": "Vendez plus. Recrutez zéro.",
  "footer.platform": "Plateforme",
  "footer.legal": "Mentions légales",
  "footer.about": "À propos",
  "footer.contact": "Contact",
  "footer.terms": "Conditions d'utilisation",
  "footer.privacy": "Politique de confidentialité",
  "footer.rights": "Tous droits réservés.",

  // Common
  "common.loading": "Chargement…",
  "common.error": "Une erreur s'est produite. Réessayez dans un instant.",
  "common.success": "C'est fait.",
  "common.back": "Retour",
  "common.next": "Suivant",
  "common.seeMore": "Voir plus",
  "common.currency": "DH",
} as const;

export type TranslationKey = keyof typeof fr;

const en: Record<TranslationKey, string> = {
  // Navigation
  "nav.home": "Home",
  "nav.missions": "Missions",
  "nav.reps": "Sales reps",
  "nav.companies": "Companies",
  "nav.howItWorks": "How it works",
  "nav.login": "Log in",
  "nav.signup": "Sign up",
  "nav.dashboard": "Dashboard",
  "nav.messages": "Messages",
  "nav.settings": "Settings",
  "nav.agents": "Sales agents",
  "nav.pricing": "Pricing",
  "nav.about": "About",

  // Hero
  "hero.badge": "Sales platform in Morocco",
  "hero.title": "Sell more. Hire no one.",
  "hero.subtitle":
    "Sellink connects companies with independent sales reps. You post a mission, a rep sells for you, and you only pay after a confirmed sale.",
  "hero.ctaCompany": "Post a mission",
  "hero.ctaRep": "Find missions",
  "hero.note": "Free registration. Commission only on confirmed sales.",

  // How it works
  "how.title": "How it works",
  "how.subtitle": "The process is the same for everyone, from posting the mission to getting paid.",
  "how.step1Title": "The company posts a mission",
  "how.step1Text":
    "It describes the product or service to sell, the price, and the area covered. Posting is free.",
  "how.step2Title": "A sales rep applies",
  "how.step2Text":
    "Registered reps see the mission and apply. The company chooses who it wants to work with.",
  "how.step3Title": "The sale is confirmed",
  "how.step3Text":
    "The rep prospects and closes the sale. The company confirms the sale on Sellink before any payment.",
  "how.step4Title": "The commission is paid",
  "how.step4Text":
    "Once the sale is confirmed, the 10% commission is split: 7% for the rep, 3% for Sellink.",

  // Benefits
  "benefits.title": "What Sellink changes for you",
  "benefits.companyTitle": "For companies",
  "benefits.company1": "No fixed salary to pay. You pay after the sale.",
  "benefits.company2": "No hiring process to run for a short-term need.",
  "benefits.company3": "You stay in control: every sale goes through your confirmation.",
  "benefits.company4": "You can test a new market without opening a position.",
  "benefits.repTitle": "For sales reps",
  "benefits.rep1": "Missions to pick by your city and your sector.",
  "benefits.rep2": "7% commission on every confirmed sale.",
  "benefits.rep3": "You work at your own pace, with no set hours.",
  "benefits.rep4": "Your sales history stays visible on your profile.",

  // Pricing
  "pricing.title": "Pricing",
  "pricing.subtitle": "One rate, stated up front. Nothing to pay before the first confirmed sale.",
  "pricing.rate": "10%",
  "pricing.rateLabel": "commission on every confirmed sale",
  "pricing.repShare": "7%",
  "pricing.repShareLabel": "for the rep who closed the sale",
  "pricing.sellinkShare": "3%",
  "pricing.sellinkShareLabel": "for Sellink, for follow-up and the platform",
  "pricing.entry": "Free registration",
  "pricing.entryLabel": "for companies and reps alike",
  "pricing.exampleTitle": "Example",
  "pricing.exampleText":
    "On a confirmed sale of 10,000 DH, the commission is 1,000 DH: 700 DH for the rep and 300 DH for Sellink.",
  "pricing.note":
    "No confirmed sale, no commission. The selling price is always set by the company.",

  // Forms
  "forms.loginTitle": "Log in",
  "forms.signupTitle": "Create an account",
  "forms.fullName": "Full name",
  "forms.email": "Email address",
  "forms.password": "Password",
  "forms.phone": "Phone number",
  "forms.companyName": "Company name",
  "forms.city": "City",
  "forms.sector": "Sector",
  "forms.role": "I am signing up as",
  "forms.roleCompany": "A company",
  "forms.roleRep": "A sales rep",
  "forms.missionTitle": "Mission title",
  "forms.description": "Description",
  "forms.price": "Selling price (DH)",
  "forms.deadline": "Deadline",
  "forms.submit": "Submit",
  "forms.save": "Save",
  "forms.cancel": "Cancel",
  "forms.apply": "Apply",
  "forms.send": "Send message",
  "forms.search": "Search",
  "forms.filter": "Filter",
  "forms.forgotPassword": "Forgot your password?",
  "forms.haveAccount": "Already have an account?",
  "forms.noAccount": "No account yet?",
  "forms.required": "Required field",
  "forms.optional": "Optional",

  // Dashboard
  "dashboard.welcome": "Welcome",
  "dashboard.overview": "Overview",
  "dashboard.myMissions": "My missions",
  "dashboard.myApplications": "My applications",
  "dashboard.newMission": "New mission",
  "dashboard.activeMissions": "Active missions",
  "dashboard.totalSales": "Confirmed sales",
  "dashboard.earnings": "Commission earned",
  "dashboard.pending": "Pending",
  "dashboard.confirmed": "Confirmed",
  "dashboard.paid": "Paid",
  "dashboard.profile": "My profile",
  "dashboard.notifications": "Notifications",
  "dashboard.viewAll": "View all",
  "dashboard.status": "Status",
  "dashboard.date": "Date",
  "dashboard.amount": "Amount",
  "dashboard.client": "Client",

  // FAQ
  "faq.title": "Frequently asked questions",
  "faq.q1": "How much does it cost to sign up?",
  "faq.a1":
    "Nothing. Signing up is free for companies and for sales reps. Sellink only takes its share on confirmed sales.",
  "faq.q2": "Who sets the selling price?",
  "faq.a2": "The company. It states the price in its mission, and the rep sells at that price.",
  "faq.q3": "When is the commission paid?",
  "faq.a3":
    "After the company confirms the sale. The 10% commission is then split between the rep (7%) and Sellink (3%).",
  "faq.q4": "What happens if a sale falls through?",
  "faq.a4": "There is nothing to pay. Without a confirmed sale, no commission is due.",
  "faq.q5": "Who can sign up as a sales rep?",
  "faq.a5":
    "Anyone who wants to sell for companies, with or without experience. The company is free to choose its candidates.",

  // Footer
  "footer.tagline": "Sell more. Hire no one.",
  "footer.platform": "Platform",
  "footer.legal": "Legal",
  "footer.about": "About",
  "footer.contact": "Contact",
  "footer.terms": "Terms of use",
  "footer.privacy": "Privacy policy",
  "footer.rights": "All rights reserved.",

  // Common
  "common.loading": "Loading…",
  "common.error": "Something went wrong. Please try again in a moment.",
  "common.success": "Done.",
  "common.back": "Back",
  "common.next": "Next",
  "common.seeMore": "See more",
  "common.currency": "DH",
};

const ar: Record<TranslationKey, string> = {
  // Navigation
  "nav.home": "الرئيسية",
  "nav.missions": "المهمات",
  "nav.reps": "التجاريون",
  "nav.companies": "الشركات",
  "nav.howItWorks": "كيف تعمل المنصة",
  "nav.login": "تسجيل الدخول",
  "nav.signup": "إنشاء حساب",
  "nav.dashboard": "لوحة التحكم",
  "nav.messages": "الرسائل",
  "nav.settings": "الإعدادات",
  "nav.agents": "الوكلاء التجاريون",
  "nav.pricing": "الأسعار",
  "nav.about": "من نحن",

  // Hero
  "hero.badge": "منصة تجارية في المغرب",
  "hero.title": "بِع أكثر. لا توظّف أحداً.",
  "hero.subtitle":
    "تربط Sellink الشركات بتجاريين مستقلين. تنشر مهمة، فيبيع التجاري لصالحك، ولا تدفع إلا بعد تأكيد البيع.",
  "hero.ctaCompany": "انشر مهمة",
  "hero.ctaRep": "ابحث عن مهمات",
  "hero.note": "التسجيل مجاني. العمولة على المبيعات المؤكدة فقط.",

  // How it works
  "how.title": "كيف تعمل المنصة",
  "how.subtitle": "المسار نفسه للجميع، من نشر المهمة إلى صرف العمولة.",
  "how.step1Title": "الشركة تنشر مهمة",
  "how.step1Text":
    "تصف المنتج أو الخدمة المراد بيعها، والسعر، والمنطقة المعنية. النشر مجاني.",
  "how.step2Title": "التجاري يتقدم للمهمة",
  "how.step2Text":
    "يرى التجاريون المسجلون المهمة ويتقدمون لها. والشركة تختار من تريد العمل معه.",
  "how.step3Title": "تأكيد البيع",
  "how.step3Text":
    "يبحث التجاري عن الزبائن ويُتمّ البيع. ثم تؤكد الشركة البيع على Sellink قبل أي دفع.",
  "how.step4Title": "صرف العمولة",
  "how.step4Text":
    "بعد تأكيد البيع، تُقسَّم عمولة 10٪ كما يلي: 7٪ للتجاري و3٪ لـ Sellink.",

  // Benefits
  "benefits.title": "ما الذي يتغير بالنسبة إليك",
  "benefits.companyTitle": "للشركات",
  "benefits.company1": "لا راتب ثابت. تدفع بعد البيع فقط.",
  "benefits.company2": "لا حاجة لتوظيف من أجل حاجة مؤقتة.",
  "benefits.company3": "تبقى أنت صاحب القرار: كل بيع يمر عبر تأكيدك.",
  "benefits.company4": "يمكنك تجربة سوق جديد دون فتح منصب.",
  "benefits.repTitle": "للتجاريين",
  "benefits.rep1": "مهمات تختارها حسب مدينتك وقطاعك.",
  "benefits.rep2": "عمولة 7٪ على كل بيع مؤكد.",
  "benefits.rep3": "تعمل على إيقاعك، دون أوقات مفروضة.",
  "benefits.rep4": "يبقى سجل مبيعاتك ظاهراً في ملفك.",

  // Pricing
  "pricing.title": "التعريفة",
  "pricing.subtitle": "تعريفة واحدة معلنة من البداية. لا شيء يُدفع قبل أول بيع مؤكد.",
  "pricing.rate": "10٪",
  "pricing.rateLabel": "عمولة على كل بيع مؤكد",
  "pricing.repShare": "7٪",
  "pricing.repShareLabel": "للتجاري الذي أتمّ البيع",
  "pricing.sellinkShare": "3٪",
  "pricing.sellinkShareLabel": "لـ Sellink مقابل المتابعة والمنصة",
  "pricing.entry": "التسجيل مجاني",
  "pricing.entryLabel": "للشركات والتجاريين على حد سواء",
  "pricing.exampleTitle": "مثال",
  "pricing.exampleText":
    "في بيع مؤكد بقيمة 10.000 درهم، تكون العمولة 1.000 درهم: 700 درهم للتجاري و300 درهم لـ Sellink.",
  "pricing.note": "لا بيع مؤكد، لا عمولة. وسعر البيع تحدده الشركة دائماً.",

  // Forms
  "forms.loginTitle": "تسجيل الدخول",
  "forms.signupTitle": "إنشاء حساب",
  "forms.fullName": "الاسم الكامل",
  "forms.email": "البريد الإلكتروني",
  "forms.password": "كلمة المرور",
  "forms.phone": "رقم الهاتف",
  "forms.companyName": "اسم الشركة",
  "forms.city": "المدينة",
  "forms.sector": "قطاع النشاط",
  "forms.role": "أسجّل بصفتي",
  "forms.roleCompany": "شركة",
  "forms.roleRep": "تجاري",
  "forms.missionTitle": "عنوان المهمة",
  "forms.description": "الوصف",
  "forms.price": "سعر البيع (درهم)",
  "forms.deadline": "آخر أجل",
  "forms.submit": "إرسال",
  "forms.save": "حفظ",
  "forms.cancel": "إلغاء",
  "forms.apply": "تقديم الطلب",
  "forms.send": "إرسال الرسالة",
  "forms.search": "بحث",
  "forms.filter": "تصفية",
  "forms.forgotPassword": "نسيت كلمة المرور؟",
  "forms.haveAccount": "لديك حساب من قبل؟",
  "forms.noAccount": "ليس لديك حساب بعد؟",
  "forms.required": "حقل إجباري",
  "forms.optional": "اختياري",

  // Dashboard
  "dashboard.welcome": "مرحباً",
  "dashboard.overview": "نظرة عامة",
  "dashboard.myMissions": "مهماتي",
  "dashboard.myApplications": "طلباتي",
  "dashboard.newMission": "مهمة جديدة",
  "dashboard.activeMissions": "المهمات الجارية",
  "dashboard.totalSales": "المبيعات المؤكدة",
  "dashboard.earnings": "العمولات المكتسبة",
  "dashboard.pending": "في الانتظار",
  "dashboard.confirmed": "مؤكدة",
  "dashboard.paid": "مدفوعة",
  "dashboard.profile": "ملفي",
  "dashboard.notifications": "الإشعارات",
  "dashboard.viewAll": "عرض الكل",
  "dashboard.status": "الحالة",
  "dashboard.date": "التاريخ",
  "dashboard.amount": "المبلغ",
  "dashboard.client": "الزبون",

  // FAQ
  "faq.title": "الأسئلة الشائعة",
  "faq.q1": "كم يكلف التسجيل؟",
  "faq.a1":
    "لا شيء. التسجيل مجاني للشركات وللتجاريين. وتأخذ Sellink حصتها من المبيعات المؤكدة فقط.",
  "faq.q2": "من يحدد سعر البيع؟",
  "faq.a2": "الشركة. تذكر السعر في مهمتها، ويبيع التجاري بذلك السعر.",
  "faq.q3": "متى تُصرف العمولة؟",
  "faq.a3":
    "بعد أن تؤكد الشركة البيع. عندها تُقسَّم عمولة 10٪ بين التجاري (7٪) وSellink (3٪).",
  "faq.q4": "ماذا يحدث إذا لم يتم البيع؟",
  "faq.a4": "لا شيء يُدفع. دون بيع مؤكد، لا عمولة مستحقة.",
  "faq.q5": "من يمكنه التسجيل كتجاري؟",
  "faq.a5":
    "كل من يريد البيع لصالح شركات، بخبرة أو دونها. وتبقى الشركة حرة في اختيار مرشحيها.",

  // Footer
  "footer.tagline": "بِع أكثر. لا توظّف أحداً.",
  "footer.platform": "المنصة",
  "footer.legal": "قانوني",
  "footer.about": "من نحن",
  "footer.contact": "اتصل بنا",
  "footer.terms": "شروط الاستعمال",
  "footer.privacy": "سياسة الخصوصية",
  "footer.rights": "جميع الحقوق محفوظة.",

  // Common
  "common.loading": "جارٍ التحميل…",
  "common.error": "حدث خطأ. حاول مرة أخرى بعد لحظة.",
  "common.success": "تم.",
  "common.back": "رجوع",
  "common.next": "التالي",
  "common.seeMore": "عرض المزيد",
  "common.currency": "درهم",
};

export const dict: Record<Locale, Record<TranslationKey, string>> = {
  fr,
  en,
  ar,
};

/** Translate a key. Falls back to French, then to the key itself. */
export function t(locale: Locale, key: TranslationKey): string {
  return dict[locale][key] ?? dict[defaultLocale][key] ?? key;
}

/** Text direction for a locale: Arabic is right-to-left. */
export function dir(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}
