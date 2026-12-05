import type { Localized } from "./types";

export const howItWorks = {
  title: {
    ar: "كيف تعمل المنصة",
    en: "How It Works",
  },
  subtitle: {
    ar: "رحلة واضحة من إنشاء الحساب إلى المحادثة الواثقة: تحديد المستوى، اختيار طريقة التعلم، ودروس متدرجة بأمثلة من الحياة الجزائرية.",
    en: "A clear path from signing up to confident conversation: placement, your preferred learning mode, and steady lessons built on examples from Algerian life.",
  },
  journeyTitle: { ar: "رحلة المتعلم", en: "The learner journey" },
  journey: [
    { ar: "أنشئ حسابك بالبريد الإلكتروني.", en: "Create your account with your email." },
    { ar: "أدخل عمرك وهدفك ومهنتك إن وُجدت.", en: "Enter your age, goal and profession, if any." },
    { ar: "أجرِ اختبار تحديد المستوى القصير.", en: "Take the short placement test." },
    { ar: "اختر طريقة التعلم التي تناسب وقتك.", en: "Choose the learning mode that fits your time." },
    { ar: "تابع دروساً متدرجة بأمثلة جزائرية.", en: "Follow step-by-step lessons with Algerian examples." },
    { ar: "تدرّب على المحادثة بمساعدة الذكاء الاصطناعي.", en: "Practise conversation with AI assistance." },
    { ar: "تابع تقدمك وانتقل إلى المستوى التالي.", en: "Track your progress and move to the next level." },
  ] satisfies Localized[],
  modesTitle: { ar: "طرق التعلم", en: "Learning modes" },
  modesIntro: {
    ar: "لا يتعلم الناس بالطريقة نفسها، لذلك لكل هدف ووقت طريقته.",
    en: "People do not learn the same way, so each goal and schedule has its own route.",
  },
  modes: [
    {
      slug: "quick",
      name: { ar: "الوضع السريع", en: "Quick mode" },
      body: {
        ar: "دروس قصيرة من ٥ إلى ١٠ دقائق لمن لديهم وقت محدود.",
        en: "Short 5–10 minute lessons for people with limited time.",
      },
    },
    {
      slug: "regular",
      name: { ar: "الوضع المنتظم", en: "Regular mode" },
      body: {
        ar: "برنامج متدرج من مستوى إلى المستوى الذي يليه، بخطة أسبوعية.",
        en: "A step-by-step programme from one level to the next, with a weekly plan.",
      },
    },
    {
      slug: "conversation",
      name: { ar: "وضع المحادثة", en: "Conversation mode" },
      body: {
        ar: "تركيز على النطق والتحدث، مع تدريب يومي قصير.",
        en: "A focus on pronunciation and speaking, with short daily practice.",
      },
    },
    {
      slug: "professional",
      name: { ar: "الوضع المهني", en: "Professional mode" },
      body: {
        ar: "لغة مرتبطة بمجال عملك: مصطلحات، جمل شائعة، ومحادثات عمل.",
        en: "Language for your field: key terms, common sentences and work conversations.",
      },
    },
  ],
  agesTitle: { ar: "مراحل العمر", en: "Age stages" },
  agesIntro: {
    ar: "ما يناسب الطفل لا يناسب الطالب أو البالغ، لذلك تُصمم الدروس لكل مرحلة.",
    en: "What suits a child does not suit a student or an adult, so lessons are planned for each stage.",
  },
  ages: [
    {
      name: { ar: "الأطفال", en: "Children" },
      body: { ar: "صور وألعاب وأغاني تعليمية وجمل بسيطة.", en: "Pictures, games, educational songs and simple sentences." },
      consent: true,
    },
    {
      name: { ar: "المراهقون", en: "Teenagers" },
      body: { ar: "مواقف من الدراسة والحياة اليومية، مع تحديات تفاعلية.", en: "Study and daily-life situations, with interactive challenges." },
      consent: false,
    },
    {
      name: { ar: "البالغون", en: "Adults" },
      body: { ar: "محادثات عملية عن العمل والسفر.", en: "Practical conversations about work and travel." },
      consent: false,
    },
    {
      name: { ar: "كبار السن", en: "Older adults" },
      body: { ar: "وتيرة هادئة، ونص واضح، وتكرار كافٍ.", en: "A relaxed pace, clear text and plenty of repetition." },
      consent: false,
    },
  ],
  note: {
    ar: "العمر وحده لا يكفي، فقد يكون البالغ مبتدئاً تماماً. لذلك يبدأ الجميع باختبار تحديد المستوى.",
    en: "Age alone is not enough, since an adult may be a complete beginner. Everyone starts with a placement test.",
  },
};

