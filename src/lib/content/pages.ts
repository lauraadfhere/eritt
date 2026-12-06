// Copy for the pages listed in the platform guide (§4.3, 4.4, 4.6, 4.8, 4.10,
// 4.15, 4.16, 4.19) that are not covered by public.ts.
import type { Localized } from "./types";

type Doc = { title: Localized; subtitle: Localized; updated: Localized; sections: { title: Localized; body: Localized }[] };

// §4.4 — paths by age stage. `match` selects catalogue lessons by their
// ageStages label; `stage` maps to the profile ageStage enum.
export const ageStages = [
  {
    slug: "little",
    stage: "little",
    ages: "5–9",
    match: ["Child"],
    name: { ar: "الصغار", en: "Little learners", fr: "Petits apprenants" },
    tagline: { ar: "حروف وألوان وأغانٍ وقصص مصوّرة", en: "Letters, colours, songs and picture stories", fr: "Lettres, couleurs, chansons et histoires illustrées" },
    goals: [
      { ar: "التعرّف على الحروف والأصوات", en: "Recognise letters and sounds", fr: "Reconnaître lettres et sons" },
      { ar: "الألوان والأرقام والحيوانات", en: "Colours, numbers and animals", fr: "Couleurs, nombres et animaux" },
      { ar: "تحيات بسيطة مع العائلة", en: "Simple greetings with the family", fr: "Salutations simples en famille" },
    ],
    weeks: 12,
    levels: ["Pre-A1", "A1"],
  },
  {
    slug: "explorers",
    stage: "explorer",
    ages: "10–12",
    match: ["Child", "Explorers"],
    name: { ar: "الأطفال الأكبر", en: "Explorers", fr: "Explorateurs" },
    tagline: { ar: "جمل بسيطة وحوارات مدرسية وقراءة قصيرة", en: "Simple sentences, school dialogues, short reading", fr: "Phrases simples, dialogues scolaires, lectures courtes" },
    goals: [
      { ar: "تقديم النفس والمدرسة", en: "Introduce yourself and your school", fr: "Se présenter, parler de l'école" },
      { ar: "قراءة نصوص قصيرة", en: "Read short texts", fr: "Lire des textes courts" },
      { ar: "كتابة جمل صحيحة", en: "Write correct sentences", fr: "Écrire des phrases correctes" },
    ],
    weeks: 16,
    levels: ["A1", "A2"],
  },
  {
    slug: "teens",
    stage: "teen",
    ages: "13–17",
    match: ["Teen"],
    name: { ar: "المراهقون", en: "Teens", fr: "Adolescents" },
    tagline: { ar: "قواعد، محادثة، تحضير BEM وBAC، ثقافة رقمية", en: "Grammar, speaking, BEM and BAC prep, digital culture", fr: "Grammaire, oral, préparation BEM et BAC, culture numérique" },
    goals: [
      { ar: "إتقان قواعد البرنامج المدرسي", en: "Master the school grammar syllabus", fr: "Maîtriser la grammaire du programme" },
      { ar: "التحضير لامتحاني BEM وBAC", en: "Prepare for the BEM and BAC exams", fr: "Préparer le BEM et le BAC" },
      { ar: "التعبير الشفهي بثقة", en: "Speak with confidence", fr: "S'exprimer à l'oral avec assurance" },
    ],
    weeks: 24,
    levels: ["A2", "B1"],
  },
  {
    slug: "young-adults",
    stage: "adult",
    ages: "18–30",
    match: ["Adult", "Teen (also Adult)"],
    name: { ar: "الشباب", en: "Young adults", fr: "Jeunes adultes" },
    tagline: { ar: "الجامعة، السيرة الذاتية، المقابلات، العمل عن بُعد", en: "University, CVs, interviews, remote work", fr: "Université, CV, entretiens, télétravail" },
    goals: [
      { ar: "كتابة سيرة ذاتية ورسالة تحفيز", en: "Write a CV and cover letter", fr: "Rédiger CV et lettre de motivation" },
      { ar: "اجتياز مقابلة عمل بالإنجليزية", en: "Pass a job interview in English", fr: "Réussir un entretien en anglais" },
      { ar: "التواصل في العمل عن بُعد", en: "Communicate in remote work", fr: "Communiquer en télétravail" },
    ],
    weeks: 20,
    levels: ["A2", "B1", "B2"],
  },
  {
    slug: "adults",
    stage: "senior",
    ages: "30+",
    match: ["Adult", "Senior"],
    name: { ar: "البالغون", en: "Adults", fr: "Adultes" },
    tagline: { ar: "إنجليزية عملية، سفر، تواصل مهني", en: "Practical English, travel, professional communication", fr: "Anglais pratique, voyage, communication pro" },
    goals: [
      { ar: "التعامل اليومي في السفر والإدارة", en: "Handle travel and paperwork", fr: "Gérer voyages et démarches" },
      { ar: "التواصل المهني بالبريد والهاتف", en: "Professional email and phone calls", fr: "E-mails et appels professionnels" },
      { ar: "مساعدة الأبناء في دروسهم", en: "Help your children with homework", fr: "Aider les enfants aux devoirs" },
    ],
    weeks: 16,
    levels: ["A1", "A2", "B1"],
  },
] as const;

