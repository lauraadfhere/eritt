import type { Localized } from "./types";

export type Level = "A1" | "A2" | "B1";
export type LearningMode = "quick" | "regular" | "conversation" | "professional";
export type AgeStage = "child" | "teen" | "adult" | "senior";
export type Goal = "travel" | "work" | "study" | "daily";

export const modes: { slug: LearningMode; name: Localized; body: Localized; minutes: Localized }[] = [
  {
    slug: "quick",
    name: { ar: "الوضع السريع", en: "Quick mode" },
    body: {
      ar: "دروس قصيرة من ٥ إلى ١٠ دقائق، مناسبة لأوقات الانتظار والتنقل.",
      en: "Short 5–10 minute lessons, made for waiting time and commutes.",
    },
    minutes: { ar: "٥–١٠ دقائق يومياً", en: "5–10 minutes a day" },
  },
  {
    slug: "regular",
    name: { ar: "الوضع المنتظم", en: "Regular mode" },
    body: {
      ar: "برنامج متدرج من A1 إلى B1، بخطة أسبوعية ومراجعة دورية.",
      en: "A step-by-step programme from A1 to B1, with a weekly plan and regular review.",
    },
    minutes: { ar: "٢٠ دقيقة، ٤ أيام أسبوعياً", en: "20 minutes, four days a week" },
  },
  {
    slug: "conversation",
    name: { ar: "وضع المحادثة", en: "Conversation mode" },
    body: {
      ar: "تركيز على النطق والتحدث، مع محادثة يومية قصيرة وتصحيح فوري.",
      en: "A focus on pronunciation and speaking, with a short daily conversation and instant correction.",
    },
    minutes: { ar: "١٥ دقيقة محادثة يومياً", en: "15 minutes of conversation a day" },
  },
  {
    slug: "professional",
    name: { ar: "الوضع المهني", en: "Professional mode" },
    body: {
      ar: "لغة مرتبطة بمهنتك: مصطلحات، جمل شائعة، ومحادثة مع زبون أو زميل.",
      en: "Language for your profession: key terms, common sentences and a conversation with a customer or colleague.",
    },
    minutes: { ar: "٢٥ دقيقة، ٣ أيام أسبوعياً", en: "25 minutes, three days a week" },
  },
];

export const ageStages: { slug: AgeStage; name: Localized; body: Localized }[] = [
  {
    slug: "child",
    name: { ar: "طفل (أقل من ١٣ سنة)", en: "Child (under 13)" },
    body: { ar: "صور وألعاب وأغانٍ وجمل بسيطة، بحساب يشرف عليه الولي.", en: "Pictures, games, songs and simple sentences, on a guardian-managed account." },
  },
  {
    slug: "teen",
    name: { ar: "مراهق (١٣–١٧)", en: "Teenager (13–17)" },
    body: { ar: "مواقف من الدراسة والحياة اليومية، مع تحديات تفاعلية.", en: "Study and daily-life situations, with interactive challenges." },
  },
  {
    slug: "adult",
    name: { ar: "بالغ (١٨–٥٩)", en: "Adult (18–59)" },
    body: { ar: "محادثات عملية عن العمل والسفر.", en: "Practical conversations about work and travel." },
  },
  {
    slug: "senior",
    name: { ar: "كبير السن (٦٠+)", en: "Older adult (60+)" },
    body: { ar: "وتيرة هادئة، ونص واضح، وتكرار كافٍ.", en: "A relaxed pace, clear text and plenty of repetition." },
  },
];

export const goals: { slug: Goal; name: Localized }[] = [
  { slug: "travel", name: { ar: "السفر", en: "Travel" } },
  { slug: "work", name: { ar: "العمل", en: "Work" } },
  { slug: "study", name: { ar: "الدراسة", en: "Study" } },
  { slug: "daily", name: { ar: "الحياة اليومية", en: "Daily life" } },
];

export type LessonSummary = {
  slug: string;
  title: Localized;
  minutes: number;
  done: boolean;
};