export const professions = {
  title: { ar: "المهن والحرف", en: "Professions and Crafts" },
  subtitle: {
    ar: "يتعلم المتعلم أولاً الإنجليزية التي يحتاجها في عمله: المصطلحات الأساسية، ثم الجمل الشائعة، ثم محادثة محاكاة مع زبون أو زميل.",
    en: "Learners first study the English their work needs: key terms, then common sentences, then a simulated conversation with a customer or colleague.",
  },
  tracks: [
    {
      slug: "souk-retail",
      name: { ar: "بائع في السوق", en: "Selling at the souk" },
      sentence: "How many pieces do you need?",
      terms: ["price", "size", "change", "receipt", "discount"],
      lessonIds: ["L09", "L02"],
    },
    {
      slug: "taxi-transport",
      name: { ar: "سائق تاكسي", en: "Taxi and transport" },
      sentence: "Where would you like to go?",
      terms: ["fare", "destination", "traffic", "stop", "meter"],
      lessonIds: ["L06"],
    },
    {
      slug: "auto-repair",
      name: { ar: "ميكانيكي وحرفي", en: "Mechanic and trades" },
      sentence: "The engine makes a strange noise.",
      terms: ["engine", "brake", "oil", "spare part", "wrench"],
      lessonIds: ["L16"],
    },
    {
      slug: "tourism-guide",
      name: { ar: "مرشد سياحي", en: "Tour guide" },
      sentence: "Welcome to Timgad.",
      terms: ["ruins", "ticket", "guide", "century", "souvenir"],
      lessonIds: ["L17"],
    },
    {
      slug: "healthcare",
      name: { ar: "ممرض والصحة", en: "Healthcare" },
      sentence: "Where do you feel pain?",
      terms: ["symptom", "dose", "blood pressure", "appointment", "recovery"],
      lessonIds: ["L18"],
    },
    {
      slug: "call-center",
      name: { ar: "خدمة الزبائن", en: "Call center" },
      sentence: "Thank you for calling, how can I help?",
      terms: ["hold", "line", "account", "request", "refund"],
      lessonIds: ["L19"],
    },
    {
      slug: "export-artisan",
      name: { ar: "التصدير والحرف", en: "Export and crafts" },
      sentence: "I can offer a better price for a large order.",
      terms: ["quote", "order", "shipping", "sample", "invoice"],
      lessonIds: ["L20"],
    },
    {
      slug: "job-interview",
      name: { ar: "مقابلة عمل", en: "Job interview" },
      sentence: "Tell me about yourself.",
      terms: ["CV", "experience", "salary", "skill", "interview"],
      lessonIds: ["L21"],
    },
    {
      slug: "freelance",
      name: { ar: "العمل الحر", en: "Freelance" },
      sentence: "I can deliver the project by Friday.",
      terms: ["proposal", "deadline", "client", "invoice", "portfolio"],
      lessonIds: ["L22"],
    },
  ],
  structureTitle: { ar: "بنية كل مسار", en: "How each track is built" },
  structure: [
    { ar: "المصطلحات الأساسية في المهنة.", en: "The key terms of the profession." },
    { ar: "الجمل الشائعة في المواقف اليومية.", en: "Common sentences for everyday situations." },
    { ar: "محادثة محاكاة مع زبون أو زميل.", en: "A simulated conversation with a customer or colleague." },
  ] satisfies Localized[],
};