// §4.3 — learning modes. `setup` is the profile mode enum used by /setup/mode.
export const learningModes = [
  { slug: "kids", setup: "guided", icon: "Blocks", name: { ar: "وضع الأطفال", en: "Kids mode", fr: "Mode enfants" }, body: { ar: "ألعاب، ألوان، قصص، صوت وصورة.", en: "Games, colours, stories, sound and pictures.", fr: "Jeux, couleurs, histoires, son et image." } },
  { slug: "teens", setup: "exam", icon: "Rocket", name: { ar: "وضع المراهقين", en: "Teen mode", fr: "Mode ados" }, body: { ar: "تحديات، محتوى عصري، تحضير للمدرسة والامتحانات.", en: "Challenges, modern content, school and exam prep.", fr: "Défis, contenu actuel, préparation scolaire et examens." } },
  { slug: "university", setup: "career", icon: "GraduationCap", name: { ar: "وضع الشباب والجامعة", en: "University mode", fr: "Mode université" }, body: { ar: "إنجليزية أكاديمية، سيرة ذاتية، مقابلات عمل.", en: "Academic English, CVs, job interviews.", fr: "Anglais académique, CV, entretiens." } },
  { slug: "adults", setup: "steady", icon: "Coffee", name: { ar: "وضع البالغين", en: "Adult mode", fr: "Mode adultes" }, body: { ar: "إنجليزية يومية وعملية.", en: "Everyday, practical English.", fr: "Anglais quotidien et pratique." } },
  { slug: "professional", setup: "career", icon: "Wrench", name: { ar: "وضع المهنيين والحرفيين", en: "Professional mode", fr: "Mode métiers" }, body: { ar: "مفردات ومحادثات خاصة بالمهنة.", en: "Vocabulary and conversations for your trade.", fr: "Vocabulaire et dialogues du métier." } },
  { slug: "intensive", setup: "intensive", icon: "Zap", name: { ar: "وضع مكثّف", en: "Intensive mode", fr: "Mode intensif" }, body: { ar: "خطة مضغوطة لهدف محدد وبوقت قصير.", en: "A compressed plan for a specific goal, fast.", fr: "Un plan resserré pour un objectif précis." } },
  { slug: "relaxed", setup: "quick", icon: "Leaf", name: { ar: "وضع مريح", en: "Relaxed mode", fr: "Mode détente" }, body: { ar: "وتيرة هادئة بدقائق قليلة يوميًا.", en: "A calm pace, a few minutes a day.", fr: "Un rythme calme, quelques minutes par jour." } },
] as const;

export const modeSteps = [
  { ar: "من أنت؟ طفل، مراهق، طالب، موظف، حرفي، متقاعد…", en: "Who are you? Child, teen, student, employee, craftsperson, retiree…", fr: "Qui êtes-vous ? Enfant, ado, étudiant, salarié, artisan, retraité…" },
  { ar: "ما هدفك؟ محادثة، عمل، دراسة، سفر، امتحان، هجرة…", en: "Your goal? Conversation, work, study, travel, exam, emigration…", fr: "Votre objectif ? Conversation, travail, études, voyage, examen…" },
  { ar: "كم تملك من الوقت يوميًا؟ 10 / 20 / 40 دقيقة", en: "How much time per day? 10 / 20 / 40 minutes", fr: "Combien de temps par jour ? 10 / 20 / 40 minutes" },
  { ar: "اختبار تحديد مستوى سريع (A1 → C1)", en: "A quick placement test (A1 → C1)", fr: "Un test de niveau rapide (A1 → C1)" },
];