export const levels: {
  level: Level;
  name: Localized;
  units: { title: Localized; lessons: LessonSummary[] }[];
}[] = [
  {
    level: "A1",
    name: { ar: "البداية", en: "Beginner" },
    units: [
      {
        title: { ar: "الوحدة ١: التعريف بالنفس", en: "Unit 1: Introducing yourself" },
        lessons: [
          { slug: "hello-my-name", title: { ar: "مرحباً، اسمي…", en: "Hello, my name is…" }, minutes: 8, done: true },
          { slug: "where-are-you-from", title: { ar: "من أين أنت؟", en: "Where are you from?" }, minutes: 9, done: true },
          { slug: "numbers-and-prices", title: { ar: "الأرقام والأسعار", en: "Numbers and prices" }, minutes: 7, done: false },
        ],
      },
      {
        title: { ar: "الوحدة ٢: الحياة اليومية", en: "Unit 2: Daily life" },
        lessons: [
          { slug: "my-day", title: { ar: "يومي", en: "My day" }, minutes: 10, done: false },
          { slug: "at-the-market", title: { ar: "في السوق", en: "At the market" }, minutes: 10, done: false },
        ],
      },
    ],
  },
  {
    level: "A2",
    name: { ar: "ما قبل المتوسط", en: "Elementary" },
    units: [
      {
        title: { ar: "الوحدة ٣: السفر والتنقل", en: "Unit 3: Travel and getting around" },
        lessons: [
          { slug: "train-to-oran", title: { ar: "القطار من الجزائر إلى وهران", en: "The train from Algiers to Oran" }, minutes: 12, done: false },
          { slug: "asking-for-directions", title: { ar: "السؤال عن الطريق", en: "Asking for directions" }, minutes: 11, done: false },
        ],
      },
      {
        title: { ar: "الوحدة ٤: العمل", en: "Unit 4: Work" },
        lessons: [
          { slug: "at-work", title: { ar: "في العمل", en: "At work" }, minutes: 12, done: false },
        ],
      },
    ],
  },
  {
    level: "B1",
    name: { ar: "المتوسط", en: "Intermediate" },
    units: [
      {
        title: { ar: "الوحدة ٥: الحديث عن الماضي", en: "Unit 5: Talking about the past" },
        lessons: [
          { slug: "a-visit-to-the-casbah", title: { ar: "زيارة إلى القصبة", en: "A visit to the Casbah" }, minutes: 15, done: false },
        ],
      },
    ],
  },
];

export type Lesson = {
  slug: string;
  level: Level;
  title: Localized;
  objectives: Localized[];
  explanation: { heading: Localized; body: Localized }[];
  phrases: { en: string; note: Localized }[];
  vocabulary: { en: string; ar: string }[];
  practice: { question: Localized; options: string[]; answer: number };
};