export const pricing = {
  title: { ar: "الأسعار والخطط", en: "Pricing and Plans" },
  subtitle: {
    ar: "ابدأ بتجربة مجانية، ثم اختر الخطة التي تناسب وقتك وهدفك. الأسعار النهائية تُحدد بعد دراسة ما تستطيع الفئات المستهدفة دفعه.",
    en: "Start with a free trial, then choose the plan that fits your time and goal. Final prices will be set after studying what our target groups can afford.",
  },
  plans: [
    {
      slug: "trial",
      name: { ar: "التجربة المجانية", en: "Free trial" },
      priceDzd: 0,
      period: { ar: "بدون التزام", en: "No commitment" },
      features: [
        { ar: "اختبار تحديد المستوى.", en: "The placement test." },
        { ar: "بعض الدروس الأولى.", en: "A few opening lessons." },
        { ar: "جولة في المنصة.", en: "A tour of the platform." },
      ],
      cta: { ar: "ابدأ مجاناً", en: "Start free" },
      href: "/register",
    },
    {
      slug: "basic",
      name: { ar: "الاشتراك الأساسي", en: "Basic subscription" },
      priceDzd: 1500,
      period: { ar: "شهرياً", en: "per month" },
      features: [
        { ar: "كل الدروس والتمارين.", en: "All lessons and exercises." },
        { ar: "مفردات ومراجعة.", en: "Vocabulary and review." },
        { ar: "متابعة التقدم.", en: "Progress tracking." },
      ],
      cta: { ar: "اختر الأساسي", en: "Choose Basic" },
      href: "/subscription",
    },
    {
      slug: "advanced",
      name: { ar: "الاشتراك المتقدم", en: "Advanced subscription" },
      priceDzd: 3000,
      period: { ar: "شهرياً", en: "per month" },
      features: [
        { ar: "كل ميزات الأساسي.", en: "Everything in Basic." },
        { ar: "مزيد من تدريب المحادثة.", en: "More conversation practice." },
        { ar: "مسارات مهنية إضافية.", en: "Extra professional tracks." },
        { ar: "شهادة عند إتمام المستوى.", en: "A certificate on completing a level." },
      ],
      cta: { ar: "اختر المتقدم", en: "Choose Advanced" },
      href: "/subscription",
      featured: true,
    },
  ],
  note: {
    ar: "تُحدد الأسعار بعد حساب التكاليف، خاصة تكلفة استخدام الذكاء الاصطناعي، وبعد دراسة قدرة الفئات المستهدفة على الدفع.",
    en: "Prices will be set after calculating costs, especially the cost of using AI, and after studying what target groups can afford.",
  },
};

export const partnerships = {
  title: { ar: "الشراكات", en: "Partnerships" },
  subtitle: {
    ar: "نتعاون مع المدارس والجامعات والشركات والمنظمات المحلية والأجنبية لتعليم الإنجليزية حيث يحتاجها الناس فعلاً.",
    en: "We work with schools, universities, companies and organisations in Algeria and abroad to teach English where people actually need it.",
  },
  kinds: [
    {
      name: { ar: "المدارس والجامعات", en: "Schools and universities" },
      body: {
        ar: "صفوف مساندة، اختبارات تحديد مستوى، ومتابعة تقدم التلاميذ.",
        en: "Support classes, placement tests and progress tracking for pupils.",
      },
    },
    {
      name: { ar: "الشركات والمؤسسات", en: "Companies and institutions" },
      body: {
        ar: "إنجليزية مهنية للفرق، مع مسارات مرتبطة بالتخصص.",
        en: "Professional English for teams, with tracks tied to their field.",
      },
    },
    {
      name: { ar: "الجمعيات والمنظمات", en: "Associations and NGOs" },
      body: {
        ar: "برامج مجانية أو مدعومة للشباب والباحثين عن عمل.",
        en: "Free or sponsored programmes for young people and job seekers.",
      },
    },
    {
      name: { ar: "شركاء أجانب", en: "International partners" },
      body: {
        ar: "تبادل محتوى ومراجعة من مختصين، واحترام حقوق استخدام المناهج.",
        en: "Content exchange and specialist review, respecting curriculum usage rights.",
      },
    },
  ] satisfies { name: Localized; body: Localized }[],
  offersTitle: { ar: "ما نقدمه للشريك", en: "What we offer a partner" },
  offers: [
    { ar: "تقرير تقدم دوري ومؤشرات واضحة.", en: "Regular progress reports and clear indicators." },
    { ar: "محتوى قابل للتخصيص حسب القطاع.", en: "Content that can be adapted to the sector." },
    { ar: "أسعار خاصة للمجموعات.", en: "Group pricing." },
    { ar: "مرافقة تقنية عند التسجيل.", en: "Technical support during onboarding." },
  ] satisfies Localized[],
  note: {
    ar: "لا تُنشر أي شراكة قبل توقيع اتفاق واضح يحدد المحتوى والبيانات والالتزامات.",
    en: "No partnership is announced before a clear agreement sets out content, data and obligations.",
  },
};