// §4.6 — CEFR descriptors.
export const cefrLevels = [
  { level: "A1", name: { ar: "مبتدئ", en: "Beginner", fr: "Débutant" }, can: { ar: "يفهم ويستعمل عبارات يومية مألوفة ويقدّم نفسه.", en: "Understands and uses familiar everyday expressions; introduces themselves.", fr: "Comprend et utilise des expressions familières ; se présente." } },
  { level: "A2", name: { ar: "أساسي", en: "Elementary", fr: "Élémentaire" }, can: { ar: "يتواصل في مهام بسيطة: التسوق، العمل، الطريق.", en: "Communicates in simple tasks: shopping, work, directions.", fr: "Communique lors de tâches simples : achats, travail, chemin." } },
  { level: "B1", name: { ar: "متوسط", en: "Intermediate", fr: "Intermédiaire" }, can: { ar: "يتعامل مع معظم مواقف السفر ويعبّر عن رأيه.", en: "Handles most travel situations and gives opinions.", fr: "Gère la plupart des situations de voyage, donne son avis." } },
  { level: "B2", name: { ar: "فوق المتوسط", en: "Upper intermediate", fr: "Intermédiaire avancé" }, can: { ar: "يتحدث بطلاقة مع متحدثين أصليين ويكتب نصوصًا مفصّلة.", en: "Speaks fluently with native speakers; writes detailed texts.", fr: "Parle avec aisance, rédige des textes détaillés." } },
  { level: "C1", name: { ar: "متقدّم", en: "Advanced", fr: "Avancé" }, can: { ar: "يستعمل اللغة بمرونة في الدراسة والعمل.", en: "Uses the language flexibly for study and work.", fr: "Utilise la langue avec souplesse pour études et travail." } },
];

export const skills = [
  { ar: "استماع", en: "Listening", fr: "Écoute" },
  { ar: "محادثة", en: "Speaking", fr: "Oral" },
  { ar: "قراءة", en: "Reading", fr: "Lecture" },
  { ar: "كتابة", en: "Writing", fr: "Écriture" },
  { ar: "قواعد", en: "Grammar", fr: "Grammaire" },
  { ar: "مفردات", en: "Vocabulary", fr: "Vocabulaire" },
  { ar: "نطق", en: "Pronunciation", fr: "Prononciation" },
];

// §4.8 — tests and exams.
export const exams = [
  { slug: "placement", href: "/setup/placement", status: "live", name: { ar: "اختبار تحديد المستوى", en: "Placement test", fr: "Test de positionnement" }, body: { ar: "يحدّد مستواك من A1 إلى B2 في دقائق.", en: "Finds your level from A1 to B2 in minutes.", fr: "Détermine votre niveau de A1 à B2 en quelques minutes." } },
  { slug: "lesson", href: "/practice", status: "live", name: { ar: "اختبارات بعد كل درس", en: "After-lesson quizzes", fr: "Quiz après chaque leçon" }, body: { ar: "تحقق الخروج في نهاية كل درس مع تصحيح فوري.", en: "An exit check at the end of each lesson, corrected instantly.", fr: "Un contrôle de sortie corrigé immédiatement." } },
  { slug: "unit", href: "/level-test", status: "live", name: { ar: "اختبارات الوحدة والمستوى", en: "Unit and level tests", fr: "Tests d'unité et de niveau" }, body: { ar: "تحقق ذاتي لكل وحدة ثم طلب اختبار رسمي يراجعه أستاذ.", en: "Self-checks per unit, then request an official teacher-reviewed test.", fr: "Auto-évaluations puis test officiel corrigé par un enseignant." } },
  { slug: "bem", href: "/lessons", status: "live", name: { ar: "محاكاة BEM", en: "BEM simulation", fr: "Simulation BEM" }, body: { ar: "تمارين على نمط شهادة التعليم المتوسط.", en: "Practice in the style of the middle-school exam.", fr: "Entraînement au format du BEM." } },
  { slug: "bac", href: "/lessons", status: "live", name: { ar: "محاكاة BAC", en: "BAC simulation", fr: "Simulation BAC" }, body: { ar: "فهم النص والتعبير الكتابي على نمط البكالوريا.", en: "Reading comprehension and writing in BAC format.", fr: "Compréhension et expression écrite au format BAC." } },
  { slug: "interview", href: "/tracks/job-interview", status: "live", name: { ar: "محاكاة مقابلة عمل", en: "Job interview simulation", fr: "Simulation d'entretien" }, body: { ar: "أسئلة مقابلة حقيقية مع تقييم الإجابات.", en: "Real interview questions with feedback on answers.", fr: "Vraies questions d'entretien avec retours." } },
  { slug: "toefl", href: null, status: "soon", name: { ar: "تحضير TOEFL", en: "TOEFL preparation", fr: "Préparation TOEFL" }, body: { ar: "قريبًا بعد إطلاق المستويات العليا.", en: "Coming with the upper levels.", fr: "Bientôt, avec les niveaux supérieurs." } },
  { slug: "ielts", href: null, status: "soon", name: { ar: "تحضير IELTS", en: "IELTS preparation", fr: "Préparation IELTS" }, body: { ar: "قريبًا بعد إطلاق المستويات العليا.", en: "Coming with the upper levels.", fr: "Bientôt, avec les niveaux supérieurs." } },
] as const;