export const lessons: Record<string, Lesson> = {
  "hello-my-name": {
    slug: "hello-my-name",
    level: "A1",
    title: { ar: "مرحباً، اسمي…", en: "Hello, my name is…" },
    objectives: [
      { ar: "تُعرّف بنفسك في جملة واحدة.", en: "Introduce yourself in one sentence." },
      { ar: "تسأل شخصاً آخر عن اسمه.", en: "Ask another person their name." },
      { ar: "تستخدم التحية المناسبة في الصباح والمساء.", en: "Use the right greeting in the morning and the evening." },
    ],
    explanation: [
      {
        heading: { ar: "التحية", en: "Greetings" },
        body: {
          ar: "نقول Hello في أي وقت، وGood morning في الصباح، وGood evening بعد الخامسة مساءً.",
          en: "Use Hello at any time, Good morning in the morning, and Good evening after five o'clock.",
        },
      },
      {
        heading: { ar: "التعريف بالنفس", en: "Introducing yourself" },
        body: {
          ar: "التركيب: My name is + الاسم. ويمكن اختصاره إلى I'm + الاسم.",
          en: "The pattern is My name is + name. You can shorten it to I'm + name.",
        },
      },
      {
        heading: { ar: "السؤال عن الاسم", en: "Asking for a name" },
        body: {
          ar: "نسأل: What is your name? والجواب: My name is Yacine.",
          en: "Ask What is your name? and answer My name is Yacine.",
        },
      },
    ],
    phrases: [
      { en: "Hello, my name is Amina.", note: { ar: "تحية وتقديم في جملة واحدة.", en: "A greeting and an introduction in one sentence." } },
      { en: "Nice to meet you.", note: { ar: "تُقال عند لقاء شخص لأول مرة.", en: "Say it when meeting someone for the first time." } },
      { en: "This is my friend Karim.", note: { ar: "لتقديم شخص آخر.", en: "Used to introduce another person." } },
    ],
    vocabulary: [
      { en: "name", ar: "اسم" },
      { en: "friend", ar: "صديق" },
      { en: "morning", ar: "صباح" },
      { en: "welcome", ar: "مرحباً" },
    ],
    practice: { question: { ar: "اختر الجملة الصحيحة للتعريف بنفسك:", en: "Choose the correct sentence to introduce yourself:" }, options: ["My name is Sami.", "My name Sami.", "I name Sami."], answer: 0 },
  },
  "at-the-market": {
    slug: "at-the-market",
    level: "A1",
    title: { ar: "في السوق", en: "At the market" },
    objectives: [
      { ar: "تسأل عن السعر والكمية.", en: "Ask about a price and a quantity." },
      { ar: "تستخدم الأرقام في المحادثة.", en: "Use numbers in conversation." },
      { ar: "تشكر البائع وتودّعه.", en: "Thank the seller and say goodbye." },
    ],
    explanation: [
      {
        heading: { ar: "السؤال عن السعر", en: "Asking the price" },
        body: {
          ar: "نسأل: How much is it? أو How much are these? للجمع.",
          en: "Ask How much is it? or How much are these? for plural.",
        },
      },
      {
        heading: { ar: "الكمية", en: "Quantity" },
        body: {
          ar: "نقول: I would like two kilos of tomatoes, please.",
          en: "Say: I would like two kilos of tomatoes, please.",
        },
      },
    ],
    phrases: [
      { en: "How much is a kilo of dates?", note: { ar: "سؤال عن سعر الكيلو.", en: "Asking the price of a kilo." } },
      { en: "I would like half a kilo, please.", note: { ar: "طلب كمية محددة بأدب.", en: "Politely asking for a specific amount." } },
      { en: "That is all, thank you.", note: { ar: "إنهاء الطلب.", en: "Ending the order." } },
    ],
    vocabulary: [
      { en: "kilo", ar: "كيلوغرام" },
      { en: "cheap", ar: "رخيص" },
      { en: "expensive", ar: "غالٍ" },
      { en: "please", ar: "من فضلك" },
    ],
    practice: { question: { ar: "كيف تسأل عن سعر شيء؟", en: "How do you ask for the price of something?" }, options: ["How much is it?", "How many is it?", "What much is it?"], answer: 0 },
  },
  "a-visit-to-the-casbah": {
    slug: "a-visit-to-the-casbah",
    level: "B1",
    title: { ar: "زيارة إلى القصبة", en: "A visit to the Casbah" },
    objectives: [
      { ar: "تصف مكاناً زرته في الماضي.", en: "Describe a place you visited in the past." },
      { ar: "تستخدم الماضي البسيط.", en: "Use the simple past." },
      { ar: "تعطي رأياً عن تجربة.", en: "Give an opinion about an experience." },
    ],
    explanation: [
      {
        heading: { ar: "الماضي البسيط", en: "The simple past" },
        body: {
          ar: "نضيف -ed للأفعال المنتظمة: visit → visited. والأفعال الشاذة تُحفظ: go → went.",
          en: "Add -ed to regular verbs: visit → visited. Irregular verbs are learned: go → went.",
        },
      },
      {
        heading: { ar: "وصف المكان", en: "Describing the place" },
        body: {
          ar: "نستخدم: narrow streets, old houses, a wonderful view of the sea.",
          en: "Use: narrow streets, old houses, a wonderful view of the sea.",
        },
      },
    ],
    phrases: [
      { en: "We are visiting the Casbah of Algiers.", note: { ar: "الجملة من أمثلة المنصة.", en: "The platform's own example sentence." } },
      { en: "Last year I went to the Casbah with my family.", note: { ar: "مثال بالماضي البسيط.", en: "An example in the simple past." } },
      { en: "The view from the top was amazing.", note: { ar: "رأي عن التجربة.", en: "An opinion about the experience." } },
    ],
    vocabulary: [
      { en: "narrow", ar: "ضيّق" },
      { en: "view", ar: "منظر" },
      { en: "ancient", ar: "قديم" },
      { en: "heritage", ar: "تراث" },
    ],
    practice: { question: { ar: "اختر صيغة الماضي الصحيحة:", en: "Choose the correct past form:" }, options: ["We visited the Casbah.", "We visit the Casbah.", "We visiting the Casbah."], answer: 0 },
  },
};

