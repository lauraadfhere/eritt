import type { Localized } from "@/lib/content/types";

// SimmuAI content — authored English speech-training material.
// Target phrases stay English; titles/descriptions are localized.

export type SoundStage = { slug: string; title: Localized; order: number };
export const SOUND_JOURNEY: SoundStage[] = [
  { slug: "foundations", order: 1, title: { ar: "أساسيات الاستماع", en: "Listening foundations", fr: "Bases d'écoute" } },
  { slug: "vowels", order: 2, title: { ar: "الأصوات المتحركة", en: "Vowel sounds", fr: "Voyelles" } },
  { slug: "consonants", order: 3, title: { ar: "الأصوات الساكنة", en: "Consonant sounds", fr: "Consonnes" } },
  { slug: "minimal-pairs", order: 4, title: { ar: "أزواج متقاربة", en: "Minimal pairs", fr: "Paires minimales" } },
  { slug: "stress", order: 5, title: { ar: "المقاطع والنبر", en: "Syllables & stress", fr: "Syllabes et accent" } },
  { slug: "connected", order: 6, title: { ar: "الكلام المتصل", en: "Connected speech", fr: "Parole liée" } },
  { slug: "rhythm", order: 7, title: { ar: "إيقاع الجملة", en: "Sentence rhythm", fr: "Rythme de phrase" } },
  { slug: "conversation", order: 8, title: { ar: "محادثة طبيعية", en: "Natural conversation", fr: "Conversation naturelle" } },
];

export type Phrase = { id: string; text: string; hint: Localized };
export type SoundCategory = {
  slug: string;
  icon: "wave" | "blocks" | "compare" | "target" | "music" | "link" | "chart" | "spark";
  title: Localized;
  desc: Localized;
  minutes: number;
  phrases: Phrase[];
};

const p = (id: string, text: string, hint: Localized): Phrase => ({ id, text, hint });

