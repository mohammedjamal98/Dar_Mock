// ─────────────────────────────────────────────────────────────────────────────
// Mock data for the Phase 2 learner app. No backend — everything here is fake and
// Arabic-first, mirroring the domain in docs/phase2 (courses, lessons, subscriptions,
// assessments, schedule, announcements, chat). Teachers are catalog-only (ADR-0004).
// ─────────────────────────────────────────────────────────────────────────────

export type Id = string;

export interface Subject {
  id: Id;
  name: string;
  icon: string; // lucide icon name
  gradient: string; // tailwind gradient classes
}

export interface Teacher {
  id: Id;
  name: string;
  subjectId: Id;
  initial: string;
}

export interface Lesson {
  id: Id;
  title: string;
  durationMin: number;
  isFree: boolean;
  progressPct: number; // 0..100
}

export interface Module {
  id: Id;
  title: string;
  lessons: Lesson[];
}

/** How a course is accessed: free for all · paid subscription · unlocked by an access code. */
export type CourseAccess = "free" | "paid" | "coupon";

export interface Course {
  id: Id;
  title: string;
  subjectId: Id;
  teacherId: Id;
  stageLabel: string;
  priceIQD: number;
  rating: number;
  students: number;
  description: string;
  gradient: string;
  access: CourseAccess;
  accessCode?: string; // required for access === "coupon"
  entitled: boolean; // does the user already own/have access initially?
  featured: boolean;
  modules: Module[];
}

export interface Plan {
  id: Id;
  name: string;
  priceIQD: number;
  period: string;
  scope: "course" | "all";
  features: string[];
  highlighted?: boolean;
}

export type AssessmentStatus = "open" | "submitted" | "graded";

export interface Assessment {
  id: Id;
  title: string;
  courseId: Id;
  status: AssessmentStatus;
  dueLabel: string;
  maxScore: number;
  questions: string[];
  submission?: { photos: number; submittedAt: string };
  grade?: { score: number; comment: string; gradedAt: string };
}

export interface StudySession {
  id: Id;
  title: string;
  courseId: Id;
  day: string;
  start: string;
  end: string;
  done: boolean;
}

export type NotifKind = "announcement" | "grade" | "reminder" | "system";
export interface Notification {
  id: Id;
  kind: NotifKind;
  title: string;
  body: string;
  timeLabel: string;
  unread: boolean;
}

export interface ChatMessage {
  id: Id;
  from: "me" | "support";
  text: string;
  timeLabel: string;
}

export interface User {
  name: string;
  phone: string;
  stageLabel: string;
  initial: string;
  streakDays: number;
  joinedLabel: string;
}

// ── User ─────────────────────────────────────────────────────────────────────
export const user: User = {
  name: "مصطفى العبيدي",
  phone: "0770 123 4567",
  stageLabel: "السادس الإعدادي — علمي",
  initial: "م",
  streakDays: 6,
  joinedLabel: "عضو منذ أيلول 2025",
};

// ── Subjects ─────────────────────────────────────────────────────────────────
export const subjects: Subject[] = [
  { id: "s-math", name: "الرياضيات", icon: "Sigma", gradient: "from-rose-500 to-brand-dark" },
  { id: "s-phys", name: "الفيزياء", icon: "Atom", gradient: "from-indigo-500 to-indigo-700" },
  { id: "s-chem", name: "الكيمياء", icon: "FlaskConical", gradient: "from-emerald-500 to-emerald-700" },
  { id: "s-bio", name: "الأحياء", icon: "Leaf", gradient: "from-teal-500 to-teal-700" },
  { id: "s-eng", name: "الإنجليزي", icon: "Languages", gradient: "from-amber-500 to-orange-600" },
  { id: "s-ara", name: "العربي", icon: "BookText", gradient: "from-fuchsia-500 to-purple-700" },
];

// ── Teachers (catalog only — no login) ───────────────────────────────────────
export const teachers: Teacher[] = [
  { id: "t-1", name: "أ. حسين الجبوري", subjectId: "s-math", initial: "ح" },
  { id: "t-2", name: "أ. سارة القيسي", subjectId: "s-phys", initial: "س" },
  { id: "t-3", name: "أ. عمر الدليمي", subjectId: "s-chem", initial: "ع" },
  { id: "t-4", name: "أ. نور الحسن", subjectId: "s-eng", initial: "ن" },
  { id: "t-5", name: "أ. مريم العزاوي", subjectId: "s-bio", initial: "م" },
];