export const quickGuide = [
  { ar: "أنشئ حسابًا مجانيًا", en: "Create a free account", fr: "Créez un compte gratuit" },
  { ar: "اختر وضع التعلّم وأجرِ اختبار المستوى", en: "Pick a learning mode and take the placement test", fr: "Choisissez un mode et passez le test" },
  { ar: "اتبع درس اليوم من لوحتك", en: "Follow today's lesson from your dashboard", fr: "Suivez la leçon du jour" },
  { ar: "راجع الكلمات المستحقة يوميًا", en: "Review your due words daily", fr: "Révisez chaque jour" },
];

// §4.16 — FAQ grouped by topic.
export const faq = [
  {
    topic: { ar: "الاشتراك والدفع", en: "Subscription and payment", fr: "Abonnement et paiement" },
    items: [
      { q: { ar: "هل يمكنني البدء مجانًا؟", en: "Can I start for free?", fr: "Puis-je commencer gratuitement ?" }, a: { ar: "نعم. الباقة التجريبية تتيح الدروس الأساسية واختبار المستوى دون بطاقة دفع.", en: "Yes. The trial plan gives you the core lessons and the placement test with no card needed.", fr: "Oui. L'offre d'essai donne accès aux leçons de base et au test de niveau, sans carte." } },
      { q: { ar: "ما طرق الدفع المتاحة؟", en: "Which payment methods are available?", fr: "Quels moyens de paiement ?" }, a: { ar: "البطاقة الذهبية، CCP، وقسائم التفعيل لدى الشركاء. الأسعار بالدينار الجزائري.", en: "Edahabia card, CCP transfer and activation vouchers from partners. Prices are in Algerian dinars.", fr: "Carte Edahabia, virement CCP et coupons d'activation. Prix en dinars." } },
      { q: { ar: "هل يمكنني الإلغاء أو الاسترجاع؟", en: "Can I cancel or get a refund?", fr: "Puis-je annuler ou être remboursé ?" }, a: { ar: "يمكنك الإلغاء في أي وقت. راجع سياسة الاسترجاع لمعرفة الشروط.", en: "You can cancel anytime. See the refund policy for the conditions.", fr: "Vous pouvez annuler à tout moment. Voir la politique de remboursement." } },
    ],
  },
  {
    topic: { ar: "الشهادات", en: "Certificates", fr: "Certificats" },
    items: [
      { q: { ar: "متى أحصل على شهادة؟", en: "When do I get a certificate?", fr: "Quand ai-je un certificat ?" }, a: { ar: "عند إتمام مستوى أو مسار مهني كامل بنجاح في تحققات الخروج.", en: "When you complete a full level or profession track and pass its exit checks.", fr: "À la fin d'un niveau ou d'un parcours métier, contrôles réussis." } },
      { q: { ar: "هل الشهادة معترف بها رسميًا؟", en: "Is the certificate officially recognised?", fr: "Le certificat est-il reconnu ?" }, a: { ar: "تثبت حاليًا إتمام دروس المنصة. بعد الحصول على الاعتماد تتم مراسلة الجهات الوصية للاعتراف بها.", en: "For now it records completion of platform lessons. Once accredited, we will contact the authorities for recognition.", fr: "Il atteste pour l'instant de la réussite des leçons ; la reconnaissance officielle suivra l'accréditation." } },
      { q: { ar: "كيف يتحقق صاحب العمل من شهادتي؟", en: "How can an employer verify my certificate?", fr: "Comment un employeur vérifie-t-il ?" }, a: { ar: "بإدخال رمز الشهادة في صفحة التحقق.", en: "By entering the certificate code on the verification page.", fr: "En saisissant le code sur la page de vérification." } },
    ],
  },
  {
    topic: { ar: "الأجهزة والاتصال", en: "Devices and connection", fr: "Appareils et connexion" },
    items: [
      { q: { ar: "هل تعمل المنصة على الهاتف؟", en: "Does it work on my phone?", fr: "Ça marche sur mobile ?" }, a: { ar: "نعم، التصميم متجاوب ويمكن تثبيتها كتطبيق من المتصفح.", en: "Yes — the design is responsive and you can install it as an app from your browser.", fr: "Oui, le site est adaptatif et installable depuis le navigateur." } },
      { q: { ar: "هل تستهلك الكثير من الإنترنت؟", en: "Does it use a lot of data?", fr: "Consomme-t-elle beaucoup de données ?" }, a: { ar: "لا. صُمّمت لتكون خفيفة، ويوجد وضع توفير البيانات في الإعدادات.", en: "No. It is built to be light, and a low-data mode is available in settings.", fr: "Non, et un mode économie de données existe." } },
    ],
  },
  {
    topic: { ar: "المستويات والتعلّم", en: "Levels and learning", fr: "Niveaux et apprentissage" },
    items: [
      { q: { ar: "كيف أعرف مستواي؟", en: "How do I know my level?", fr: "Comment connaître mon niveau ?" }, a: { ar: "أجرِ اختبار تحديد المستوى، وسنقترح عليك مسارًا مناسبًا.", en: "Take the placement test and we will suggest a matching path.", fr: "Passez le test de niveau, nous proposerons un parcours." } },
      { q: { ar: "هل يمكنني تغيير وضع التعلّم؟", en: "Can I change my learning mode?", fr: "Puis-je changer de mode ?" }, a: { ar: "نعم، من ملفك الشخصي في أي وقت.", en: "Yes, from your profile at any time.", fr: "Oui, depuis votre profil à tout moment." } },
      { q: { ar: "هل يستطيع الولي متابعة طفله؟", en: "Can a parent follow their child?", fr: "Un parent peut-il suivre son enfant ?" }, a: { ar: "نعم، عبر لوحة ولي الأمر بعد إنشاء ملف الطفل.", en: "Yes, through the parent dashboard after creating the child's profile.", fr: "Oui, via l'espace parent." } },
    ],
  },
];