export const placement = {
  title: { ar: "اختبار تحديد المستوى", en: "Placement test" },
  subtitle: {
    ar: "ستة أسئلة قصيرة تساعدنا على اقتراح نقطة البداية المناسبة. لا توجد درجة رسوب، والنتيجة قابلة للتعديل في أي وقت.",
    en: "Six short questions help us suggest the right starting point. There is no pass or fail, and the result can be changed at any time.",
  },
  questions: [
    { prompt: { ar: "… Hello! My name ___ Amina.", en: "Hello! My name ___ Amina." }, options: ["am", "is", "are"], answer: 1 },
    { prompt: { ar: "اختر التحية المناسبة في الصباح:", en: "Choose the right morning greeting:" }, options: ["Good night", "Good morning", "Good evening"], answer: 1 },
    { prompt: { ar: "___ you like couscous?", en: "___ you like couscous?" }, options: ["Do", "Does", "Is"], answer: 0 },
    { prompt: { ar: "I ___ to Oran last week.", en: "I ___ to Oran last week." }, options: ["go", "went", "going"], answer: 1 },
    { prompt: { ar: "She ___ English every evening.", en: "She ___ English every evening." }, options: ["study", "studies", "studying"], answer: 1 },
    { prompt: { ar: "We ___ visiting the Casbah tomorrow.", en: "We ___ visiting the Casbah tomorrow." }, options: ["are", "was", "did"], answer: 0 },
  ],
  levels: {
    A1: { ar: "A1 — البداية", en: "A1 — Beginner" },
    A2: { ar: "A2 — ما قبل المتوسط", en: "A2 — Elementary" },
    B1: { ar: "B1 — المتوسط", en: "B1 — Intermediate" },
  } as Record<Level, Localized>,
  resultTitle: { ar: "نتيجتك المقترحة", en: "Your suggested result" },
  recommended: { ar: "المسار المقترح", en: "Recommended path" },
};

export const trackDetails: Record<
  string,
  {
    slug: string;
    name: Localized;
    roles: Localized;
    terms: { en: string; ar: string }[];
    sentences: string[];
    dialogue: { speaker: Localized; line: string }[];
  }