// ── Courses ──────────────────────────────────────────────────────────────────
const lessons = (
  items: [string, number, boolean, number][]
): Lesson[] =>
  items.map(([title, dur, free, prog], i) => ({
    id: `l-${Math.random().toString(36).slice(2, 8)}-${i}`,
    title,
    durationMin: dur,
    isFree: free,
    progressPct: prog,
  }));

export const courses: Course[] = [
  {
    id: "c-math-calc",
    title: "التفاضل والتكامل — الفصل الأول",
    subjectId: "s-math",
    teacherId: "t-1",
    stageLabel: "السادس الإعدادي — علمي",
    priceIQD: 25000,
    rating: 4.9,
    students: 1840,
    description:
      "شرح كامل لوحدة التفاضل والتكامل مع حل الأسئلة الوزارية وتمارين مكثفة قبل الامتحان.",
    gradient: "from-rose-500 to-brand-dark",
    access: "paid",
    entitled: true,
    featured: true,
    modules: [
      {
        id: "m-1",
        title: "المقدمة والنهايات",
        lessons: lessons([
          ["مدخل إلى النهايات", 14, true, 100],
          ["النهايات عند اللانهاية", 18, true, 100],
          ["الاتصال والانفصال", 22, false, 60],
        ]),
      },
      {
        id: "m-2",
        title: "المشتقات",
        lessons: lessons([
          ["تعريف المشتقة", 16, false, 20],
          ["قواعد الاشتقاق", 24, false, 0],
          ["تطبيقات المشتقة", 20, false, 0],
        ]),
      },
      {
        id: "m-3",
        title: "التكامل",
        lessons: lessons([
          ["التكامل غير المحدد", 19, false, 0],
          ["التكامل المحدد والمساحات", 26, false, 0],
        ]),
      },
    ],
  },
  {
    id: "c-phys-mech",
    title: "الميكانيك — الحركة والقوى",
    subjectId: "s-phys",
    teacherId: "t-2",
    stageLabel: "السادس الإعدادي — علمي",
    priceIQD: 25000,
    rating: 4.8,
    students: 1520,
    description:
      "أساسيات الميكانيك: الحركة الخطية، قوانين نيوتن، الشغل والطاقة، مع أمثلة محلولة.",
    gradient: "from-indigo-500 to-indigo-700",
    access: "paid",
    entitled: false,
    featured: true,
    modules: [
      {
        id: "m-1",
        title: "الحركة في بُعد واحد",
        lessons: lessons([
          ["السرعة والتسارع", 15, true, 0],
          ["معادلات الحركة", 21, false, 0],
        ]),
      },
      {
        id: "m-2",
        title: "قوانين نيوتن",
        lessons: lessons([
          ["القانون الأول والثاني", 18, false, 0],
          ["القانون الثالث والاحتكاك", 20, false, 0],
        ]),
      },
    ],
  },
  {
    id: "c-chem-org",
    title: "الكيمياء العضوية — المركبات",
    subjectId: "s-chem",
    teacherId: "t-3",
    stageLabel: "السادس الإعدادي — علمي",
    priceIQD: 20000,
    rating: 4.7,
    students: 980,
    description: "سلاسل الكيمياء العضوية، المجاميع الفعالة، والتفاعلات المهمة للامتحان الوزاري.",
    gradient: "from-emerald-500 to-emerald-700",
    access: "coupon",
    accessCode: "CHEM2025",
    entitled: false,
    featured: false,
    modules: [
      {
        id: "m-1",
        title: "الألكانات والألكينات",
        lessons: lessons([
          ["مدخل الكيمياء العضوية", 12, true, 0],
          ["الألكانات", 17, false, 0],
          ["الألكينات", 19, false, 0],
        ]),
      },
    ],
  },
  {
    id: "c-eng-gram",
    title: "قواعد اللغة الإنجليزية الشاملة",
    subjectId: "s-eng",
    teacherId: "t-4",
    stageLabel: "السادس الإعدادي — أدبي/علمي",
    priceIQD: 0,
    rating: 4.9,
    students: 2310,
    description: "كل قواعد الإنجليزي المطلوبة للسادس مع تطبيقات على أسئلة الامتحان.",
    gradient: "from-amber-500 to-orange-600",
    access: "free",
    entitled: true,
    featured: true,
    modules: [
      {
        id: "m-1",
        title: "الأزمنة Tenses",
        lessons: lessons([
          ["Present tenses", 16, true, 100],
          ["Past tenses", 18, false, 40],
          ["Future tenses", 15, false, 0],
        ]),
      },
    ],
  },
  {
    id: "c-bio-cell",
    title: "الأحياء — الخلية والوراثة",
    subjectId: "s-bio",
    teacherId: "t-5",
    stageLabel: "السادس الإعدادي — علمي",
    priceIQD: 20000,
    rating: 4.6,
    students: 760,
    description: "تركيب الخلية، الانقسام، وأساسيات الوراثة بشرح مبسّط ومخططات واضحة.",
    gradient: "from-teal-500 to-teal-700",
    access: "coupon",
    accessCode: "BIO2025",
    entitled: false,
    featured: false,
    modules: [
      {
        id: "m-1",
        title: "الخلية",
        lessons: lessons([
          ["مكونات الخلية", 14, true, 0],
          ["الانقسام الخلوي", 22, false, 0],
        ]),
      },
    ],
  },
];