// §4.15 — blog.
export const blogCategories = {
  tips: { ar: "نصائح", en: "Tips", fr: "Conseils" },
  mistakes: { ar: "أخطاء شائعة", en: "Common mistakes", fr: "Erreurs fréquentes" },
  exams: { ar: "الامتحانات", en: "Exams", fr: "Examens" },
  careers: { ar: "مهن", en: "Careers", fr: "Métiers" },
} as const;

export type BlogPost = {
  slug: string;
  category: keyof typeof blogCategories;
  date: string;
  minutes: number;
  title: Localized;
  excerpt: Localized;
  body: Localized[];
};

export const blogPosts: BlogPost[] = [
  {
    slug: "ten-minutes-a-day",
    category: "tips",
    date: "2026-11-28",
    minutes: 4,
    title: { ar: "عشر دقائق يوميًا تكفي: كيف تبني عادة الإنجليزية", en: "Ten minutes a day is enough: building an English habit", fr: "Dix minutes par jour suffisent : créer l'habitude" },
    excerpt: { ar: "التكرار القصير المنتظم يتفوّق على الجلسات الطويلة المتقطّعة.", en: "Short, regular practice beats long, irregular sessions.", fr: "Une pratique courte et régulière bat les longues séances irrégulières." },
    body: [
      { ar: "الدماغ يتذكّر أفضل عندما نراجع المعلومة على فترات متباعدة. لهذا تعتمد المنصة على التكرار المتباعد.", en: "The brain remembers best when we revisit information at growing intervals. That is why the platform uses spaced repetition.", fr: "Le cerveau retient mieux avec des révisions espacées : c'est la répétition espacée." },
      { ar: "اختر وقتًا ثابتًا: في الصباح، في الحافلة، أو قبل النوم. اربط الدرس بعادة موجودة.", en: "Pick a fixed moment: in the morning, on the bus, or before bed. Attach the lesson to an existing habit.", fr: "Choisissez un moment fixe et associez la leçon à une habitude existante." },
      { ar: "ابدأ بالمراجعة ثم درس جديد. سلسلة الأيام المتتالية في لوحتك ستحفّزك على الاستمرار.", en: "Start with review, then a new lesson. The streak on your dashboard will keep you going.", fr: "Commencez par réviser, puis une nouvelle leçon. La série de jours vous motivera." },
    ],
  },
  {
    slug: "mistakes-algerians-make",
    category: "mistakes",
    date: "2026-11-20",
    minutes: 5,
    title: { ar: "خمسة أخطاء شائعة عند المتعلّمين الجزائريين", en: "Five common mistakes Algerian learners make", fr: "Cinq erreurs fréquentes des apprenants algériens" },
    excerpt: { ar: "من «I am agree» إلى نطق الـ th — وكيف تتجنّبها.", en: "From “I am agree” to the th sound — and how to avoid them.", fr: "De « I am agree » au son th — et comment les éviter." },
    body: [
      { ar: "«I am agree» خطأ متأثر بالفرنسية. الصحيح: I agree.", en: "“I am agree” comes from French « je suis d'accord ». Say: I agree.", fr: "« I am agree » vient du français. On dit : I agree." },
      { ar: "«He have» بدل «He has»: انتبه لحرف s مع الضمائر he/she/it.", en: "“He have” instead of “He has”: watch the -s with he/she/it.", fr: "« He have » au lieu de « He has » : attention au -s." },
      { ar: "نطق th كـ z أو d: ضع طرف لسانك بين أسنانك وانفخ بلطف.", en: "Saying th as z or d: put your tongue between your teeth and blow gently.", fr: "Prononcer th comme z ou d : langue entre les dents, soufflez." },
      { ar: "الكلمات المتشابهة مع الفرنسية مثل actually ≠ actuellement.", en: "False friends with French, like actually ≠ actuellement.", fr: "Faux amis : actually ≠ actuellement." },
      { ar: "ترجمة الجملة حرفيًا من الدارجة. فكّر بالمعنى ثم ابنِ الجملة الإنجليزية.", en: "Translating word-for-word from Darija. Think of the meaning, then build the English sentence.", fr: "Traduire mot à mot depuis la darija. Pensez au sens d'abord." },
    ],
  },
  {
    slug: "bac-english-plan",
    category: "exams",
    date: "2026-11-12",
    minutes: 6,
    title: { ar: "خطة الإنجليزية للبكالوريا في 8 أسابيع", en: "An 8-week English plan for the BAC", fr: "Un plan anglais de 8 semaines pour le BAC" },
    excerpt: { ar: "فهم النص، القواعد، والتعبير الكتابي — أسبوعًا بأسبوع.", en: "Reading, grammar and writing — week by week.", fr: "Compréhension, grammaire et expression — semaine par semaine." },
    body: [
      { ar: "الأسابيع 1–2: مراجعة الأزمنة والمبني للمجهول مع تمارين يومية قصيرة.", en: "Weeks 1–2: tenses and the passive voice, with short daily drills.", fr: "Semaines 1–2 : temps et voix passive." },
      { ar: "الأسابيع 3–5: نص فهم كل يومين مع أسئلة على نمط الامتحان.", en: "Weeks 3–5: a reading text every two days with exam-style questions.", fr: "Semaines 3–5 : un texte tous les deux jours." },
      { ar: "الأسابيع 6–8: تعبير كتابي أسبوعي يصحّحه أستاذ عبر المنصة، ثم امتحان تجريبي.", en: "Weeks 6–8: a weekly essay corrected by a teacher on the platform, then a mock exam.", fr: "Semaines 6–8 : une rédaction corrigée par semaine, puis un examen blanc." },
    ],
  },
  {
    slug: "english-for-mechanics",
    category: "careers",
    date: "2026-11-02",
    minutes: 4,
    title: { ar: "إنجليزية الميكانيكي: كلمات تحتاجها في الورشة", en: "English for mechanics: words you need in the garage", fr: "Anglais du mécanicien : les mots essentiels" },
    excerpt: { ar: "من brake إلى spark plug — مع جمل جاهزة للزبون.", en: "From brake to spark plug — with ready sentences for customers.", fr: "De brake à spark plug — avec des phrases prêtes." },
    body: [
      { ar: "المفردات الأساسية: engine, brake, tyre, oil, battery, spark plug, gearbox, clutch.", en: "Core words: engine, brake, tyre, oil, battery, spark plug, gearbox, clutch.", fr: "Mots de base : engine, brake, tyre, oil, battery, spark plug, gearbox, clutch." },
      { ar: "جمل للزبون: «The brakes need changing.» «It will be ready tomorrow.»", en: "For customers: “The brakes need changing.” “It will be ready tomorrow.”", fr: "Pour le client : « The brakes need changing. » « It will be ready tomorrow. »" },
      { ar: "افتح مسار الميكانيك في صفحة المهن لتتدرّب على محادثة كاملة مع زبون أجنبي.", en: "Open the auto-repair track on the professions page to practise a full conversation with a foreign customer.", fr: "Ouvrez le parcours mécanique pour vous entraîner." },
    ],
  },
];