> = {
  shopkeeper: {
    slug: "shopkeeper",
    name: { ar: "بائع في محل", en: "Shopkeeper" },
    roles: { ar: "للبيع بالتجزئة والأسواق", en: "For retail and markets" },
    terms: [
      { en: "price", ar: "السعر" },
      { en: "size", ar: "المقاس" },
      { en: "change", ar: "الباقي" },
      { en: "receipt", ar: "الوصل" },
      { en: "discount", ar: "التخفيض" },
    ],
    sentences: ["How many pieces do you need?", "It costs five hundred dinars.", "Do you need a bag?", "Here is your change."],
    dialogue: [
      { speaker: { ar: "زبون", en: "Customer" }, line: "How much is this shirt?" },
      { speaker: { ar: "البائع", en: "Shopkeeper" }, line: "It costs two thousand dinars." },
      { speaker: { ar: "زبون", en: "Customer" }, line: "Do you have a larger size?" },
      { speaker: { ar: "البائع", en: "Shopkeeper" }, line: "Yes, here you are. How many pieces do you need?" },
    ],
  },
  "taxi-driver": {
    slug: "taxi-driver",
    name: { ar: "سائق تاكسي", en: "Taxi driver" },
    roles: { ar: "للنقل والتنقل اليومي", en: "For transport and daily journeys" },
    terms: [
      { en: "fare", ar: "أجرة الرحلة" },
      { en: "destination", ar: "الوجهة" },
      { en: "traffic", ar: "حركة المرور" },
      { en: "stop", ar: "التوقف" },
      { en: "meter", ar: "العداد" },
    ],
    sentences: ["Where would you like to go?", "It takes about twenty minutes.", "We are almost there.", "Here is your stop."],
    dialogue: [
      { speaker: { ar: "الراكب", en: "Passenger" }, line: "Can you take me to Bab Ezzouar?" },
      { speaker: { ar: "السائق", en: "Driver" }, line: "Yes, where would you like to go exactly?" },
      { speaker: { ar: "الراكب", en: "Passenger" }, line: "Near the shopping centre, please." },
      { speaker: { ar: "السائق", en: "Driver" }, line: "There is a lot of traffic, so it takes thirty minutes." },
    ],
  },
  carpenter: {
    slug: "carpenter",
    name: { ar: "نجار", en: "Carpenter" },
    roles: { ar: "للورش والأثاث", en: "For workshops and furniture" },
    terms: [
      { en: "wood", ar: "خشب" },
      { en: "measure", ar: "قياس" },
      { en: "screw", ar: "برغي" },
      { en: "shelf", ar: "رف" },
      { en: "finish", ar: "لمسة نهائية" },
    ],
    sentences: ["What size do you want the table?", "I need two metres of wood.", "This shelf is too long.", "It will be ready on Thursday."],
    dialogue: [
      { speaker: { ar: "زبون", en: "Customer" }, line: "I need a table for the kitchen." },
      { speaker: { ar: "النجار", en: "Carpenter" }, line: "What size do you want the table?" },
      { speaker: { ar: "زبون", en: "Customer" }, line: "One metre by sixty centimetres." },
      { speaker: { ar: "النجار", en: "Carpenter" }, line: "I will finish it next Thursday." },
    ],
  },
  cook: {
    slug: "cook",
    name: { ar: "طباخ", en: "Cook" },
    roles: { ar: "للمطابخ والمطاعم", en: "For kitchens and restaurants" },
    terms: [
      { en: "ingredients", ar: "المكوّنات" },
      { en: "boil", ar: "يغلي" },
      { en: "grill", ar: "يشوي" },
      { en: "portion", ar: "حصة" },
      { en: "order", ar: "طلب" },
    ],
    sentences: ["This dish is ready to serve.", "We are out of tomatoes.", "Two portions of couscous, please.", "The order is on its way."],
    dialogue: [
      { speaker: { ar: "نادل", en: "Waiter" }, line: "The customer wants a vegetarian dish." },
      { speaker: { ar: "الطباخ", en: "Cook" }, line: "We have grilled vegetables." },
      { speaker: { ar: "نادل", en: "Waiter" }, line: "How long does it take?" },
      { speaker: { ar: "الطباخ", en: "Cook" }, line: "Ten minutes. This dish is ready to serve." },
    ],
  },
  nurse: {
    slug: "nurse",
    name: { ar: "ممرض", en: "Nurse" },
    roles: { ar: "للعيادات واستقبال المرضى", en: "For clinics and patient care" },
    terms: [
      { en: "symptom", ar: "عَرَض" },
      { en: "dose", ar: "جرعة" },
      { en: "blood pressure", ar: "ضغط الدم" },
      { en: "appointment", ar: "موعد" },
      { en: "recovery", ar: "تعافٍ" },
    ],
    sentences: ["Where do you feel pain?", "Do you have any allergies?", "Take one dose after dinner.", "Your appointment is at nine."],
    dialogue: [
      { speaker: { ar: "الممرض", en: "Nurse" }, line: "Good morning. Where do you feel pain?" },
      { speaker: { ar: "مريض", en: "Patient" }, line: "I have a headache and a sore throat." },
      { speaker: { ar: "الممرض", en: "Nurse" }, line: "Do you have any allergies?" },
      { speaker: { ar: "مريض", en: "Patient" }, line: "No, I do not." },
    ],
  },
};