// ── Subscription plans ───────────────────────────────────────────────────────
export const plans: Plan[] = [
  {
    id: "p-course",
    name: "اشتراك هذا الكورس",
    priceIQD: 25000,
    period: "لمرة واحدة",
    scope: "course",
    features: ["كل دروس الكورس", "الملازم والملفات", "وصول دائم للكورس"],
  },
  {
    id: "p-monthly",
    name: "الاشتراك الشهري",
    priceIQD: 40000,
    period: "شهرياً",
    scope: "all",
    features: ["كل كورسات مرحلتك", "دروس جديدة أسبوعياً", "إلغاء في أي وقت"],
    highlighted: true,
  },
  {
    id: "p-year",
    name: "اشتراك السنة الدراسية",
    priceIQD: 250000,
    period: "للسنة كاملة",
    scope: "all",
    features: ["كل الكورسات", "أولوية في الدعم", "خصم 30%"],
  },
];

// ── Assessments ──────────────────────────────────────────────────────────────
export const assessments: Assessment[] = [
  {
    id: "a-1",
    title: "واجب المشتقات — قواعد الاشتقاق",
    courseId: "c-math-calc",
    status: "open",
    dueLabel: "يُسلّم خلال يومين",
    maxScore: 20,
    questions: [
      "أوجد مشتقة الدالة f(x) = 3x² − 5x + 2",
      "أثبت أن مشتقة sin(x) هي cos(x)",
      "احسب ميل المماس للمنحني عند النقطة x = 1",
    ],
  },
  {
    id: "a-2",
    title: "اختبار النهايات",
    courseId: "c-math-calc",
    status: "submitted",
    dueLabel: "بانتظار التصحيح",
    maxScore: 15,
    questions: ["احسب النهايات الآتية", "ناقش الاتصال عند x = 2"],
    submission: { photos: 2, submittedAt: "أمس 8:40 م" },
  },
  {
    id: "a-3",
    title: "واجب الأزمنة — Tenses",
    courseId: "c-eng-gram",
    status: "graded",
    dueLabel: "تم التصحيح",
    maxScore: 10,
    questions: ["Complete with the correct tense", "Rewrite the sentences"],
    submission: { photos: 1, submittedAt: "الأحد 6:10 م" },
    grade: {
      score: 9,
      comment: "ممتاز، انتبه فقط لاستخدام الـ present perfect في السؤال الثالث.",
      gradedAt: "الاثنين 2:15 م",
    },
  },
];

// ── Study schedule ───────────────────────────────────────────────────────────
export const sessions: StudySession[] = [
  { id: "ss-1", title: "مراجعة المشتقات", courseId: "c-math-calc", day: "اليوم", start: "5:00 م", end: "6:00 م", done: true },
  { id: "ss-2", title: "حل واجب الرياضيات", courseId: "c-math-calc", day: "اليوم", start: "7:30 م", end: "8:15 م", done: false },
  { id: "ss-3", title: "Tenses — تمارين", courseId: "c-eng-gram", day: "غداً", start: "4:00 م", end: "5:00 م", done: false },
  { id: "ss-4", title: "قوانين نيوتن", courseId: "c-phys-mech", day: "الخميس", start: "6:00 م", end: "7:00 م", done: false },
];

