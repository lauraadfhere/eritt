import type { Localized } from "@/lib/content/types";
import type { AgeStage, Goal, Mode } from "@/lib/types";

// errit.md §6 — age-stage programmes.
export const AGE_STAGES: { slug: AgeStage; name: Localized; ages: string; body: Localized; minutes: string }[] = [
  {
    slug: "little",
    name: { ar: "المتعلمون الصغار", en: "Little Learners", fr: "Petits apprenants" },
    ages: "6–8",
    body: { ar: "أغانٍ وصور ولمس ورسم، بحساب يديره الولي.", en: "Songs, pictures, tapping and drawing, on a guardian-managed account.", fr: "Chansons, images et dessin, sur un compte géré par un parent." },
    minutes: "5–8",
  },
  {
    slug: "explorer",
    name: { ar: "المستكشفون", en: "Explorers", fr: "Explorateurs" },
    ages: "9–11",
    body: { ar: "قصص وألعاب قصيرة وحوارات بسيطة، بحساب يديره الولي.", en: "Stories, mini-games and simple dialogues, on a guardian-managed account.", fr: "Histoires, mini-jeux et dialogues simples, sur un compte géré par un parent." },
    minutes: "8–12",
  },
  {
    slug: "teen",
    name: { ar: "المراهقون", en: "Teens", fr: "Adolescents" },
    ages: "12–17",
    body: { ar: "مواضيع قريبة منك، توافق مع البرنامج المدرسي، ومهارات BEM وBAC.", en: "Topics that matter to you, school alignment and BEM/BAC skills.", fr: "Des sujets qui vous parlent, l'alignement scolaire et les compétences BEM/BAC." },
    minutes: "10–20",
  },
  {
    slug: "adult",
    name: { ar: "البالغون", en: "Adults", fr: "Adultes" },
    ages: "18+",
    body: { ar: "مهام عملية: العمل، السفر، الكتابة والمحادثة.", en: "Practical tasks: work, travel, writing and conversation.", fr: "Des tâches concrètes : travail, voyage, écrit et oral." },
    minutes: "10–30",
  },
  {
    slug: "senior",
    name: { ar: "كبار السن", en: "Seniors", fr: "Seniors" },
    ages: "60+",
    body: { ar: "نص أكبر، صوت أبطأ، ووتيرة هادئة.", en: "Larger text, slower audio and a calm pace.", fr: "Texte plus grand, audio plus lent et rythme calme." },
    minutes: "10–15",
  },
];

// errit.md §5 — learning modes.
export const MODES: { slug: Mode; name: Localized; body: Localized }[] = [
  { slug: "quick", name: { ar: "البداية السريعة", en: "Quick Start", fr: "Démarrage rapide" }, body: { ar: "دروس قصيرة من ٥ دقائق يومياً.", en: "Five-minute daily micro-lessons.", fr: "Micro-leçons de 5 minutes par jour." } },
  { slug: "steady", name: { ar: "المنتظم", en: "Steady", fr: "Régulier" }, body: { ar: "١٥–٢٠ دقيقة يومياً بمهارات متوازنة.", en: "15–20 minutes a day, balanced skills.", fr: "15–20 minutes par jour, compétences équilibrées." } },
  { slug: "intensive", name: { ar: "المكثّف", en: "Intensive", fr: "Intensif" }, body: { ar: "٤٥ دقيقة فأكثر بأهداف أسبوعية.", en: "45+ minutes a day with weekly goals.", fr: "45 minutes et plus, objectifs hebdomadaires." } },
  { slug: "exam", name: { ar: "التحضير للامتحانات", en: "Exam Prep", fr: "Préparation aux examens" }, body: { ar: "مهام على نمط BEM وBAC وIELTS.", en: "BEM, BAC and IELTS-style tasks.", fr: "Exercices de type BEM, BAC et IELTS." } },
  { slug: "career", name: { ar: "المهني", en: "Career", fr: "Carrière" }, body: { ar: "مسار مرتبط بمهنتك أو حرفتك.", en: "A path for your job or trade.", fr: "Un parcours pour votre métier." } },
  { slug: "conversation", name: { ar: "المحادثة أولاً", en: "Conversation First", fr: "L'oral d'abord" }, body: { ar: "الاستماع والتحدث قبل القراءة والكتابة.", en: "Listening and speaking before reading and writing.", fr: "Écouter et parler avant de lire et d'écrire." } },
  { slug: "audio", name: { ar: "صوتي فقط", en: "Audio Only", fr: "Audio seul" }, body: { ar: "تعلّم بالاستماع والتحدث أثناء العمل أو التنقل.", en: "Learn by listening and speaking while you work or commute.", fr: "Apprendre en écoutant et en parlant pendant les trajets." } },
  { slug: "guided", name: { ar: "مع أستاذ", en: "Guided with Teacher", fr: "Avec un enseignant" }, body: { ar: "قسم أو مدرّس خاص يوزّع العمل.", en: "A class or private tutor assigns your work.", fr: "Une classe ou un tuteur vous donne le travail." } },
];

export const GOALS: { slug: Goal; name: Localized }[] = [
  { slug: "school", name: { ar: "الدراسة", en: "School", fr: "École" } },
  { slug: "exam", name: { ar: "امتحان", en: "An exam", fr: "Un examen" } },
  { slug: "job", name: { ar: "العمل", en: "Work", fr: "Travail" } },
  { slug: "trade", name: { ar: "حرفتي", en: "My trade", fr: "Mon métier" } },
  { slug: "travel", name: { ar: "السفر", en: "Travel", fr: "Voyage" } },
  { slug: "general", name: { ar: "الحياة اليومية", en: "Everyday life", fr: "Vie quotidienne" } },
];

export const WILAYAS = [
  "Adrar", "Chlef", "Laghouat", "Oum El Bouaghi", "Batna", "Béjaïa", "Biskra", "Béchar", "Blida", "Bouira", "Tamanrasset", "Tébessa", "Tlemcen", "Tiaret",
  "Tizi Ouzou", "Alger", "Djelfa", "Jijel", "Sétif", "Saïda", "Skikda", "Sidi Bel Abbès", "Annaba", "Guelma", "Constantine", "Médéa", "Mostaganem", "M'Sila",
  "Mascara", "Ouargla", "Oran", "El Bayadh", "Illizi", "Bordj Bou Arréridj", "Boumerdès", "El Tarf", "Tindouf", "Tissemsilt", "El Oued", "Khenchela",
  "Souk Ahras", "Tipaza", "Mila", "Aïn Defla", "Naâma", "Aïn Témouchent", "Ghardaïa", "Relizane", "Timimoun", "Bordj Badji Mokhtar", "Ouled Djellal",
  "Béni Abbès", "In Salah", "In Guezzam", "Touggourt", "Djanet", "El M'Ghair", "El Meniaa",
];

export const isAgeStage = (v: string): v is AgeStage => AGE_STAGES.some((s) => s.slug === v);
export const isMode = (v: string): v is Mode => MODES.some((s) => s.slug === v);
export const isGoal = (v: string): v is Goal => GOALS.some((s) => s.slug === v);