export const SOUND_CATEGORIES: SoundCategory[] = [
  {
    slug: "vowels", icon: "wave", minutes: 8,
    title: { ar: "الأصوات المتحركة", en: "Vowels", fr: "Voyelles" },
    desc: { ar: "قصير وطويل: ship / sheep", en: "Short vs long: ship / sheep", fr: "Courtes vs longues : ship / sheep" },
    phrases: [
      p("v1", "Sheep live on the green hill.", { ar: "مدّ الصوت في sheep و green", en: "Stretch the vowel in “sheep” and “green”", fr: "Allongez la voyelle dans « sheep » et « green »" }),
      p("v2", "This is a big fish.", { ar: "قصّر الصوت في this و fish", en: "Keep “this” and “fish” short", fr: "Gardez « this » et « fish » courts" }),
      p("v3", "Put the blue boot in the boat.", { ar: "قارن boot و boat", en: "Contrast “boot” and “boat”", fr: "Contrastez « boot » et « boat »" }),
      p("v4", "He eats a sweet peach at the beach.", { ar: "كلها صوت /iː/ طويل", en: "All long /iː/ sounds", fr: "Tous des /iː/ longs" }),
    ],
  },
  {
    slug: "consonants", icon: "blocks", minutes: 8,
    title: { ar: "الأصوات الساكنة", en: "Consonants", fr: "Consonnes" },
    desc: { ar: "θ ، v ، r وأصوات النهايات", en: "/θ/, /v/, /r/ and endings", fr: "/θ/, /v/, /r/ et finales" },
    phrases: [
      p("c1", "I think the weather is fine.", { ar: "لسان بين الأسنان في think", en: "Tongue between teeth for “think”", fr: "Langue entre les dents pour « think »" }),
      p("c2", "Five very brave visitors arrived.", { ar: "اهتزاز في v", en: "Vibrate on every /v/", fr: "Vibrez sur chaque /v/" }),
      p("c3", "Robert ran around the red car.", { ar: "اعقر اللسان دون لمس للـ r", en: "Curl the tongue for English /r/", fr: "Recourbez la langue pour le /r/ anglais" }),
      p("c4", "She sells fresh fish and chips.", { ar: "شفتاك مستديرتان في sh و ch", en: "Round lips on /ʃ/ and /tʃ/", fr: "Lèvres arrondies sur /ʃ/ et /tʃ/" }),
    ],
  },
  {
    slug: "minimal-pairs", icon: "compare", minutes: 6,
    title: { ar: "أزواج متقاربة", en: "Minimal pairs", fr: "Paires minimales" },
    desc: { ar: "ميّز بين كلمتين شبه متطابقتين", en: "Tell apart near-identical words", fr: "Distinguez des mots presque identiques" },
    phrases: [
      p("m1", "The ship is big, but the sheep is bigger.", { ar: "ship / sheep", en: "Contrast “ship” vs “sheep”", fr: "Contrastez « ship » et « sheep »" }),
      p("m2", "He left his light on all night.", { ar: "light / night", en: "Contrast “light” vs “night”", fr: "Contrastez « light » et « night »" }),
      p("m3", "Would you like rice or a slice?", { ar: "rice / slice", en: "Contrast “rice” vs “slice”", fr: "Contrastez « rice » et « slice »" }),
      p("m4", "I think, therefore I sink.", { ar: "think / sink", en: "Contrast “think” vs “sink”", fr: "Contrastez « think » et « sink »" }),
    ],
  },
  {
    slug: "word-stress", icon: "target", minutes: 6,
    title: { ar: "نبر الكلمة", en: "Word stress", fr: "Accent du mot" },
    desc: { ar: "أي مقطع يحصل على النبر", en: "Which syllable takes the beat", fr: "Quelle syllabe porte l'accent" },
    phrases: [
      p("w1", "I'd like to RE-cord a re-CORD.", { ar: "RE-cord فعل اسمه re-CORD", en: "RE-cord (noun) vs re-CORD (verb)", fr: "RE-cord (nom) vs re-CORD (verbe)" }),
      p("w2", "The PHOtograph is great.", { ar: "النبر على المقطع الأول", en: "Stress the first syllable", fr: "Accentuez la première syllabe" }),
      p("w3", "It's im-POR-tant to com-MUN-icate.", { ar: "انطق المقاطع الكبيرة بصوت أعلى", en: "Say the capital syllables louder", fr: "Dites les syllabes en capitales plus fort" }),
      p("w4", "She's an EN-glish TEA-cher.", { ar: "نبر واضح في كلمتين", en: "Two clear stressed beats", fr: "Deux temps accentués" }),
    ],
  },
  {
    slug: "connected", icon: "link", minutes: 8,
    title: { ar: "الكلام المتصل", en: "Connected speech", fr: "Parole liée" },
    desc: { ar: "الربط والاختزال الطبيعي", en: "Linking and natural reductions", fr: "Liaisons et réductions" },
    phrases: [
      p("n1", "What are you going to do?", { ar: "going to → gonna", en: "“going to” flows like “gonna”", fr: "« going to » sonne comme « gonna »" }),
      p("n2", "An apple a day keeps the doctor away.", { ar: "اربط an-apple و keeps-the", en: "Link “an-apple” and “keeps-the”", fr: "Liez « an-apple » et « keeps-the »" }),
      p("n3", "Could you pass it over?", { ar: "pass-it-over يتصل ككلمة واحدة", en: "“pass-it-over” flows as one", fr: "« pass-it-over » coule en un seul mot" }),
      p("n4", "Let me take a look at it.", { ar: "take-a-look-at-it متصل", en: "“take-a-look-at-it” all linked", fr: "« take-a-look-at-it » tout lié" }),
    ],
  },
  {
    slug: "intonation", icon: "chart", minutes: 6,
    title: { ar: "التنغيم", en: "Intonation", fr: "Intonation" },
    desc: { ar: "صعود وهبوط الصوت للمعنى", en: "Voice rises and falls for meaning", fr: "La voix monte et descend" },
    phrases: [
      p("i1", "Are you coming to the party?", { ar: "صعد الصوت في السؤال", en: "Rise at the end of the question", fr: "Montez à la fin de la question" }),
      p("i2", "I really enjoyed the film.", { ar: "هبوط واثق في النهاية", en: "Confident fall at the end", fr: "Chute assurée à la fin" }),
      p("i3", "That's amazing!", { ar: "عبّر بحماس", en: "Show real enthusiasm", fr: "Montrez l'enthousiasme" }),
      p("i4", "Maybe tomorrow, maybe next week.", { ar: "نغمتا صعود متتاليتان", en: "Two rising alternatives", fr: "Deux alternatives montantes" }),
    ],
  },
  {
    slug: "endings", icon: "spark", minutes: 6,
    title: { ar: "نهايات الكلمات", en: "Difficult endings", fr: "Finales difficiles" },
    desc: { ar: "s و ed والعناقيد الأخيرة", en: "-s, -ed and final clusters", fr: "-s, -ed et groupes finaux" },
    phrases: [
      p("e1", "She works, plays and walks every day.", { ar: "نهايات s نظيفة", en: "Clean -s endings", fr: "Finales -s nettes" }),
      p("e2", "We watched, waited and wanted more.", { ar: "watched = مقطع واحد", en: "“watched” is one syllable", fr: "« watched » = une syllabe" }),
      p("e3", "The world's strongest texts.", { ar: "عناقيد صعبة في النهاية", en: "Tough final clusters", fr: "Groupes finaux difficiles" }),
      p("e4", "Sixths, tasks and desks.", { ar: "لا تسقط الأصوات الأخيرة", en: "Don't drop the last sounds", fr: "Ne perdez pas les sons finaux" }),
    ],
  },
  {
    slug: "everyday", icon: "music", minutes: 7,
    title: { ar: "عبارات يومية", en: "Everyday phrases", fr: "Phrases du quotidien" },
    desc: { ar: "جمل حقيقية بسرعة طبيعية", en: "Real sentences at natural speed", fr: "Phrases réelles à vitesse naturelle" },
    phrases: [
      p("d1", "Could I have a glass of water, please?", { ar: "طلب مهذب", en: "A polite request", fr: "Une demande polie" }),
      p("d2", "Sorry, could you say that again?", { ar: "اطلب التكرار بلطف", en: "Asking for repetition politely", fr: "Demander de répéter poliment" }),
      p("d3", "I'm looking forward to meeting you.", { ar: "looking forward to متصلة", en: "“looking forward to” linked", fr: "« looking forward to » lié" }),
      p("d4", "That sounds like a great idea!", { ar: "نبرة حماسية", en: "Enthusiastic tone", fr: "Ton enthousiaste" }),
    ],
  },
];