export const trackStructure = [
  { ar: "المصطلحات الأساسية في المهنة.", en: "The key terms of the profession." },
  { ar: "الجمل الشائعة في المواقف اليومية.", en: "Common sentences for everyday situations." },
  { ar: "محادثة محاكاة مع زبون أو زميل.", en: "A simulated conversation with a customer or colleague." },
] satisfies Localized[];

export const vocabulary = [
  { en: "receipt", ar: "وصل", example: "Keep your receipt, please.", due: { ar: "اليوم", en: "Today" }, strength: 2 },
  { en: "symptom", ar: "عَرَض", example: "Fever is a common symptom.", due: { ar: "اليوم", en: "Today" }, strength: 1 },
  { en: "destination", ar: "وجهة", example: "What is your destination?", due: { ar: "غداً", en: "Tomorrow" }, strength: 3 },
  { en: "narrow", ar: "ضيّق", example: "The streets are narrow.", due: { ar: "بعد يومين", en: "In two days" }, strength: 3 },
];

export const pastMistakes = [
  { wrong: "My name Sami.", right: "My name is Sami.", lesson: { ar: "مرحباً، اسمي…", en: "Hello, my name is…" } },
  { wrong: "I go to Oran last week.", right: "I went to Oran last week.", lesson: { ar: "القطار من الجزائر إلى وهران", en: "The train from Algiers to Oran" } },
  { wrong: "She study English every evening.", right: "She studies English every evening.", lesson: { ar: "في العمل", en: "At work" } },
];

export const references = [
  { name: "Cambridge Dictionary", kind: { ar: "قاموس", en: "Dictionary" }, note: { ar: "معنى الكلمة بأمثلة ونطق.", en: "Meaning with examples and pronunciation." }, href: "https://dictionary.cambridge.org" },
  { name: "Oxford Learner's Dictionaries", kind: { ar: "قاموس", en: "Dictionary" }, note: { ar: "تعريفات مبسطة للمتعلمين.", en: "Simplified definitions for learners." }, href: "https://www.oxfordlearnersdictionaries.com" },
  { name: "CEFR", kind: { ar: "إطار مرجعي", en: "Reference framework" }, note: { ar: "مستويات A1 إلى C2 المعتمدة أوروبياً.", en: "The A1 to C2 levels used across Europe." }, href: "https://www.coe.int/en/web/common-european-framework-reference-languages" },
  { name: "British Council LearnEnglish", kind: { ar: "مصدر تعليمي", en: "Learning resource" }, note: { ar: "دروس وتمارين مجانية.", en: "Free lessons and exercises." }, href: "https://learnenglish.britishcouncil.org" },
];

export const certificates = [
  {
    code: "ILE-A1-2026-0184",
    title: { ar: "إتمام مستوى A1", en: "Completed level A1" },
    learner: { ar: "أمينة ب.", en: "Amina B." },
    date: "2026-09-14",
    level: "A1" as Level,
    status: "valid" as const,
  },
  {
    code: "ILE-A2-2026-0207",
    title: { ar: "إتمام مستوى A2", en: "Completed level A2" },
    learner: { ar: "أمينة ب.", en: "Amina B." },
    date: "2026-11-02",
    level: "A2" as Level,
    status: "valid" as const,
  },
];