export const contact = {
  title: { ar: "اتصل بنا والأسئلة الشائعة", en: "Contact and FAQ" },
  subtitle: {
    ar: "سؤال عن حسابك أو درس أو شراكة؟ اكتب إلينا، أو ابدأ بأكثر الأسئلة تكراراً.",
    en: "A question about your account, a lesson or a partnership? Write to us, or start with the questions people ask most.",
  },
  email: "hello@iloveenglish.dz",
  hours: { ar: "الأحد إلى الخميس، ٩:٠٠ – ١٧:٠٠ (GMT+1)", en: "Sunday to Thursday, 09:00–17:00 (GMT+1)" },
  faq: [
    {
      q: { ar: "هل أحتاج إلى بطاقة بنكية للتجربة المجانية؟", en: "Do I need a bank card for the free trial?" },
      a: {
        ar: "لا. التجربة تشمل اختبار تحديد المستوى وبعض الدروس، بدون أي دفع.",
        en: "No. The trial includes the placement test and a few lessons, with no payment.",
      },
    },
    {
      q: { ar: "هل الدروس بالعربية أم بالإنجليزية؟", en: "Are lessons in Arabic or English?" },
      a: {
        ar: "الشرح بالعربية عند الحاجة، والتدريب بالإنجليزية. يمكنك تغيير لغة الواجهة في أي وقت.",
        en: "Explanations are in Arabic when needed and practice is in English. You can change the interface language at any time.",
      },
    },
    {
      q: { ar: "أنا مبتدئ تماماً، هل أبدأ من الصفر؟", en: "I am a complete beginner. Do I start from zero?" },
      a: {
        ar: "نعم. اختبار تحديد المستوى يبدأ من مستوى A1، ويُبنى مسارك على نتيجتك لا على عمرك فقط.",
        en: "Yes. The placement test starts at A1, and your path is built on your result, not only your age.",
      },
    },
    {
      q: { ar: "هل يعمل الموقع على الإنترنت الضعيف؟", en: "Does the site work on a weak connection?" },
      a: {
        ar: "صُممت الصفحات لتكون خفيفة، والدروس قصيرة وقابلة للاستئناف من حيث توقفت.",
        en: "Pages are designed to be light, and lessons are short and resumable where you stopped.",
      },
    },
    {
      q: { ar: "كيف تُحفظ بياناتي؟", en: "How is my data stored?" },
      a: {
        ar: "على خدمات استضافة آمنة، ولا تُشارك مع شركاء دون موافقتك. راجع سياسة الخصوصية.",
        en: "On secure hosting services, and never shared with partners without your consent. See the privacy policy.",
      },
    },
    {
      q: { ar: "طفلي أقل من ١٦ سنة، هل يمكنه التسجيل؟", en: "My child is under 16. Can they register?" },
      a: {
        ar: "نعم بموافقة الولي. يُفعّل حساب الطفل من لوحة ولي الأمر بعد الموافقة.",
        en: "Yes, with parental consent. The child's account is activated from the parent dashboard after consent.",
      },
    },
    {
      q: { ar: "هل الشهادات معترف بها رسمياً؟", en: "Are the certificates officially recognised?" },
      a: {
        ar: "لا. الشهادة تثبت إتمام دروس المنصة فقط، وليست معادلة لأي اعتماد رسمي حتى توافق الجهات المختصة.",
        en: "No. A certificate records completion of platform lessons only. It is not equivalent to any official accreditation until the competent authorities approve it.",
      },
    },
    {
      q: { ar: "كيف أبلغ عن خطأ في محتوى أو في رد الذكاء الاصطناعي؟", en: "How do I report a mistake in content or an AI reply?" },
      a: {
        ar: "من زر «الإبلاغ عن خطأ» في الدرس أو المحادثة. يراجع المختصون البلاغ ويُصحح المحتوى.",
        en: "With the “Report a mistake” button in the lesson or conversation. Specialists review the report and correct the content.",
      },
    },
  ],
  formTitle: { ar: "أرسل رسالة", en: "Send a message" },
  formIntro: {
    ar: "سيفتح النموذج تطبيق البريد على جهازك بعد تعبئة الحقول، فلا تُرسل بياناتك إلى أي خدمة أخرى.",
    en: "The form opens your email app after you fill in the fields, so your details are not sent to any other service.",
  },
};