// ── Notifications & announcements ────────────────────────────────────────────
export const notifications: Notification[] = [
  {
    id: "n-1",
    kind: "grade",
    title: "تم تصحيح واجبك",
    body: "حصلت على 9/10 في «واجب الأزمنة — Tenses». اضغط لرؤية الملاحظات.",
    timeLabel: "قبل ساعة",
    unread: true,
  },
  {
    id: "n-2",
    kind: "announcement",
    title: "درس جديد أُضيف",
    body: "أُضيف درس «تطبيقات المشتقة» إلى كورس التفاضل والتكامل.",
    timeLabel: "قبل 3 ساعات",
    unread: true,
  },
  {
    id: "n-3",
    kind: "reminder",
    title: "تذكير مذاكرة",
    body: "لديك جلسة «حل واجب الرياضيات» الساعة 7:30 مساءً.",
    timeLabel: "اليوم 3:00 م",
    unread: false,
  },
  {
    id: "n-4",
    kind: "system",
    title: "تم تفعيل اشتراكك",
    body: "اشتراكك الشهري فعّال الآن حتى 12 آب. استمتع بكل الكورسات!",
    timeLabel: "أمس",
    unread: false,
  },
];

// ── Support chat ─────────────────────────────────────────────────────────────
export const chat: ChatMessage[] = [
  { id: "cm-1", from: "support", text: "أهلاً بك في دعم دار الأعرجي 👋 كيف نقدر نساعدك؟", timeLabel: "10:02 ص" },
  { id: "cm-2", from: "me", text: "ما راح يشتغل عندي فيديو درس المشتقات", timeLabel: "10:03 ص" },
  { id: "cm-3", from: "support", text: "تمام، جرّب تحديث التطبيق وتأكد من الاتصال بالإنترنت. لو استمرت المشكلة نرسل لك حل خلال دقائق.", timeLabel: "10:04 ص" },
  { id: "cm-4", from: "me", text: "اشتغل الحين، شكراً!", timeLabel: "10:06 ص" },
];

// ── Lookups ──────────────────────────────────────────────────────────────────
export const getSubject = (id: Id) => subjects.find((s) => s.id === id);
export const getTeacher = (id: Id) => teachers.find((t) => t.id === id);
export const getCourse = (id: Id) => courses.find((c) => c.id === id);
export const getAssessment = (id: Id) => assessments.find((a) => a.id === id);

export function findLesson(lessonId: Id): { course: Course; module: Module; lesson: Lesson; index: number; flatIndex: number } | undefined {
  for (const course of courses) {
    let flat = 0;
    for (const module of course.modules) {
      for (let i = 0; i < module.lessons.length; i++) {
        if (module.lessons[i].id === lessonId) {
          return { course, module, lesson: module.lessons[i], index: i, flatIndex: flat };
        }
        flat++;
      }
    }
  }
  return undefined;
}

export const enrolledCourses = () => courses.filter((c) => c.entitled);

export function courseProgress(course: Course): number {
  const all = course.modules.flatMap((m) => m.lessons);
  if (!all.length) return 0;
  return Math.round(all.reduce((s, l) => s + l.progressPct, 0) / all.length);
}

export function continueLesson(): { course: Course; lesson: Lesson } | undefined {
  for (const course of enrolledCourses()) {
    for (const m of course.modules) {
      const l = m.lessons.find((x) => x.progressPct > 0 && x.progressPct < 100);
      if (l) return { course, lesson: l };
    }
  }
  const first = enrolledCourses()[0];
  return first ? { course: first, lesson: first.modules[0].lessons[0] } : undefined;
}

export const unreadCount = () => notifications.filter((n) => n.unread).length;

export function formatIQD(v: number): string {
  return v.toLocaleString("en-US") + " د.ع";
}

// ═════════════════════════════════════════════════════════════════════════════
// Phase 1 — E-commerce store (physical goods: booklets/ملازم, stationery, ...)
// Mirrors the site/ storefront: products, categories, cart, checkout, orders.
// ═════════════════════════════════════════════════════════════════════════════

export interface Category {
  id: Id;
  name: string;
  icon: string;
  gradient: string;
}

export interface Product {
  id: Id;
  name: string;
  categoryId: Id;
  teacherId?: Id;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviews: number;
  stock: number;
  gradient: string;
  description: string;
  featured?: boolean;
  isNew?: boolean;
}