// §4.19 — legal pages.
const UPDATED = { ar: "آخر تحديث: ديسمبر ٢٠٢٦", en: "Last updated: December 2026", fr: "Mise à jour : décembre 2026" };

export const refundPolicy: Doc = {
  title: { ar: "سياسة الاسترجاع", en: "Refund Policy", fr: "Politique de remboursement" },
  subtitle: { ar: "متى وكيف تسترجع مبلغ اشتراكك.", en: "When and how you can get your subscription money back.", fr: "Quand et comment être remboursé." },
  updated: UPDATED,
  sections: [
    { title: { ar: "فترة التجربة", en: "Trial period", fr: "Période d'essai" }, body: { ar: "الباقة التجريبية مجانية ولا تتطلب دفعًا، لتجربة المنصة قبل الاشتراك.", en: "The trial plan is free and needs no payment, so you can try the platform before subscribing.", fr: "L'offre d'essai est gratuite et sans paiement." } },
    { title: { ar: "ضمان 7 أيام", en: "7-day guarantee", fr: "Garantie 7 jours" }, body: { ar: "يمكنك طلب استرجاع كامل خلال 7 أيام من أول دفع إذا لم تُتمّ أكثر من 3 دروس.", en: "You may request a full refund within 7 days of your first payment if you have completed no more than 3 lessons.", fr: "Remboursement intégral sous 7 jours si 3 leçons maximum ont été suivies." } },
    { title: { ar: "الاشتراك السنوي", en: "Annual plans", fr: "Abonnements annuels" }, body: { ar: "بعد 7 أيام يُسترجع المبلغ عن الأشهر الكاملة غير المستعملة بعد طرح الخصم السنوي.", en: "After 7 days, unused full months are refunded minus the annual discount.", fr: "Après 7 jours, les mois entiers non utilisés sont remboursés, remise annuelle déduite." } },
    { title: { ar: "القسائم", en: "Vouchers", fr: "Coupons" }, body: { ar: "قسائم التفعيل المفعّلة غير قابلة للاسترجاع، وغير المفعّلة تُسترجع عبر الشريك البائع.", en: "Redeemed activation vouchers are non-refundable; unredeemed ones are refunded through the selling partner.", fr: "Les coupons activés ne sont pas remboursables." } },
    { title: { ar: "كيف تطلب الاسترجاع", en: "How to request", fr: "Comment demander" }, body: { ar: "أرسل طلبًا من صفحة الاتصال باختيار «الاشتراك والدفع». نعالج الطلب خلال 10 أيام عمل.", en: "Send a request from the contact page with the “Billing” topic. We process it within 10 working days.", fr: "Envoyez une demande via le contact (sujet « Facturation ») ; traitement sous 10 jours ouvrés." } },
  ],
};