export const terms = {
  title: { ar: "شروط الخدمة", en: "Terms of Service" },
  subtitle: {
    ar: "قواعد استخدام المنصة، وحقوقك وواجباتك، وشروط حسابات الأطفال.",
    en: "The rules for using the platform, your rights and obligations, and the terms for children's accounts.",
  },
  updated: { ar: "آخر تحديث: نوفمبر ٢٠٢٦", en: "Last updated: November 2026" },
  sections: [
    {
      title: { ar: "١. قبول الشروط", en: "1. Accepting these terms" },
      body: {
        ar: "بإنشاء حساب أو استخدام المنصة فإنك توافق على هذه الشروط. إذا لم توافق، يُرجى عدم استخدام الخدمة.",
        en: "By creating an account or using the platform you agree to these terms. If you do not agree, please do not use the service.",
      },
    },
    {
      title: { ar: "٢. الحساب", en: "2. Your account" },
      body: {
        ar: "أنت مسؤول عن سرية كلمة المرور وعن صحة البيانات التي تدخلها. الحساب شخصي ولا يجوز مشاركته.",
        en: "You are responsible for keeping your password confidential and for the accuracy of the details you enter. Accounts are personal and may not be shared.",
      },
    },
    {
      title: { ar: "٣. حسابات الأطفال وموافقة الولي", en: "3. Children's accounts and parental consent" },
      body: {
        ar: "لا يُسمح لمن هم دون ١٦ سنة بإنشاء حساب إلا بموافقة ولي الأمر. يوافق الولي على إنشاء الحساب وعلى معالجة بيانات الطفل التعليمية، ويمكنه مراجعة التقدم وإيقاف الحساب أو حذفه في أي وقت.",
        en: "Anyone under 16 may only create an account with the consent of a parent or guardian. The guardian agrees to the account and to processing the child's learning data, and may review progress, suspend the account or delete it at any time.",
      },
    },
    {
      title: { ar: "٤. الاستخدام المقبول", en: "4. Acceptable use" },
      body: {
        ar: "يُمنع نسخ المحتوى أو بيعه أو إعادة نشره، أو محاولة تعطيل الخدمة، أو استخدامها للإساءة أو الاحتيال.",
        en: "You may not copy, sell or republish the content, attempt to disrupt the service, or use it for abuse or fraud.",
      },
    },
    {
      title: { ar: "٥. المحتوى والشهادات", en: "5. Content and certificates" },
      body: {
        ar: "المحتوى تعليمي ويُراجع من مختصين، لكنه لا يُغني عن المراجع الرسمية. شهادة المنصة تثبت إتمام الدروس فقط، وليست اعتماداً رسمياً ما لم توافق الجهات المختصة.",
        en: "Content is educational and reviewed by specialists, but it does not replace official references. A platform certificate records lesson completion only and is not an official accreditation unless the competent authorities approve it.",
      },
    },
    {
      title: { ar: "٦. الاشتراكات والدفع", en: "6. Subscriptions and payment" },
      body: {
        ar: "تُحدد أسعار الاشتراك في صفحة الأسعار. تُجدّد الاشتراكات المدفوعة حسب الخطة، ويمكن الإلغاء قبل موعد التجديد.",
        en: "Subscription prices are shown on the pricing page. Paid subscriptions renew according to the plan and can be cancelled before the renewal date.",
      },
    },
    {
      title: { ar: "٧. تعديل الخدمة", en: "7. Changes to the service" },
      body: {
        ar: "قد نضيف ميزات أو نعدّل الدروس. تُنشر الشروط المحدثة على هذه الصفحة مع تاريخ التحديث.",
        en: "We may add features or adjust lessons. Updated terms are published on this page with the date of the change.",
      },
    },
  ],
};