export const categories: Category[] = [
  { id: "cat-mlz", name: "الملازم", icon: "BookMarked", gradient: "from-rose-500 to-brand-dark" },
  { id: "cat-book", name: "الكتب", icon: "Book", gradient: "from-indigo-500 to-indigo-700" },
  { id: "cat-stat", name: "القرطاسية", icon: "PenLine", gradient: "from-emerald-500 to-emerald-700" },
  { id: "cat-note", name: "الدفاتر", icon: "Notebook", gradient: "from-amber-500 to-orange-600" },
  { id: "cat-bag", name: "الحقائب", icon: "Backpack", gradient: "from-fuchsia-500 to-purple-700" },
  { id: "cat-tool", name: "الأدوات", icon: "Ruler", gradient: "from-teal-500 to-teal-700" },
];

export const products: Product[] = [
  {
    id: "pr-mlz-math",
    name: "ملزمة التفاضل والتكامل — السادس العلمي",
    categoryId: "cat-mlz",
    teacherId: "t-1",
    price: 8000,
    compareAtPrice: 10000,
    rating: 4.9,
    reviews: 214,
    stock: 40,
    gradient: "from-rose-500 to-brand-dark",
    description: "ملزمة شاملة لوحدة التفاضل والتكامل مع الأسئلة الوزارية وحلولها، طباعة ملونة وورق فاخر.",
    featured: true,
  },
  {
    id: "pr-mlz-eng",
    name: "ملزمة قواعد الإنجليزي Grammar",
    categoryId: "cat-mlz",
    teacherId: "t-4",
    price: 7000,
    compareAtPrice: 9000,
    rating: 4.9,
    reviews: 321,
    stock: 60,
    gradient: "from-amber-500 to-orange-600",
    description: "كل قواعد الإنجليزي للسادس مع تطبيقات وأمثلة، مرتبة وسهلة الحفظ.",
    featured: true,
  },
  {
    id: "pr-mlz-phys",
    name: "ملزمة الفيزياء — الميكانيك",
    categoryId: "cat-mlz",
    teacherId: "t-2",
    price: 8000,
    rating: 4.8,
    reviews: 152,
    stock: 25,
    gradient: "from-indigo-500 to-indigo-700",
    description: "شرح الميكانيك مع مسائل محلولة خطوة بخطوة.",
  },
  {
    id: "pr-book-quest",
    name: "كتاب الأسئلة الوزارية — رياضيات",
    categoryId: "cat-book",
    price: 12000,
    compareAtPrice: 15000,
    rating: 4.7,
    reviews: 96,
    stock: 15,
    gradient: "from-indigo-500 to-indigo-700",
    description: "مجموعة الأسئلة الوزارية للسنوات السابقة مع الحلول النموذجية.",
    featured: true,
  },
  {
    id: "pr-bag",
    name: "حقيبة مدرسية مقاومة للماء",
    categoryId: "cat-bag",
    price: 25000,
    compareAtPrice: 30000,
    rating: 4.6,
    reviews: 34,
    stock: 12,
    gradient: "from-fuchsia-500 to-purple-700",
    description: "حقيبة متينة بعدة جيوب، مناسبة للطلاب، بحمّالات مريحة.",
    isNew: true,
  },
  {
    id: "pr-note",
    name: "دفتر 200 ورقة (5 قطع)",
    categoryId: "cat-note",
    price: 6000,
    rating: 4.6,
    reviews: 48,
    stock: 100,
    gradient: "from-teal-500 to-teal-700",
    description: "مجموعة دفاتر بخطوط واضحة وغلاف متين.",
    isNew: true,
  },
  {
    id: "pr-pen",
    name: "أقلام جافة أزرق (12 قلم)",
    categoryId: "cat-stat",
    price: 4000,
    compareAtPrice: 5000,
    rating: 4.5,
    reviews: 63,
    stock: 200,
    gradient: "from-emerald-500 to-emerald-700",
    description: "أقلام سلسة الكتابة، عبوة اقتصادية.",
  },
  {
    id: "pr-geo",
    name: "مجموعة أدوات هندسية",
    categoryId: "cat-tool",
    price: 5000,
    rating: 4.4,
    reviews: 27,
    stock: 80,
    gradient: "from-teal-500 to-teal-700",
    description: "مسطرة، منقلة، فرجار وبركار في علبة واحدة.",
  },
  {
    id: "pr-mlz-chem",
    name: "ملزمة الكيمياء العضوية",
    categoryId: "cat-mlz",
    teacherId: "t-3",
    price: 8000,
    rating: 4.7,
    reviews: 81,
    stock: 30,
    gradient: "from-emerald-500 to-emerald-700",
    description: "سلاسل الكيمياء العضوية والتفاعلات المهمة للامتحان.",
  },
  {
    id: "pr-highlight",
    name: "أقلام تحديد ملونة (6 ألوان)",
    categoryId: "cat-stat",
    price: 3500,
    rating: 4.7,
    reviews: 41,
    stock: 150,
    gradient: "from-amber-500 to-orange-600",
    description: "ألوان زاهية لتظليل النقاط المهمة أثناء الدراسة.",
  },
];