export const subscription = {
  plan: { ar: "الاشتراك الأساسي", en: "Basic subscription" },
  status: { ar: "نشط", en: "Active" },
  renews: { ar: "١ ديسمبر ٢٠٢٦", en: "1 December 2026" },
  price: { ar: "يُحدد لاحقاً", en: "To be set" },
  usage: { ar: "١٢ من ٢٠ محادثة هذا الشهر", en: "12 of 20 conversations this month" },
  payments: [
    { date: "2026-11-01", item: { ar: "الاشتراك الأساسي — نوفمبر", en: "Basic subscription — November" }, amount: "—", status: { ar: "مدفوع", en: "Paid" } },
    { date: "2026-10-01", item: { ar: "الاشتراك الأساسي — أكتوبر", en: "Basic subscription — October" }, amount: "—", status: { ar: "مدفوع", en: "Paid" } },
    { date: "2026-09-14", item: { ar: "التجربة المجانية", en: "Free trial" }, amount: "0 DZD", status: { ar: "منتهية", en: "Ended" } },
  ],
};

export const progress = {
  stats: [
    { label: { ar: "دروس مكتملة", en: "Lessons completed" }, value: "18", note: { ar: "من ٣٢ درساً", en: "of 32 lessons" } },
    { label: { ar: "متوسط الدرجات", en: "Average score" }, value: "82%", note: { ar: "آخر ١٠ تمارين", en: "Last 10 exercises" } },
    { label: { ar: "أيام متتالية", en: "Day streak" }, value: "6", note: { ar: "أفضل سلسلة: ١٤", en: "Best streak: 14" } },
    { label: { ar: "المستوى الحالي", en: "Current level" }, value: "A2", note: { ar: "٦٤٪ نحو B1", en: "64% towards B1" } },
  ],
  weeks: [
    { week: { ar: "الأسبوع ١", en: "Week 1" }, lessons: 4, score: 70 },
    { week: { ar: "الأسبوع ٢", en: "Week 2" }, lessons: 5, score: 76 },
    { week: { ar: "الأسبوع ٣", en: "Week 3" }, lessons: 3, score: 79 },
    { week: { ar: "الأسبوع ٤", en: "Week 4" }, lessons: 6, score: 82 },
  ],
  scores: [
    { lesson: { ar: "في السوق", en: "At the market" }, score: 90 },
    { lesson: { ar: "السؤال عن الطريق", en: "Asking for directions" }, score: 75 },
    { lesson: { ar: "القطار من الجزائر إلى وهران", en: "The train from Algiers to Oran" }, score: 85 },
    { lesson: { ar: "في العمل", en: "At work" }, score: 78 },
  ],
};

export const aiConversation = {
  title: { ar: "تدريب المحادثة بالذكاء الاصطناعي", en: "AI conversation practice" },
  scenario: { ar: "في السوق: تشتري خضراً وتفاوض على السعر.", en: "At the market: you are buying vegetables and negotiating the price." },
  opening: "Good morning! What would you like to buy today?",
  demo: [
    {
      match: ["tomato", "tomatoes", "طماطم"],
      reply: "Two kilos of tomatoes? They are 120 dinars a kilo.",
      correction: "Say “two kilos of tomatoes” instead of “two kilo tomato”.",
    },
    {
      match: ["how much", "price", "كم", "سعر"],
      reply: "It is 120 dinars a kilo. How many kilos would you like?",
    },
    {
      match: ["expensive", "discount", "غالي", "تخفيض"],
      reply: "I can make it 110 dinars if you take two kilos.",
      correction: "“That is too expensive” sounds firmer than “It is expensive”.",
    },
  ],
  fallback: "Good try! Can you say that again with “I would like…”?",
  report: { ar: "الإبلاغ عن خطأ في الرد", en: "Report a mistake in this reply" },
  reported: { ar: "شكراً، سيراجع المختصون هذا الرد.", en: "Thanks — a specialist will review this reply." },
  disclaimer: {
    ar: "نسخة تجريبية: الردود أمثلة ثابتة إلى حين ربط خدمة الذكاء الاصطناعي. الذكاء الاصطناعي قد يخطئ، لذلك يمكنك الإبلاغ عن أي رد.",
    en: "Demo: replies are fixed examples until the AI service is connected. AI can be wrong, so you can report any reply.",
  },
};