export const cookiePolicy: Doc = {
  title: { ar: "سياسة ملفات تعريف الارتباط", en: "Cookie Policy", fr: "Politique des cookies" },
  subtitle: { ar: "الملفات التي نستعملها ولماذا، وكيف تتحكّم فيها.", en: "Which cookies we use, why, and how to control them.", fr: "Quels cookies, pourquoi, et comment les gérer." },
  updated: UPDATED,
  sections: [
    { title: { ar: "الملفات الأساسية", en: "Essential cookies", fr: "Cookies essentiels" }, body: { ar: "جلسة الدخول، اللغة، العملة، واختيارك لملفات الارتباط. ضرورية لعمل المنصة ولا يمكن تعطيلها.", en: "Your sign-in session, language, currency and cookie choice. Required for the platform to work and cannot be turned off.", fr: "Session, langue, devise et choix des cookies. Indispensables." } },
    { title: { ar: "ملفات التحليل", en: "Analytics", fr: "Mesure d'audience" }, body: { ar: "إحصاءات مجمّعة لتحسين الدروس. تُفعّل فقط إذا اخترت «قبول الكل».", en: "Aggregated statistics to improve lessons. Enabled only if you choose “Accept all”.", fr: "Statistiques agrégées, activées seulement avec « Tout accepter »." } },
    { title: { ar: "لا إعلانات", en: "No advertising", fr: "Pas de publicité" }, body: { ar: "لا نستعمل ملفات إعلانية ولا نبيع بيانات التصفح.", en: "We use no advertising cookies and do not sell browsing data.", fr: "Aucun cookie publicitaire, aucune revente." } },
    { title: { ar: "تغيير اختيارك", en: "Changing your choice", fr: "Modifier votre choix" }, body: { ar: "احذف ملفات الارتباط من متصفحك وستظهر نافذة الاختيار من جديد.", en: "Clear cookies in your browser and the consent dialog will appear again.", fr: "Effacez les cookies du navigateur pour revoir la fenêtre de choix." } },
  ],
};