export const privacy = {
  title: { ar: "سياسة الخصوصية", en: "Privacy Policy" },
  subtitle: {
    ar: "ما نجمعه من بيانات، ولماذا، وكيف نحميها، وحقوقك، بما في ذلك بيانات الأطفال.",
    en: "What data we collect, why, how we protect it, and your rights, including children's data.",
  },
  updated: { ar: "آخر تحديث: نوفمبر ٢٠٢٦", en: "Last updated: November 2026" },
  sections: [
    {
      title: { ar: "ما نجمعه", en: "What we collect" },
      body: {
        ar: "بيانات الحساب (الاسم والبريد)، وبيانات التعلم (العمر، الهدف، المهنة، المستوى، التقدم)، وبيانات استخدام تقنية لتحسين الدروس.",
        en: "Account details (name and email), learning details (age, goal, profession, level, progress) and usage data used to improve lessons.",
      },
    },
    {
      title: { ar: "لماذا نجمعه", en: "Why we collect it" },
      body: {
        ar: "لتخصيص الدروس، وإظهار تقدمك، وتصحيح الأخطاء، وإرسال رسائل الخدمة الضرورية فقط.",
        en: "To personalise lessons, show your progress, correct mistakes and send only essential service messages.",
      },
    },
    {
      title: { ar: "بيانات الأطفال", en: "Children's data" },
      body: {
        ar: "لا نجمع بيانات طفل دون موافقة ولي الأمر. يقتصر الحساب على الاسم الأول وسنوات العمر والنتائج التعليمية. يمكن للولي مراجعة البيانات أو حذفها.",
        en: "We do not collect a child's data without parental consent. The account is limited to a first name, age stage and learning results. A guardian may review or delete the data.",
      },
    },
    {
      title: { ar: "الذكاء الاصطناعي", en: "Artificial intelligence" },
      body: {
        ar: "تُستخدم ردود المحادثة لأغراض التدريب والتصحيح. لا تُستخدم محادثاتك للإعلان، ويمكنك الإبلاغ عن أي رد غير صحيح.",
        en: "Conversation replies are used for practice and correction. Your conversations are not used for advertising, and you can report any incorrect reply.",
      },
    },
    {
      title: { ar: "المشاركة", en: "Sharing" },
      body: {
        ar: "لا نبيع البيانات. نشاركها فقط مع مزودي الاستضافة والدفع لتشغيل الخدمة، أو إذا طلب القانون ذلك.",
        en: "We do not sell data. We share it only with hosting and payment providers that run the service, or where the law requires it.",
      },
    },
    {
      title: { ar: "حقوقك", en: "Your rights" },
      body: {
        ar: "يمكنك طلب نسخة من بياناتك أو تصحيحها أو حذف حسابك. تُعالج الطلبات عبر صفحة الاتصال.",
        en: "You may request a copy of your data, correct it or delete your account. Requests are handled through the contact page.",
      },
    },
  ],
};

export const references = [
  { name: "Cambridge Dictionary", kind: { ar: "قاموس", en: "Dictionary" }, note: { ar: "معنى الكلمة بأمثلة ونطق.", en: "Meaning with examples and pronunciation." }, href: "https://dictionary.cambridge.org" },
  { name: "Oxford Learner's Dictionaries", kind: { ar: "قاموس", en: "Dictionary" }, note: { ar: "تعريفات مبسطة للمتعلمين.", en: "Simplified definitions for learners." }, href: "https://www.oxfordlearnersdictionaries.com" },
  { name: "CEFR", kind: { ar: "إطار مرجعي", en: "Reference framework" }, note: { ar: "مستويات A1 إلى C2 المعتمدة أوروبياً.", en: "The A1 to C2 levels used across Europe." }, href: "https://www.coe.int/en/web/common-european-framework-reference-languages" },
  { name: "British Council LearnEnglish", kind: { ar: "مصدر تعليمي", en: "Learning resource" }, note: { ar: "دروس وتمارين مجانية.", en: "Free lessons and exercises." }, href: "https://learnenglish.britishcouncil.org" },
];