export const dashboard = {
  greeting: { ar: "مرحباً بعودتك، أمينة", en: "Welcome back, Amina" },
  currentLesson: {
    title: { ar: "القطار من الجزائر إلى وهران", en: "The train from Algiers to Oran" },
    level: "A2",
    unit: { ar: "الوحدة ٣: السفر والتنقل", en: "Unit 3: Travel and getting around" },
    progress: 45,
  },
  recommendations: [
    { title: { ar: "راجع مفردات السوق", en: "Review market vocabulary" }, body: { ar: "٤ كلمات مستحقة للمراجعة اليوم.", en: "Four words are due for review today." }, href: "/vocabulary" },
    { title: { ar: "محادثة قصيرة عن السفر", en: "A short travel conversation" }, body: { ar: "١٠ دقائق مع تصحيح فوري.", en: "Ten minutes with instant correction." }, href: "/ai-practice" },
    { title: { ar: "تمرين على الماضي البسيط", en: "Simple past exercise" }, body: { ar: "ثلاثة أخطاء سابقة في هذا الدرس.", en: "Three past mistakes in this lesson." }, href: "/practice" },
  ],
  week: { ar: "٤ دروس هذا الأسبوع", en: "Four lessons this week" },
};

export const help = {
  topics: [
    { title: { ar: "ابدأ من هنا", en: "Start here" }, body: { ar: "إنشاء الحساب، تحديد المستوى، واختيار طريقة التعلم.", en: "Creating an account, placement and choosing a learning mode." } },
    { title: { ar: "المشاكل التقنية", en: "Technical problems" }, body: { ar: "الصفحة لا تفتح، أو الصوت لا يعمل، أو التقدم لم يُحفظ.", en: "A page will not open, sound does not work, or progress was not saved." } },
    { title: { ar: "الاشتراك والدفع", en: "Subscription and payment" }, body: { ar: "ترقية الخطة، إلغاء التجديد، أو مراجعة سجل الدفع.", en: "Upgrading, cancelling a renewal or reviewing payment history." } },
    { title: { ar: "حساب الطفل", en: "A child's account" }, body: { ar: "الموافقة الأبوية، ضوابط الحساب، وحذف البيانات.", en: "Parental consent, account controls and deleting data." } },
  ],
};

export const parent = {
  child: { ar: "يوسف ب.", en: "Youssef B." },
  age: { ar: "١١ سنة · المرحلة: الأطفال", en: "Age 11 · Stage: Children" },
  stats: [
    { label: { ar: "دروس هذا الأسبوع", en: "Lessons this week" }, value: "3" },
    { label: { ar: "الوقت التعليمي", en: "Learning time" }, value: "42 min" },
    { label: { ar: "متوسط الدرجات", en: "Average score" }, value: "88%" } ,
    { label: { ar: "أيام النشاط", en: "Active days" }, value: "5" },
  ],
  controls: [
    { title: { ar: "الموافقة الأبوية", en: "Parental consent" }, body: { ar: "ممنوحة في ٢ سبتمبر ٢٠٢٦.", en: "Granted on 2 September 2026." }, action: { ar: "مراجعة الموافقة", en: "Review consent" }, href: "/parental-consent" },
    { title: { ar: "وقت الشاشة", en: "Screen time" }, body: { ar: "٢٠ دقيقة يومياً، من ١٦:٠٠ إلى ١٩:٠٠.", en: "20 minutes a day, between 16:00 and 19:00." }, action: { ar: "تعديل", en: "Change" }, href: "/dashboard" },
    { title: { ar: "كلمة مرور الطفل", en: "Child's password" }, body: { ar: "يمكنك إعادة تعيينها من بريدك.", en: "You can reset it from your email." }, action: { ar: "إعادة تعيين", en: "Reset" }, href: "/forgot-password" },
    { title: { ar: "بيانات الحساب", en: "Account data" }, body: { ar: "تنزيل نسخة أو حذف الحساب نهائياً.", en: "Download a copy or delete the account." }, action: { ar: "إدارة البيانات", en: "Manage data" }, href: "/privacy" },
  ],
};

export const profileSettings = {
  languages: [
    { slug: "ar", name: "العربية" },
    { slug: "en", name: "English" },
  ],
};
