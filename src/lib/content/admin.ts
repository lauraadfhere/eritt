import type { Localized } from "./types";

export const adminStats = [
  { label: { ar: "مستخدمون مسجلون", en: "Registered users" }, value: "1,284", note: { ar: "+18٪ هذا الشهر", en: "+18% this month" } },
  { label: { ar: "نشطون هذا الأسبوع", en: "Active this week" }, value: "612", note: { ar: "48٪ من المسجلين", en: "48% of registered" } },
  { label: { ar: "دروس مكتملة", en: "Lessons completed" }, value: "9,430", note: { ar: "آخر ٧ أيام", en: "Last 7 days" } },
  { label: { ar: "بلاغات معلّقة", en: "Open reports" }, value: "7", note: { ar: "تحتاج مراجعة", en: "Need review" } },
];

export const adminUsers = [
  { name: "Amina B.", email: "amina@example.dz", role: "learner", stage: "adult", level: "A2", status: "active", joined: "2026-09-02" },
  { name: "Youssef B.", email: "parent-youssef@example.dz", role: "learner", stage: "child", level: "A1", status: "active", joined: "2026-09-02" },
  { name: "Karim T.", email: "karim@example.dz", role: "learner", stage: "teen", level: "B1", status: "active", joined: "2026-08-21" },
  { name: "Nadia S.", email: "nadia@example.dz", role: "reviewer", stage: "adult", level: "C1", status: "active", joined: "2026-07-11" },
  { name: "Sofiane M.", email: "sofiane@example.dz", role: "admin", stage: "adult", level: "B2", status: "active", joined: "2026-06-30" },
  { name: "Imane R.", email: "imane@example.dz", role: "learner", stage: "adult", level: "A1", status: "suspended", joined: "2026-10-04" },
];

export const roleLabels: Record<string, Localized> = {
  learner: { ar: "متعلم", en: "Learner" },
  reviewer: { ar: "مراجع محتوى", en: "Content reviewer" },
  admin: { ar: "مدير", en: "Admin" },
  parent: { ar: "ولي أمر", en: "Parent" },
};

export const stageLabels: Record<string, Localized> = {
  child: { ar: "طفل", en: "Child" },
  teen: { ar: "مراهق", en: "Teen" },
  adult: { ar: "بالغ", en: "Adult" },
  senior: { ar: "كبير سن", en: "Older adult" },
};

export const adminContent = [
  { title: { ar: "مرحباً، اسمي…", en: "Hello, my name is…" }, type: { ar: "درس", en: "Lesson" }, stage: { ar: "الأطفال", en: "Children" }, level: "A1", profession: "—", status: "published" },
  { title: { ar: "في السوق", en: "At the market" }, type: { ar: "درس", en: "Lesson" }, stage: { ar: "البالغون", en: "Adults" }, level: "A1", profession: { ar: "بائع", en: "Shopkeeper" }, status: "published" },
  { title: { ar: "القطار من الجزائر إلى وهران", en: "The train from Algiers to Oran" }, type: { ar: "درس", en: "Lesson" }, stage: { ar: "البالغون", en: "Adults" }, level: "A2", profession: "—", status: "review" },
  { title: { ar: "تمرين الماضي البسيط", en: "Simple past exercise" }, type: { ar: "تمرين", en: "Exercise" }, stage: { ar: "المراهقون", en: "Teenagers" }, level: "B1", profession: "—", status: "draft" },
  { title: { ar: "مصطلحات التمريض", en: "Nursing terms" }, type: { ar: "مسار مهني", en: "Professional track" }, stage: { ar: "البالغون", en: "Adults" }, level: "A2", profession: { ar: "ممرض", en: "Nurse" }, status: "review" },
];

export const reviewQueue = [
  {
    id: "REP-1042",
    kind: { ar: "خطأ في محتوى", en: "Content mistake" },
    item: { ar: "في السوق — سؤال ٣", en: "At the market — question 3" },
    detail: { ar: "الترجمة العربية لكلمة change تشير إلى «تغيير» بدل «الباقي».", en: "The Arabic translation of change says “change” instead of “remaining money”." },
    reporter: "Amina B.",
    age: { ar: "قبل ساعتين", en: "2 hours ago" },
  },
  {
    id: "REP-1039",
    kind: { ar: "رد ذكاء اصطناعي", en: "AI reply" },
    item: { ar: "محادثة السوق", en: "Market conversation" },
    detail: { ar: "الرد استخدم do you has بدل do you have.", en: "The reply used “do you has” instead of “do you have”." },
    reporter: "Karim T.",
    age: { ar: "قبل ٥ ساعات", en: "5 hours ago" },
  },
  {
    id: "REP-1031",
    kind: { ar: "طلب اعتماد درس", en: "Lesson approval" },
    item: { ar: "القطار من الجزائر إلى وهران", en: "The train from Algiers to Oran" },
    detail: { ar: "بانتظار مراجعة مختص قبل النشر.", en: "Waiting for specialist review before publishing." },
    reporter: "Nadia S.",
    age: { ar: "أمس", en: "Yesterday" },
  },
];