export const childrenPolicy: Doc = {
  title: { ar: "حماية بيانات الأطفال", en: "Children's Data Protection", fr: "Protection des données des enfants" },
  subtitle: { ar: "كيف نحمي الأطفال على المنصة.", en: "How we protect children on the platform.", fr: "Comment nous protégeons les enfants." },
  updated: UPDATED,
  sections: [
    { title: { ar: "حسابات يديرها الولي", en: "Parent-managed accounts", fr: "Comptes gérés par le parent" }, body: { ar: "الأطفال دون 13 سنة يُنشأ لهم ملف داخل حساب الولي، دون بريد أو كلمة سر خاصة بهم.", en: "Children under 13 get a profile inside a parent's account, with no email or password of their own.", fr: "Les moins de 13 ans ont un profil dans le compte parent." } },
    { title: { ar: "أقل قدر من البيانات", en: "Minimal data", fr: "Données minimales" }, body: { ar: "الاسم الأول، المرحلة العمرية، والنتائج التعليمية فقط.", en: "First name, age stage and learning results only.", fr: "Prénom, tranche d'âge et résultats uniquement." } },
    { title: { ar: "مساعد ذكي آمن", en: "Safe AI assistant", fr: "Assistant IA sécurisé" }, body: { ar: "يخضع المساعد لضوابط محتوى مناسبة للأطفال، ويمكن للولي تعطيله.", en: "The assistant runs with child-safe content rules and can be disabled by the parent.", fr: "Règles adaptées aux enfants ; désactivable par le parent." } },
    { title: { ar: "وقت الشاشة", en: "Screen time", fr: "Temps d'écran" }, body: { ar: "يحدّد الولي مدة يومية قصوى من لوحة ولي الأمر.", en: "Parents set a daily time limit from the parent dashboard.", fr: "Le parent fixe une limite quotidienne." } },
    { title: { ar: "الحذف", en: "Deletion", fr: "Suppression" }, body: { ar: "يمكن للولي حذف ملف الطفل وكل بياناته في أي وقت.", en: "A parent can delete the child's profile and all its data at any time.", fr: "Le parent peut tout supprimer à tout moment." } },
  ],
};

export const parentalConsent: Doc = {
  title: { ar: "موافقة ولي الأمر", en: "Parental Consent", fr: "Consentement parental" },
  subtitle: { ar: "ما يوافق عليه الولي عند إنشاء ملف لطفله.", en: "What a parent agrees to when creating a child profile.", fr: "Ce que le parent accepte en créant un profil enfant." },
  updated: UPDATED,
  sections: [
    { title: { ar: "الموافقة على البيانات", en: "Data consent", fr: "Consentement aux données" }, body: { ar: "يوافق الولي على تخزين الاسم الأول والمرحلة العمرية والتقدم لتخصيص الدروس.", en: "The parent agrees to storing the first name, age stage and progress to personalise lessons.", fr: "Le parent accepte le stockage du prénom, de l'âge et des progrès." } },
    { title: { ar: "الصوت (اختياري)", en: "Voice (optional)", fr: "Voix (facultatif)" }, body: { ar: "تمارين النطق بالميكروفون تتطلّب موافقة منفصلة، ولا تُحفظ التسجيلات.", en: "Microphone pronunciation practice needs separate consent; recordings are not stored.", fr: "L'oral au micro demande un accord séparé ; rien n'est enregistré." } },
    { title: { ar: "سحب الموافقة", en: "Withdrawing consent", fr: "Retrait du consentement" }, body: { ar: "يمكن سحب أي موافقة من لوحة ولي الأمر، ويتوقف الاستعمال المرتبط بها فورًا.", en: "Any consent can be withdrawn from the parent dashboard; the related use stops immediately.", fr: "Retrait possible à tout moment depuis l'espace parent." } },
  ],
};