// Minimal-pair listening test — learner hears one word, picks which.
export const MINIMAL_PAIRS: { a: string; b: string; sounds: string }[] = [
  { a: "ship", b: "sheep", sounds: "/ɪ/ vs /iː/" },
  { a: "think", b: "sink", sounds: "/θ/ vs /s/" },
  { a: "very", b: "ferry", sounds: "/v/ vs /f/" },
  { a: "light", b: "right", sounds: "/l/ vs /r/" },
  { a: "bad", b: "bed", sounds: "/æ/ vs /e/" },
  { a: "walk", b: "work", sounds: "/ɔː/ vs /ɜː/" },
];

// Today's recommended session — each item explains WHY it's suggested.
export type TodayItem = { title: Localized; reason: Localized; cat: string; minutes: number };
export const TODAY: TodayItem[] = [
  {
    cat: "minimal-pairs", minutes: 5,
    title: { ar: "think / sink — الثاء", en: "think / sink drill", fr: "Exercice think / sink" },
    reason: { ar: "لأن أصوات θ كانت الأصعب في آخر تدريب لك.", en: "Your /θ/ sounds were the trickiest in recent practice.", fr: "Vos sons /θ/ étaient les plus difficiles récemment." },
  },
  {
    cat: "connected", minutes: 4,
    title: { ar: "الكلام المتصل", en: "Connected speech flow", fr: "Fluidité de la parole liée" },
    reason: { ar: "حان وقت مراجعة الربط — مهارة مستحقة اليوم.", en: "Linking is due for review — a scheduled skill.", fr: "La liaison est à réviser — compétence programmée." },
  },
  {
    cat: "everyday", minutes: 6,
    title: { ar: "ردود طبيعية", en: "Natural responses", fr: "Réponses naturelles" },
    reason: { ar: "خطوة تالية في مسارك — مستوى A2.", en: "Next step on your journey — A2 level.", fr: "Prochaine étape de votre parcours — niveau A2." },
  },
];

// Shadowing session — the phrase set shown in the studio. Add `videoUrl`
// when licensed clips are produced; the studio renders TTS reference until then.
export const SHADOW_SET = {
  title: { ar: "في المقهى", en: "At the café", fr: "Au café" },
  level: "A2",
  accent: { ar: "بريطاني", en: "British English", fr: "Anglais britannique" },
  minutes: 4,
  videoUrl: null as string | null,
  phrases: [
    p("s1", "Hi! Could I get a medium coffee, please?", { ar: "طلب مهذب بصوت صاعد", en: "Polite request — rise on “please”", fr: "Demande polie — montez sur « please »" }),
    p("s2", "Anything to eat with that?", { ar: "النادل يسأل بسرعة طبيعية", en: "Natural server question", fr: "Question naturelle du serveur" }),
    p("s3", "Just a croissant, thanks. How much is that altogether?", { ar: "اربط that-altogether", en: "Link “that altogether”", fr: "Liez « that altogether »" }),
    p("s4", "That's four pounds fifty. For here or to take away?", { ar: "for here or to take away — إيقاع واضح", en: "Clear rhythm on the choice", fr: "Rythme clair sur l'alternative" }),
    p("s5", "I'll drink it here, thank you very much.", { ar: "نهاية واثقة", en: "Confident ending fall", fr: "Chute finale assurée" }),
  ],
};

export const WEEKLY_GOAL_MIN = 60;