export const billingPlans = [
  { name: { ar: "التجربة المجانية", en: "Free trial" }, price: "0 DZD", subscribers: "412", state: "active" },
  { name: { ar: "الأساسي", en: "Basic" }, price: { ar: "يُحدد لاحقاً", en: "To be set" }, subscribers: "186", state: "active" },
  { name: { ar: "المتقدم", en: "Advanced" }, price: { ar: "يُحدد لاحقاً", en: "To be set" }, subscribers: "64", state: "active" },
];

export const payments = [
  { id: "PAY-2041", user: "Amina B.", plan: { ar: "الأساسي", en: "Basic" }, date: "2026-11-01", amount: "—", status: { ar: "مدفوع", en: "Paid" } },
  { id: "PAY-2038", user: "Karim T.", plan: { ar: "المتقدم", en: "Advanced" }, date: "2026-10-28", amount: "—", status: { ar: "مدفوع", en: "Paid" } },
  { id: "PAY-2033", user: "Imane R.", plan: { ar: "الأساسي", en: "Basic" }, date: "2026-10-26", amount: "—", status: { ar: "مسترجع", en: "Refunded" } },
];

export const aiUsage = {
  stats: [
    { label: { ar: "محادثات هذا الشهر", en: "Conversations this month" }, value: "3,412" },
    { label: { ar: "متوسط التكلفة للمحادثة", en: "Average cost per conversation" }, value: "0.011" },
    { label: { ar: "ردود تم الإبلاغ عنها", en: "Reported replies" }, value: "23" },
    { label: { ar: "نسبة الردود المقبولة", en: "Accepted reply rate" }, value: "97.8%" },
  ],
  daily: [
    { day: { ar: "الاثنين", en: "Monday" }, conversations: 128, reports: 2 },
    { day: { ar: "الثلاثاء", en: "Tuesday" }, conversations: 141, reports: 1 },
    { day: { ar: "الأربعاء", en: "Wednesday" }, conversations: 133, reports: 4 },
    { day: { ar: "الخميس", en: "Thursday" }, conversations: 156, reports: 3 },
    { day: { ar: "الجمعة", en: "Friday" }, conversations: 92, reports: 1 },
  ],
  issues: [
    { issue: { ar: "أخطاء زمن الفعل في محادثات العمل", en: "Tense errors in work conversations" }, count: "9", action: { ar: "تحديث تعليمات النظام", en: "Update system prompt" } },
    { issue: { ar: "ترجمة عربية غير دقيقة للمصطلحات الطبية", en: "Imprecise Arabic for medical terms" }, count: "6", action: { ar: "مراجعة المختص", en: "Specialist review" } },
    { issue: { ar: "ردود طويلة على مستوى A1", en: "Replies too long for A1" }, count: "8", action: { ar: "تقييد الطول", en: "Limit length" } },
  ],
};

export const adminPartners = [
  { name: { ar: "ثانوية ابن باديس", en: "Ibn Badis Secondary School" }, type: { ar: "محلي", en: "Local" }, learners: "120", status: { ar: "نشط", en: "Active" } },
  { name: { ar: "شركة نقل وهران", en: "Oran Transport Co." }, type: { ar: "محلي", en: "Local" }, learners: "40", status: { ar: "نشط", en: "Active" } },
  { name: { ar: "معهد لغات، تونس", en: "Language Institute, Tunisia" }, type: { ar: "أجنبي", en: "International" }, learners: "—", status: { ar: "قيد التفاوض", en: "In discussion" } },
  { name: { ar: "جمعية شباب وادي", en: "Wadi Youth Association" }, type: { ar: "محلي", en: "Local" }, learners: "60", status: { ar: "معلق", en: "Paused" } },
];

export const adminReports = {
  retention: [
    { label: { ar: "بعد أسبوع", en: "After one week" }, value: 71 },
    { label: { ar: "بعد شهر", en: "After one month" }, value: 52 },
    { label: { ar: "بعد ٣ أشهر", en: "After three months" }, value: 34 },
    { label: { ar: "إتمام التجربة", en: "Trial completion" }, value: 46 },
  ],
  byStage: [
    { label: { ar: "أطفال", en: "Children" }, value: 128 },
    { label: { ar: "مراهقون", en: "Teenagers" }, value: 264 },
    { label: { ar: "بالغون", en: "Adults" }, value: 802 },
    { label: { ar: "كبار سن", en: "Older adults" }, value: 90 },
  ],
  byMode: [
    { label: { ar: "سريع", en: "Quick" }, value: 264 },
    { label: { ar: "منتظم", en: "Regular" }, value: 512 },
    { label: { ar: "محادثة", en: "Conversation" }, value: 308 },
    { label: { ar: "مهني", en: "Professional" }, value: 200 },
  ],
};