// ── Delivery, coupons, addresses ─────────────────────────────────────────────
export const deliveryFee = 5000;
export const freeDeliveryOver = 50000;

export interface Coupon {
  code: string;
  type: "percent" | "fixed";
  value: number;
  label: string;
}
export const coupons: Coupon[] = [
  { code: "STUDENT10", type: "percent", value: 10, label: "خصم الطلاب 10%" },
  { code: "FREESHIP", type: "fixed", value: deliveryFee, label: "توصيل مجاني" },
];

export interface Address {
  id: Id;
  label: string;
  recipient: string;
  phone: string;
  province: string;
  area: string;
  details: string;
  isDefault?: boolean;
}
export const addresses: Address[] = [
  {
    id: "addr-1",
    label: "المنزل",
    recipient: "مصطفى العبيدي",
    phone: "0770 123 4567",
    province: "بغداد",
    area: "الكرخ — المنصور",
    details: "قرب جامع المنصور، عمارة 12، الطابق الثاني",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "المدرسة",
    recipient: "مصطفى العبيدي",
    phone: "0770 123 4567",
    province: "بغداد",
    area: "الكرخ — اليرموك",
    details: "إعدادية اليرموك للبنين",
  },
];

// ── Orders ───────────────────────────────────────────────────────────────────
export type OrderStatus = "pending" | "confirmed" | "shipping" | "delivered";
export const orderStatusLabel: Record<OrderStatus, string> = {
  pending: "قيد المراجعة",
  confirmed: "تم التأكيد",
  shipping: "قيد التوصيل",
  delivered: "تم التسليم",
};
export const orderStatusStep: Record<OrderStatus, number> = {
  pending: 0,
  confirmed: 1,
  shipping: 2,
  delivered: 3,
};

export interface OrderLine {
  productId: Id;
  qty: number;
}
export interface Order {
  id: Id;
  date: string;
  status: OrderStatus;
  lines: OrderLine[];
  total: number;
  addressId: Id;
}

export const orders: Order[] = [
  {
    id: "10432",
    date: "اليوم 4:20 م",
    status: "shipping",
    lines: [
      { productId: "pr-mlz-math", qty: 1 },
      { productId: "pr-pen", qty: 2 },
    ],
    total: 8000 + 2 * 4000 + deliveryFee,
    addressId: "addr-1",
  },
  {
    id: "10419",
    date: "قبل 3 أيام",
    status: "delivered",
    lines: [{ productId: "pr-bag", qty: 1 }],
    total: 25000 + deliveryFee,
    addressId: "addr-1",
  },
  {
    id: "10388",
    date: "الأسبوع الماضي",
    status: "delivered",
    lines: [
      { productId: "pr-mlz-eng", qty: 1 },
      { productId: "pr-note", qty: 1 },
    ],
    total: 7000 + 6000 + deliveryFee,
    addressId: "addr-2",
  },
];

// The cart the user already has when they open the app (demo).
export const initialCart: OrderLine[] = [
  { productId: "pr-mlz-math", qty: 1 },
  { productId: "pr-pen", qty: 1 },
];

// ── Store lookups ────────────────────────────────────────────────────────────
export const getProduct = (id: Id) => products.find((p) => p.id === id);
export const getCategory = (id: Id) => categories.find((c) => c.id === id);
export const getAddress = (id: Id) => addresses.find((a) => a.id === id);
export const getOrder = (id: Id) => orders.find((o) => o.id === id);

export function discountPct(p: Product): number {
  if (!p.compareAtPrice || p.compareAtPrice <= p.price) return 0;
  return Math.round((1 - p.price / p.compareAtPrice) * 100);
}
