// ─────────────────────────────────────────────────────────────────────────────
// Mock data for the Phase 2 learner app. No backend — everything here is fake and
// Arabic-first, mirroring the domain in docs/phase2 (courses, lessons, subscriptions,
// assessments, schedule, announcements, chat). Teachers are catalog-only (ADR-0004).
// ─────────────────────────────────────────────────────────────────────────────

export type Id = string;

// ─────────────────────────────────────────────────────────────────────────────
// Brand surfaces — the ONLY gradients used for tiles, covers and banners.
// Tiles are told apart by depth on the brand ramp (plus the charcoal the print
// team uses for primary-school artwork), never by borrowing a foreign hue.
// ─────────────────────────────────────────────────────────────────────────────
export const surfaces = {
  /** Brightest — for lightweight / entry-level things. */
  blush: "from-brand-400 to-brand-600",
  /** The core identity red. */
  brand: "from-brand-500 to-brand-700",
  /** One step deeper — the workhorse for dense grids. */
  ember: "from-brand-600 to-brand-800",
  /** Deepest red, close to black. */
  maroon: "from-brand-700 to-brand-900",
  /** Charcoal, the identity's second colour. */
  charcoal: "from-slate-500 to-slate-700",
  /** Softer charcoal so two neutral tiles still separate. */
  graphite: "from-slate-400 to-slate-600",
} as const;

export interface Subject {
  id: Id;
  name: string;
  icon: string; // lucide icon name — fallback when the artwork is missing
  image: string; // branded subject tile (public/images/subjects)
  gradient: string; // tailwind gradient classes
}

/** A school year the catalog is organised by (ابتدائي · متوسط · إعدادي). */
export interface Stage {
  id: Id;
  name: string;
  level: "primary" | "middle" | "prep";
  image: string; // numbered tile (public/images/stages)
}

export interface Teacher {
  id: Id;
  slug: string;
  name: string;
  subjectId: Id;
  initial: string;
  /** "مدرس مادة الرياضيات" — as printed on the teacher banner. */
  title: string;
  bio: string;
  rating: number;
  students: number;
  /** Square portrait; falls back to the initial avatar when absent. */
  image?: string;
  /** Wide 16:5 banner used as the profile cover. */
  cover?: string;
  featured?: boolean;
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

/** How a course is accessed: free for all · unlocked by an access code. */
export type CourseAccess = "free" | "coupon";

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
  { id: "s-math", name: "الرياضيات", icon: "Sigma", image: "/images/subjects/math.png", gradient: surfaces.brand },
  { id: "s-phys", name: "الفيزياء", icon: "Atom", image: "/images/subjects/physics.png", gradient: surfaces.ember },
  { id: "s-chem", name: "الكيمياء", icon: "FlaskConical", image: "/images/subjects/chemistry.png", gradient: surfaces.charcoal },
  { id: "s-bio", name: "الأحياء", icon: "Leaf", image: "/images/subjects/biology.png", gradient: surfaces.maroon },
  { id: "s-eng", name: "الإنجليزي", icon: "Languages", image: "/images/subjects/english.png", gradient: surfaces.blush },
  { id: "s-ara", name: "العربي", icon: "BookText", image: "/images/subjects/arabic.png", gradient: surfaces.graphite },
  { id: "s-isl", name: "الإسلامية", icon: "BookOpen", image: "/images/subjects/islamic.png", gradient: surfaces.ember },
  { id: "s-geo", name: "الجغرافية", icon: "Compass", image: "/images/subjects/geography.png", gradient: surfaces.brand },
  { id: "s-comp", name: "الحاسوب", icon: "Laptop", image: "/images/subjects/computer.png", gradient: surfaces.charcoal },
];

// ── Educational stages ───────────────────────────────────────────────────────
export const stages: Stage[] = [
  { id: "st-p1", name: "الأول الابتدائي", level: "primary", image: "/images/stages/primary-1.png" },
  { id: "st-p2", name: "الثاني الابتدائي", level: "primary", image: "/images/stages/primary-2.png" },
  { id: "st-p3", name: "الثالث الابتدائي", level: "primary", image: "/images/stages/primary-3.png" },
  { id: "st-p4", name: "الرابع الابتدائي", level: "primary", image: "/images/stages/primary-4.png" },
  { id: "st-p5", name: "الخامس الابتدائي", level: "primary", image: "/images/stages/primary-5.png" },
  { id: "st-p6", name: "السادس الابتدائي", level: "primary", image: "/images/stages/primary-6.png" },
  { id: "st-m1", name: "الأول المتوسط", level: "middle", image: "/images/stages/middle-1.png" },
  { id: "st-m2", name: "الثاني المتوسط", level: "middle", image: "/images/stages/middle-2.png" },
  { id: "st-m3", name: "الثالث المتوسط", level: "middle", image: "/images/stages/middle-3.png" },
  { id: "st-4s", name: "الرابع العلمي", level: "prep", image: "/images/stages/prep-4-sci.png" },
  { id: "st-4l", name: "الرابع الأدبي", level: "prep", image: "/images/stages/prep-4-lit.png" },
  { id: "st-5s", name: "الخامس العلمي", level: "prep", image: "/images/stages/prep-5-sci.png" },
  { id: "st-5l", name: "الخامس الأدبي", level: "prep", image: "/images/stages/prep-5-lit.png" },
  { id: "st-6s", name: "السادس العلمي", level: "prep", image: "/images/stages/prep-6-sci.png" },
  { id: "st-6l", name: "السادس الأدبي", level: "prep", image: "/images/stages/prep-6-lit.png" },
];

export const stageLevels: { id: Stage["level"]; label: string }[] = [
  { id: "primary", label: "الابتدائية" },
  { id: "middle", label: "المتوسطة" },
  { id: "prep", label: "الإعدادية" },
];

// ── Teachers (catalog only — no login) ───────────────────────────────────────
export const teachers: Teacher[] = [
  {
    id: "t-muammal",
    slug: "muammal-mahdi",
    name: "أ. مؤمَّل مهدي",
    subjectId: "s-math",
    initial: "م",
    title: "مدرس مادة الرياضيات",
    bio: "صاحب سلسلة «الكنز الملكي» في الرياضيات — شرح باللهجة العراقية مع كل الوزاريات وأمثلة الكتاب.",
    rating: 4.9,
    students: 12400,
    image: "/images/teachers/muammal-mahdi.png",
    cover: "/images/teachers/muammal-mahdi-cover.png",
    featured: true,
  },
  {
    id: "t-khaled",
    slug: "khaled-waleed",
    name: "أ. خالد وليد",
    subjectId: "s-math",
    initial: "خ",
    title: "مدرس مادة الرياضيات",
    bio: "تبسيط التفاضل والتكامل خطوة بخطوة مع بنك أسئلة وزارية محلولة.",
    rating: 4.8,
    students: 9100,
    image: "/images/teachers/khaled-waleed.png",
    cover: "/images/teachers/khaled-waleed-cover.png",
    featured: true,
  },
  {
    id: "t-hussein",
    slug: "hussein-mohammed",
    name: "أ. حسين محمد",
    subjectId: "s-phys",
    initial: "ح",
    title: "مدرس مادة الفيزياء",
    bio: "صاحب ملزمة «كلاميات الفيزياء» للسادس العلمي — الفيزياء بأسلوب يخلّيها تنفهم من أول مرة.",
    rating: 4.9,
    students: 10800,
    image: "/images/teachers/hussein-mohammed.png",
    cover: "/images/teachers/hussein-mohammed-cover.png",
    featured: true,
  },
  {
    id: "t-yousif",
    slug: "yousif-alrubaie",
    name: "أ. يوسف الربيعي",
    subjectId: "s-chem",
    initial: "ي",
    title: "مدرس مادة الكيمياء",
    bio: "«أسرار الكيمياء» — الثرمودايناميك والاتزان الكيميائي والأيوني بشرح مركّز.",
    rating: 4.8,
    students: 8600,
    image: "/images/teachers/yousif-alrubaie.png",
    cover: "/images/teachers/yousif-alrubaie-cover.png",
    featured: true,
  },
  {
    id: "t-haidar",
    slug: "haidar-abbas",
    name: "أ. حيدر عباس",
    subjectId: "s-chem",
    initial: "ح",
    title: "مدرس مادة الكيمياء",
    bio: "كيمياء السادس العلمي بالكامل مع تجارب مصوّرة وأسئلة نهاية كل فصل.",
    rating: 4.7,
    students: 6900,
    image: "/images/teachers/haidar-abbas.png",
    cover: "/images/teachers/haidar-abbas-cover.png",
  },
  {
    id: "t-sajjad",
    slug: "sajjad-albakhati",
    name: "أ. سجاد البخاتي",
    subjectId: "s-chem",
    initial: "س",
    title: "مدرس مادة الكيمياء",
    bio: "مراجعات مكثفة قبل الامتحان الوزاري مع ملخصات معادلات جاهزة للحفظ.",
    rating: 4.7,
    students: 5400,
    image: "/images/teachers/sajjad-albakhati.png",
    cover: "/images/teachers/sajjad-albakhati-cover.png",
  },
  {
    id: "t-qusay",
    slug: "qusay-almaliki",
    name: "أ. قصي المالكي",
    subjectId: "s-chem",
    initial: "ق",
    title: "مدرس مادة الكيمياء",
    bio: "الكيمياء العضوية والمجاميع الفعّالة بطريقة تربط الدرس بالتطبيق.",
    rating: 4.6,
    students: 4700,
    image: "/images/teachers/qusay-almaliki.png",
    cover: "/images/teachers/qusay-almaliki-cover.png",
  },
  {
    id: "t-maher",
    slug: "maher-nayef",
    name: "أ. ماهر نايف",
    subjectId: "s-bio",
    initial: "م",
    title: "مدرس مادة الأحياء",
    bio: "أكثر من 25 سنة بتدريس الأحياء — مخططات واضحة وتلخيص لكل فصل.",
    rating: 4.9,
    students: 11200,
    image: "/images/teachers/maher-nayef.png",
    cover: "/images/teachers/maher-nayef-cover.png",
    featured: true,
  },
  {
    id: "t-aljaf",
    slug: "ahmed-aljaf",
    name: "أ. أحمد الجاف",
    subjectId: "s-bio",
    initial: "أ",
    title: "مدرس مادة الأحياء",
    bio: "أحياء المتوسطة والإعدادية بأسلوب حديث وصور تشريحية عالية الدقة.",
    rating: 4.8,
    students: 9800,
    image: "/images/teachers/ahmed-aljaf.png",
    cover: "/images/teachers/ahmed-aljaf-cover.png",
    featured: true,
  },
  {
    id: "t-hassan",
    slug: "hassan-falah",
    name: "أ. حسن فلاح",
    subjectId: "s-bio",
    initial: "ح",
    title: "مدرس مادة الأحياء",
    bio: "الوراثة والانقسام الخلوي بخرائط ذهنية تسهّل الحفظ.",
    rating: 4.7,
    students: 5200,
    image: "/images/teachers/hassan-falah.png",
    cover: "/images/teachers/hassan-falah-cover.png",
  },
  {
    id: "t-obaidi",
    slug: "mohammed-alobaidi",
    name: "أ. محمد العبيدي",
    subjectId: "s-eng",
    initial: "م",
    title: "مدرس اللغة الإنكليزية",
    bio: "صاحب «المنقذ في اللغة الإنكليزية» — القواعد والترجمة والأدب بوحدة واحدة.",
    rating: 4.9,
    students: 14300,
    image: "/images/teachers/mohammed-alobaidi.png",
    cover: "/images/teachers/mohammed-alobaidi-cover.png",
    featured: true,
  },
  {
    id: "t-nadawi",
    slug: "ahmed-alnadawi",
    name: "أ. أحمد النداوي",
    subjectId: "s-eng",
    initial: "أ",
    title: "مدرس اللغة الإنكليزية",
    bio: "«بوصلة التفوق» — إنكليزي من الصفر لحد الوزاري مع تدريبات يومية.",
    rating: 4.8,
    students: 7600,
    image: "/images/teachers/ahmed-alnadawi.png",
    cover: "/images/teachers/ahmed-alnadawi-cover.png",
  },
  {
    id: "t-aqeel",
    slug: "aqeel-alzubaidi",
    name: "أ. عقيل الزُبيدي",
    subjectId: "s-ara",
    initial: "ع",
    title: "مدرس اللغة العربية",
    bio: "الأستاذ الأقدم — «أستاذنا» بالقواعد و«الإنشاء» الإصدار الذهبي الأشهر بالعراق.",
    rating: 4.9,
    students: 13100,
    image: "/images/teachers/aqeel-alzubaidi.png",
    cover: "/images/teachers/aqeel-alzubaidi-cover.png",
    featured: true,
  },
  {
    id: "t-samar",
    slug: "samar-ali-ahmed",
    name: "أ. سمر علي أحمد",
    subjectId: "s-ara",
    initial: "س",
    title: "مدرّسة اللغة العربية",
    bio: "قواعد وأدب وإملاء وإنشاء للمرحلة المتوسطة والإعدادية بشرح هادئ ومنظّم.",
    rating: 4.8,
    students: 6300,
    cover: "/images/teachers/samar-ali-cover.png",
  },
];

// ── Courses ──────────────────────────────────────────────────────────────────
// Deterministic ids: module evaluation order is identical on server and client,
// so a counter keeps reloaded /lesson/<id> URLs valid (Math.random() did not).
let lessonSeq = 0;
const lessons = (
  items: [string, number, boolean, number][]
): Lesson[] =>
  items.map(([title, dur, free, prog], i) => ({
    id: `l-${++lessonSeq}-${i}`,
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
    teacherId: "t-muammal",
    stageLabel: "السادس الإعدادي — علمي",
    priceIQD: 25000,
    rating: 4.9,
    students: 1840,
    description:
      "شرح كامل لوحدة التفاضل والتكامل مع حل الأسئلة الوزارية وتمارين مكثفة قبل الامتحان.",
    gradient: surfaces.brand,
    access: "coupon",
    accessCode: "MATH2025",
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
    teacherId: "t-hussein",
    stageLabel: "السادس الإعدادي — علمي",
    priceIQD: 25000,
    rating: 4.8,
    students: 1520,
    description:
      "أساسيات الميكانيك: الحركة الخطية، قوانين نيوتن، الشغل والطاقة، مع أمثلة محلولة.",
    gradient: surfaces.ember,
    access: "coupon",
    accessCode: "PHYS2025",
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
    teacherId: "t-yousif",
    stageLabel: "السادس الإعدادي — علمي",
    priceIQD: 20000,
    rating: 4.7,
    students: 980,
    description: "سلاسل الكيمياء العضوية، المجاميع الفعالة، والتفاعلات المهمة للامتحان الوزاري.",
    gradient: surfaces.charcoal,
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
    teacherId: "t-obaidi",
    stageLabel: "السادس الإعدادي — أدبي/علمي",
    priceIQD: 0,
    rating: 4.9,
    students: 2310,
    description: "كل قواعد الإنجليزي المطلوبة للسادس مع تطبيقات على أسئلة الامتحان.",
    gradient: surfaces.blush,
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
    teacherId: "t-maher",
    stageLabel: "السادس الإعدادي — علمي",
    priceIQD: 20000,
    rating: 4.6,
    students: 760,
    description: "تركيب الخلية، الانقسام، وأساسيات الوراثة بشرح مبسّط ومخططات واضحة.",
    gradient: surfaces.maroon,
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

// ─────────────────────────────────────────────────────────────────────────────
// Original-copy QR + access codes
//
// Every printed copy carries a QR on the cover (proves it is an original) and a
// scratch code inside (unlocks the matching courses). Scanning the QR only
// identifies the copy; the code is what the learner types in.
// ─────────────────────────────────────────────────────────────────────────────

/** What the QR on a cover resolves to. */
export interface OriginalCopy {
  /** Printed under the QR — the anti-counterfeit serial. */
  serial: string;
  title: string;
  stageLabel: string;
  teacherId?: Id;
  productId?: Id;
  /** Print run, as it appears on the back cover. */
  editionLabel: string;
}

/** The scratch code inside an original copy. One code → one or more courses. */
export interface AccessCode {
  code: string;
  label: string;
  courseIds: Id[];
}

export const originalCopies: OriginalCopy[] = [
  {
    serial: "DA-2025-MT-084213",
    title: "ملزمة التفاضل والتكامل — السادس العلمي",
    stageLabel: "السادس الإعدادي — علمي",
    teacherId: "t-muammal",
    editionLabel: "الطبعة الخامسة — 2025",
  },
  {
    serial: "DA-2025-PH-031977",
    title: "ملزمة الفيزياء — الميكانيك",
    stageLabel: "السادس الإعدادي — علمي",
    teacherId: "t-hussein",
    editionLabel: "الطبعة الثالثة — 2025",
  },
  {
    serial: "DA-2025-CH-060518",
    title: "ملزمة الكيمياء العضوية",
    stageLabel: "السادس الإعدادي — علمي",
    teacherId: "t-yousif",
    editionLabel: "الطبعة الثانية — 2025",
  },
];

/**
 * Single-course codes come straight off the courses themselves, so there is one
 * source of truth; the bundle below is the code printed in the combined pack.
 */
export const accessCodes: AccessCode[] = [
  ...courses
    .filter((c) => c.accessCode)
    .map<AccessCode>((c) => ({ code: c.accessCode!, label: c.title, courseIds: [c.id] })),
  {
    code: "ARAJI2025",
    label: "حزمة السادس العلمي — النسخة الأصلية",
    courseIds: ["c-math-calc", "c-phys-mech", "c-chem-org", "c-bio-cell"],
  },
];

/** Codes are printed in caps; typing is forgiving about case and spaces. */
export const findAccessCode = (raw: string): AccessCode | undefined => {
  const needle = raw.trim().replace(/\s+/g, "").toUpperCase();
  return needle ? accessCodes.find((a) => a.code === needle) : undefined;
};

export const getOriginalCopy = (serial: string) => originalCopies.find((c) => c.serial === serial);

// ─────────────────────────────────────────────────────────────────────────────
// Ministry exam question bank — بنك الأسئلة الوزارية
//
// Each course ships with past ministry papers in two shapes: questions the app
// renders (with a model answer the learner reveals) and the scanned PDFs.
// ─────────────────────────────────────────────────────────────────────────────

export interface BankQuestion {
  id: Id;
  /** "2024" — the exam year. */
  year: string;
  /** "الدور الأول" / "الدور الثاني" / "التمهيدي". */
  session: string;
  text: string;
  /** Revealed on demand — نموذج الإجابة الوزاري. */
  answer: string;
  marks: number;
}

export interface BankPdf {
  id: Id;
  title: string;
  year: string;
  pages: number;
  sizeLabel: string;
}

export interface QuestionBank {
  id: Id;
  courseId: Id;
  description: string;
  questions: BankQuestion[];
  pdfs: BankPdf[];
}

const bankQuestions = (
  courseKey: string,
  rows: [year: string, session: string, text: string, answer: string, marks: number][]
): BankQuestion[] =>
  rows.map(([year, session, text, answer, marks], i) => ({
    id: `q-${courseKey}-${i + 1}`,
    year,
    session,
    text,
    answer,
    marks,
  }));

const bankPdfs = (courseKey: string, rows: [title: string, year: string, pages: number, size: string][]): BankPdf[] =>
  rows.map(([title, year, pages, sizeLabel], i) => ({ id: `pdf-${courseKey}-${i + 1}`, title, year, pages, sizeLabel }));

export const questionBanks: QuestionBank[] = [
  {
    id: "qb-math-calc",
    courseId: "c-math-calc",
    description: "أسئلة الوزارة في التفاضل والتكامل من 2019 لحد 2024، مع نموذج الإجابة لكل سؤال.",
    questions: bankQuestions("math", [
      ["2024", "الدور الأول", "جد النهاية: lim (x→2) (x² − 4) / (x − 2).", "بتحليل البسط: (x−2)(x+2)/(x−2) = x+2، وبالتعويض x=2 تكون النهاية = 4.", 6],
      ["2024", "الدور الثاني", "إذا كانت f(x) = 3x³ − 5x + 7، فجد f′(x) ثم f′(1).", "f′(x) = 9x² − 5، وبالتعويض x=1 ينتج f′(1) = 4.", 6],
      ["2023", "الدور الأول", "جد معادلة المماس لمنحني y = x² عند النقطة (3، 9).", "الميل = y′ = 2x = 6 عند x=3، فتكون المعادلة y − 9 = 6(x − 3) أي y = 6x − 9.", 8],
      ["2023", "الدور الثاني", "احسب ∫ (4x³ − 2x) dx.", "= x⁴ − x² + c.", 5],
      ["2022", "الدور الأول", "جد مساحة المنطقة المحصورة بين المنحني y = x² والمستقيم y = 4.", "المساحة = ∫ من −2 إلى 2 لـ (4 − x²) dx = 32/3 وحدة مربعة.", 10],
      ["2022", "التمهيدي", "بيّن اتصال الدالة f(x) = (x² − 9)/(x − 3) عند x = 3.", "الدالة غير معرّفة عند x=3 فهي منفصلة انفصالاً قابلاً للإزالة، ونهايتها عند x→3 تساوي 6.", 7],
    ]),
    pdfs: bankPdfs("math", [
      ["الأسئلة الوزارية — الرياضيات 2024", "2024", 14, "2.4 MB"],
      ["الأسئلة الوزارية — الرياضيات 2023", "2023", 12, "2.1 MB"],
      ["ملزمة الحلول النموذجية 2019—2024", "أرشيف", 46, "8.7 MB"],
    ]),
  },
  {
    id: "qb-phys-mech",
    courseId: "c-phys-mech",
    description: "أسئلة الميكانيك الوزارية مرتّبة حسب السنة، مع الحلول خطوة بخطوة.",
    questions: bankQuestions("phys", [
      ["2024", "الدور الأول", "جسم كتلته 5 kg يتحرك بتسارع 3 m/s². جد القوة المحصلة المؤثرة فيه.", "F = m·a = 5 × 3 = 15 نيوتن.", 5],
      ["2024", "الدور الثاني", "سيارة تنطلق من السكون وتصل إلى 20 m/s خلال 8 ثوانٍ. جد التسارع والمسافة المقطوعة.", "a = (20 − 0)/8 = 2.5 m/s²، والمسافة = ½·a·t² = ½ × 2.5 × 64 = 80 متر.", 8],
      ["2023", "الدور الأول", "اذكر قانون نيوتن الثالث مع مثال من الحياة اليومية.", "لكل فعل رد فعل مساوٍ له بالمقدار ومضاد له بالاتجاه — مثل اندفاع القارب للخلف عند دفع الماء بالمجداف.", 6],
      ["2023", "التمهيدي", "احسب الشغل المبذول لرفع جسم كتلته 10 kg مسافة 3 m عمودياً (g = 10 m/s²).", "W = m·g·h = 10 × 10 × 3 = 300 جول.", 6],
      ["2022", "الدور الأول", "ما معامل الاحتكاك السكوني إذا كانت قوة الاحتكاك 20 N والقوة العمودية 50 N؟", "μ = f/N = 20/50 = 0.4 وهو مقدار بلا وحدات.", 5],
    ]),
    pdfs: bankPdfs("phys", [
      ["الأسئلة الوزارية — الفيزياء 2024", "2024", 11, "1.9 MB"],
      ["الأسئلة الوزارية — الفيزياء 2023", "2023", 10, "1.7 MB"],
    ]),
  },
  {
    id: "qb-chem-org",
    courseId: "c-chem-org",
    description: "أسئلة الكيمياء العضوية الوزارية مع نماذج الإجابة والملفات الممسوحة.",
    questions: bankQuestions("chem", [
      ["2024", "الدور الأول", "اكتب الصيغة البنائية للبروبان وبيّن نوع الأواصر فيه.", "CH₃—CH₂—CH₃، وكل أواصره أحادية (سيكما) بين الكاربون والهيدروجين والكاربون.", 6],
      ["2024", "الدور الثاني", "علّل: الألكينات أنشط كيميائياً من الألكانات.", "لاحتوائها على آصرة ثنائية غنية بالإلكترونات تجعلها عرضة لتفاعلات الإضافة، بينما الألكانات مشبعة وتفاعلاتها إحلالية بطيئة.", 7],
      ["2023", "الدور الأول", "ما ناتج تفاعل الإيثين مع الهيدروجين بوجود عامل مساعد؟", "ينتج الإيثان C₂H₆ عبر تفاعل إضافة (هدرجة) بوجود النيكل أو البلاتين.", 5],
      ["2022", "الدور الأول", "سمِّ المركب: CH₃—CH(CH₃)—CH₂—CH₃.", "2-مثيل بيوتان.", 5],
    ]),
    pdfs: bankPdfs("chem", [
      ["الأسئلة الوزارية — الكيمياء 2024", "2024", 9, "1.6 MB"],
      ["مجموعة أسئلة المجاميع الفعالة", "أرشيف", 22, "4.2 MB"],
    ]),
  },
  {
    id: "qb-bio-cell",
    courseId: "c-bio-cell",
    description: "أسئلة الأحياء الوزارية في الخلية والوراثة مع المخططات.",
    questions: bankQuestions("bio", [
      ["2024", "الدور الأول", "قارن بين الانقسام المتساوي والانقسام المنصف من حيث عدد الخلايا الناتجة وعدد الكروموسومات.", "المتساوي: خليتان بعدد كروموسومات مماثل للأم (2n). المنصف: أربع خلايا بنصف العدد (n).", 8],
      ["2023", "الدور الأول", "ما وظيفة الميتوكوندريا في الخلية؟", "مركز التنفس الخلوي وإنتاج الطاقة على شكل ATP.", 5],
      ["2023", "الدور الثاني", "إذا تزاوج نبات طويل نقي (TT) مع قصير (tt)، فما الطراز الشكلي للجيل الأول؟", "جميع أفراد الجيل الأول طويلة وطرازها الوراثي Tt.", 6],
    ]),
    pdfs: bankPdfs("bio", [["الأسئلة الوزارية — الأحياء 2024", "2024", 10, "1.8 MB"]]),
  },
  {
    id: "qb-eng-gram",
    courseId: "c-eng-gram",
    description: "Ministry English papers with model answers — grammar sections only.",
    questions: bankQuestions("eng", [
      ["2024", "الدور الأول", "Rewrite: “He has lived here since 2010.” — Ask a question about the underlined part (since 2010).", "How long has he lived here?", 5],
      ["2024", "الدور الثاني", "Choose the correct form: If it (rain) tomorrow, we will stay home.", "rains — الشرط من النوع الأول: If + present simple, will + infinitive.", 4],
      ["2023", "الدور الأول", "Change into the passive: “They built the bridge in 1998.”", "The bridge was built in 1998.", 5],
    ]),
    pdfs: bankPdfs("eng", [["Ministry English Papers 2022—2024", "أرشيف", 28, "5.1 MB"]]),
  },
];

export const getQuestionBank = (id: Id) => questionBanks.find((b) => b.id === id);
export const bankOfCourse = (courseId: Id) => questionBanks.find((b) => b.courseId === courseId);
/** Years present in a bank, newest first — drives the filter chips. */
export const bankYears = (bank: QuestionBank) =>
  Array.from(new Set(bank.questions.map((q) => q.year))).sort((a, b) => b.localeCompare(a));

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

/** Day options offered when creating a study session. */
export const scheduleDays = [
  "اليوم",
  "غداً",
  "السبت",
  "الأحد",
  "الاثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
];

/** "17:30" → "5:30 م" (the format the seeded sessions use). */
export function formatTimeLabel(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h < 12 ? "ص" : "م";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** "5:30 م" → 1050 — used to order sessions within a day. */
export function timeToMinutes(label: string): number {
  const match = label.match(/(\d{1,2}):(\d{2})\s*(ص|م)?/);
  if (!match) return 0;
  let h = Number(match[1]);
  const m = Number(match[2]);
  if (match[3] === "م" && h < 12) h += 12;
  if (match[3] === "ص" && h === 12) h = 0;
  return h * 60 + m;
}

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
export const getStage = (id: Id) => stages.find((s) => s.id === id);
export const getTeacher = (id: Id) => teachers.find((t) => t.id === id);
export const getTeacherBySlug = (slug: string) => teachers.find((t) => t.slug === slug);
export const getCourse = (id: Id) => courses.find((c) => c.id === id);
export const getAssessment = (id: Id) => assessments.find((a) => a.id === id);

/** Subjects that at least one teacher in the catalog covers. */
export const taughtSubjects = () => subjects.filter((s) => teachers.some((t) => t.subjectId === s.id));

export const teachersOfSubject = (subjectId: Id) => teachers.filter((t) => t.subjectId === subjectId);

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
  /** Cover artwork; falls back to the gradient + category icon when absent. */
  image?: string;
  featured?: boolean;
  isNew?: boolean;
}

export const categories: Category[] = [
  { id: "cat-mlz", name: "الملازم", icon: "BookMarked", gradient: surfaces.brand },
  { id: "cat-book", name: "الكتب", icon: "Book", gradient: surfaces.ember },
  { id: "cat-stat", name: "القرطاسية", icon: "PenLine", gradient: surfaces.charcoal },
  { id: "cat-note", name: "الدفاتر", icon: "Notebook", gradient: surfaces.blush },
  { id: "cat-bag", name: "الحقائب", icon: "Backpack", gradient: surfaces.maroon },
  { id: "cat-tool", name: "الأدوات", icon: "Ruler", gradient: surfaces.graphite },
];

export const products: Product[] = [
  // ── Booklets (ملازم) — real Dar Al-Aaraji covers ──────────────────────────
  {
    id: "pr-math-kanz",
    name: "الكنز الملكي في الرياضيات — الثالث المتوسط",
    categoryId: "cat-mlz",
    teacherId: "t-muammal",
    price: 14000,
    compareAtPrice: 16000,
    rating: 4.9,
    reviews: 214,
    stock: 40,
    gradient: surfaces.brand,
    image: "/images/products/math-kanz-m3.png",
    description:
      "الجزء الأول من سلسلة «الكنز الملكي» — شرح باللهجة العراقية لكل الوزاريات والأثرائيات وأمثلة الكتاب.",
    featured: true,
  },
  {
    id: "pr-phys-kalamiyat",
    name: "كلاميات الفيزياء — السادس العلمي",
    categoryId: "cat-mlz",
    teacherId: "t-hussein",
    price: 15000,
    rating: 4.9,
    reviews: 176,
    stock: 32,
    gradient: surfaces.ember,
    image: "/images/products/physics-kalamiyat.png",
    description: "الفيزياء الكلامية كاملة للسادس العلمي — العلمي حصراً، بشرح مبسّط ومخططات ملوّنة.",
    featured: true,
  },
  {
    id: "pr-chem-asrar",
    name: "أسرار الكيمياء — الجزء الأول",
    categoryId: "cat-mlz",
    teacherId: "t-yousif",
    price: 13000,
    compareAtPrice: 15000,
    rating: 4.8,
    reviews: 132,
    stock: 28,
    gradient: surfaces.charcoal,
    image: "/images/products/chem-asrar.png",
    description: "الثرموداينمك، الاتزان الكيميائي والاتزان الأيوني للسادس العلمي مع مسائل محلولة.",
    featured: true,
  },
  {
    id: "pr-chem-haidar",
    name: "الكيمياء — السادس العلمي (الجزء الأول)",
    categoryId: "cat-mlz",
    teacherId: "t-haidar",
    price: 12000,
    rating: 4.7,
    reviews: 88,
    stock: 24,
    gradient: surfaces.maroon,
    image: "/images/products/chem-haidar.png",
    description: "كيمياء السادس العلمي بالكامل مع تلخيص المعادلات وأسئلة نهاية كل فصل.",
  },
  {
    id: "pr-bio-maher",
    name: "الأحياء — السادس العلمي (الجزء الأول)",
    categoryId: "cat-mlz",
    teacherId: "t-maher",
    price: 14000,
    rating: 4.9,
    reviews: 241,
    stock: 35,
    gradient: surfaces.brand,
    image: "/images/products/bio-maher.png",
    description: "تركيب الخلية والانقسام والوراثة بمخططات واضحة وتلخيص لكل فصل.",
    featured: true,
  },
  {
    id: "pr-bio-aljaf",
    name: "الأحياء BIO — الثالث المتوسط",
    categoryId: "cat-mlz",
    teacherId: "t-aljaf",
    price: 10000,
    rating: 4.8,
    reviews: 154,
    stock: 45,
    gradient: surfaces.ember,
    image: "/images/products/bio-aljaf-m3.png",
    description: "أحياء الثالث المتوسط بإصدار 2027 — صور تشريحية عالية الدقة وأسئلة وزارية.",
    isNew: true,
  },
  {
    id: "pr-bio-mutammima",
    name: "المتممة في الأحياء — السادس العلمي",
    categoryId: "cat-mlz",
    price: 12000,
    rating: 4.7,
    reviews: 73,
    stock: 20,
    gradient: surfaces.charcoal,
    image: "/images/products/bio-mutammima.png",
    description: "ملزمة مكمّلة تجمع الأسئلة الوزارية والأثرائية بالأحياء مع حلول نموذجية.",
  },
  {
    id: "pr-eng-munqidh",
    name: "المنقذ في اللغة الإنكليزية — Part One",
    categoryId: "cat-mlz",
    teacherId: "t-obaidi",
    price: 13000,
    compareAtPrice: 15000,
    rating: 4.9,
    reviews: 402,
    stock: 60,
    gradient: surfaces.blush,
    image: "/images/products/eng-almunqidh.png",
    description: "Unit 1–4 مع الأدب والقواعد والترجمة للصف السادس، أشهر ملزمة إنكليزي بالعراق.",
    featured: true,
  },
  {
    id: "pr-eng-100",
    name: "ملزمة اللغة الإنكليزية 100 — الأقوى",
    categoryId: "cat-mlz",
    price: 11000,
    rating: 4.7,
    reviews: 118,
    stock: 50,
    gradient: surfaces.ember,
    image: "/images/products/eng-100.png",
    description: "شرح القواعد والترجمة بأسلوب مركّز مع تدريبات مكثفة على نمط الأسئلة الوزارية.",
  },
  {
    id: "pr-eng-bawsala",
    name: "بوصلة التفوق في اللغة الإنكليزية",
    categoryId: "cat-mlz",
    teacherId: "t-nadawi",
    price: 12000,
    rating: 4.8,
    reviews: 96,
    stock: 38,
    gradient: surfaces.maroon,
    image: "/images/products/eng-bawsala.png",
    description: "إنكليزي من الصفر لحد الوزاري — قواعد، مفردات، وتدريبات يومية.",
    isNew: true,
  },
  {
    id: "pr-ara-ustathuna",
    name: "أستاذنا في قواعد اللغة العربية",
    categoryId: "cat-mlz",
    teacherId: "t-aqeel",
    price: 15000,
    rating: 4.9,
    reviews: 288,
    stock: 42,
    gradient: surfaces.brand,
    image: "/images/products/arabic-ustathuna.png",
    description: "قواعد اللغة العربية للسادس الإعدادي بفرعيه — إعراب مفصّل وأسئلة وزارية محلولة.",
    featured: true,
  },
  {
    id: "pr-ara-insha",
    name: "الإنشاء — الإصدار الذهبي",
    categoryId: "cat-book",
    teacherId: "t-aqeel",
    price: 9000,
    rating: 4.9,
    reviews: 331,
    stock: 70,
    gradient: surfaces.graphite,
    image: "/images/products/arabic-insha.png",
    description: "تحسين الأداء في التعبير والإنشاء لكل الصفوف من الأول لحد السادس الإعدادي.",
  },
  {
    id: "pr-ara-samar",
    name: "اللغة العربية — الثالث المتوسط (الجزء الأول)",
    categoryId: "cat-mlz",
    teacherId: "t-samar",
    price: 11000,
    rating: 4.8,
    reviews: 124,
    stock: 44,
    gradient: surfaces.ember,
    image: "/images/products/arabic-samar-m3.png",
    description: "قواعد وأدب وإملاء وإنشاء للثالث المتوسط، مرتّبة ومختصرة.",
  },
  {
    id: "pr-ara-adab",
    name: "الأدب والنصوص — السادس الإعدادي",
    categoryId: "cat-mlz",
    teacherId: "t-samar",
    price: 12000,
    rating: 4.8,
    reviews: 107,
    stock: 30,
    gradient: surfaces.charcoal,
    image: "/images/products/arabic-adab-samar.png",
    description: "نصوص الأدب مشروحة بيت بيت مع أهم الأسئلة المتوقعة.",
  },
  {
    id: "pr-ara-taj",
    name: "التاج في قواعد اللغة العربية",
    categoryId: "cat-book",
    price: 12000,
    rating: 4.7,
    reviews: 84,
    stock: 26,
    gradient: surfaces.maroon,
    image: "/images/products/arabic-altaj.png",
    description: "مرجع القواعد الكامل بأسلوب مبسّط وجداول تلخيص جاهزة للمراجعة.",
  },
  {
    id: "pr-isl",
    name: "التربية الإسلامية — السادس الإعدادي",
    categoryId: "cat-mlz",
    price: 9000,
    rating: 4.8,
    reviews: 141,
    stock: 55,
    gradient: surfaces.blush,
    image: "/images/products/islamic-khalid.png",
    description: "للسادس الإعدادي بفرعيه العلمي والأدبي — ملخّص وافٍ مع أسئلة الفصول.",
  },

  // ── School supplies (no cover art — gradient + icon) ──────────────────────
  {
    id: "pr-bag",
    name: "حقيبة مدرسية مقاومة للماء",
    categoryId: "cat-bag",
    price: 25000,
    compareAtPrice: 30000,
    rating: 4.6,
    reviews: 34,
    stock: 12,
    gradient: surfaces.maroon,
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
    gradient: surfaces.blush,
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
    gradient: surfaces.charcoal,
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
    gradient: surfaces.graphite,
    description: "مسطرة، منقلة، فرجار وبركار في علبة واحدة.",
  },
  {
    id: "pr-highlight",
    name: "أقلام تحديد ملونة (6 ألوان)",
    categoryId: "cat-stat",
    price: 3500,
    rating: 4.7,
    reviews: 41,
    stock: 150,
    gradient: surfaces.ember,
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
      { productId: "pr-math-kanz", qty: 1 },
      { productId: "pr-pen", qty: 2 },
    ],
    total: 14000 + 2 * 4000 + deliveryFee,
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
      { productId: "pr-eng-munqidh", qty: 1 },
      { productId: "pr-note", qty: 1 },
    ],
    total: 13000 + 6000 + deliveryFee,
    addressId: "addr-2",
  },
];

// The cart the user already has when they open the app (demo).
export const initialCart: OrderLine[] = [
  { productId: "pr-math-kanz", qty: 1 },
  { productId: "pr-pen", qty: 1 },
];

// ── Store lookups ────────────────────────────────────────────────────────────
export const getProduct = (id: Id) => products.find((p) => p.id === id);
export const productsOfTeacher = (teacherId: Id) => products.filter((p) => p.teacherId === teacherId);
export const getCategory = (id: Id) => categories.find((c) => c.id === id);
export const getAddress = (id: Id) => addresses.find((a) => a.id === id);
export const getOrder = (id: Id) => orders.find((o) => o.id === id);

export function discountPct(p: Product): number {
  if (!p.compareAtPrice || p.compareAtPrice <= p.price) return 0;
  return Math.round((1 - p.price / p.compareAtPrice) * 100);
}

// ── Agents (وكلاء الأعرجي) ───────────────────────────────────────────────────
// Mirrors the storefront agent directory (AgentListDto / AgentPublicDto):
// contact channels, province/city, an optional map pin, and main/featured flags.
export interface Agent {
  id: Id;
  slug: string;
  name: string;
  agentCode: string;
  phone: string;
  secondaryPhone?: string;
  whatsApp?: string;
  province: string;
  /** Baghdad only — الكرخ / الرصافة. */
  side?: string;
  area: string;
  addressLine?: string;
  landmark?: string;
  workingHours?: string;
  latitude: number | null;
  longitude: number | null;
  /** Main distributor for its province. */
  isMain: boolean;
  isFeatured: boolean;
}

const defaultHours = "السبت – الخميس: 9:00 ص – 8:00 م\nالجمعة: عطلة";

export const agents: Agent[] = [
  {
    id: "ag-1",
    slug: "aljawhara-mansour",
    name: "مكتبة الجوهرة",
    agentCode: "AG-BGD-001",
    phone: "07710515251",
    secondaryPhone: "07901112233",
    whatsApp: "9647710515251",
    province: "بغداد",
    side: "الكرخ",
    area: "المنصور",
    addressLine: "شارع الأميرات، مقابل جامع المنصور",
    landmark: "قرب صيدلية المنصور",
    workingHours: defaultHours,
    latitude: 33.319367,
    longitude: 44.338705,
    isMain: true,
    isFeatured: true,
  },
  {
    id: "ag-2",
    slug: "like-amel",
    name: "مكتبة لايك",
    agentCode: "AG-BGD-002",
    phone: "07727629888",
    whatsApp: "9647727629888",
    province: "بغداد",
    side: "الكرخ",
    area: "حي العامل",
    addressLine: "الشارع الرئيسي، حي العامل",
    workingHours: defaultHours,
    latitude: 33.281873,
    longitude: 44.32625,
    isMain: true,
    isFeatured: false,
  },
  {
    id: "ag-3",
    slug: "amjad-omar-mahmoudiya",
    name: "مكتبة أمجد وعمر",
    agentCode: "AG-BGD-003",
    phone: "07818695644",
    province: "بغداد",
    side: "الكرخ",
    area: "المحمودية — ناحية الرشيد",
    workingHours: defaultHours,
    latitude: 33.121449,
    longitude: 44.378854,
    isMain: false,
    isFeatured: false,
  },
  {
    id: "ag-4",
    slug: "kashkool-husseiniya",
    name: "مكتبة كشكول",
    agentCode: "AG-BGD-011",
    phone: "07709664677",
    whatsApp: "9647709664677",
    province: "بغداد",
    side: "الرصافة",
    area: "الحسينية",
    addressLine: "شارع السوق الكبير",
    workingHours: defaultHours,
    latitude: 33.54151,
    longitude: 44.400743,
    isMain: true,
    isFeatured: true,
  },
  {
    id: "ag-5",
    slug: "altafawuq-zafaraniya",
    name: "مكتبة التفوق",
    agentCode: "AG-BGD-012",
    phone: "07716192017",
    province: "بغداد",
    side: "الرصافة",
    area: "الزعفرانية",
    landmark: "قرب مجمع الزعفرانية التجاري",
    workingHours: defaultHours,
    latitude: 33.267395,
    longitude: 44.481053,
    isMain: false,
    isFeatured: false,
  },
  {
    id: "ag-6",
    slug: "almazeed-ashar",
    name: "مكتبة المزيد",
    agentCode: "AG-BSR-001",
    phone: "07728468480",
    whatsApp: "9647728468480",
    province: "البصرة",
    area: "العشار — أم البروم",
    addressLine: "شارع الكويت، أم البروم",
    workingHours: defaultHours,
    latitude: 30.518248,
    longitude: 47.833842,
    isMain: true,
    isFeatured: true,
  },
  {
    id: "ag-7",
    slug: "aljuthoor-junaina",
    name: "مكتبة الجذور",
    agentCode: "AG-BSR-002",
    phone: "07702687911",
    province: "البصرة",
    area: "الجنينة",
    workingHours: defaultHours,
    latitude: 30.542737,
    longitude: 47.796111,
    isMain: false,
    isFeatured: false,
  },
  {
    id: "ag-8",
    slug: "altaj-hilla",
    name: "مكتبة التاج",
    agentCode: "AG-BBL-001",
    phone: "07802767474",
    whatsApp: "9647802767474",
    province: "بابل",
    area: "الحلة — شارع 40",
    addressLine: "شارع 40، قرب تقاطع الثورة",
    workingHours: defaultHours,
    latitude: 32.489563,
    longitude: 44.431833,
    isMain: true,
    isFeatured: false,
  },
  {
    id: "ag-9",
    slug: "alqabas-karbala",
    name: "مكتبة القبس",
    agentCode: "AG-KRB-001",
    phone: "07801004015",
    province: "كربلاء",
    area: "حي الموظفين",
    workingHours: defaultHours,
    latitude: 32.605301,
    longitude: 44.011129,
    isMain: true,
    isFeatured: false,
  },
  {
    id: "ag-10",
    slug: "alnarjis-najaf",
    name: "مكتبة النرجس",
    agentCode: "AG-NJF-001",
    phone: "07804444777",
    whatsApp: "9647804444777",
    province: "النجف",
    area: "حي الحسين",
    landmark: "مقابل ثانوية الحسين للبنين",
    workingHours: defaultHours,
    latitude: 32.003995,
    longitude: 44.33597,
    isMain: true,
    isFeatured: true,
  },
  {
    id: "ag-11",
    slug: "alridwan-baquba",
    name: "مكتبة الرضوان",
    agentCode: "AG-DYL-001",
    phone: "07731030555",
    province: "ديالى",
    area: "بعقوبة",
    workingHours: defaultHours,
    latitude: 33.746805,
    longitude: 44.625705,
    isMain: true,
    isFeatured: false,
  },
  {
    id: "ag-12",
    slug: "haitham-ramadi",
    name: "مكتبة هيثم أبو مصطفى",
    agentCode: "AG-ANB-001",
    phone: "07714009221",
    province: "الأنبار",
    area: "الرمادي",
    addressLine: "شارع الجمهورية",
    workingHours: defaultHours,
    latitude: 33.420216,
    longitude: 43.314743,
    isMain: true,
    isFeatured: false,
  },
  {
    id: "ag-13",
    slug: "mulazamti-mosul",
    name: "مكتبة ملزمتي",
    agentCode: "AG-NNW-001",
    phone: "07740864133",
    whatsApp: "9647740864133",
    province: "الموصل",
    area: "المجموعة الثقافية",
    workingHours: defaultHours,
    latitude: 36.301448,
    longitude: 43.192814,
    isMain: true,
    isFeatured: false,
  },
  {
    id: "ag-14",
    slug: "osama-kirkuk",
    name: "مكتبة أسامة",
    agentCode: "AG-KRK-001",
    phone: "07701306054",
    province: "كركوك",
    area: "شارع التربية",
    workingHours: defaultHours,
    latitude: 35.468499,
    longitude: 44.386308,
    isMain: true,
    isFeatured: false,
  },
  {
    id: "ag-15",
    slug: "alghadeer-nasiriyah",
    name: "مكتبة الغدير",
    agentCode: "AG-DHQ-001",
    phone: "07832303772",
    province: "ذي قار",
    area: "الناصرية — شارع الحبوبي",
    workingHours: defaultHours,
    latitude: 31.052462,
    longitude: 46.256975,
    isMain: true,
    isFeatured: false,
  },
  {
    id: "ag-16",
    slug: "alnabaha-amarah",
    name: "مكتبة النباهة",
    agentCode: "AG-MYS-001",
    phone: "07716854026",
    province: "ميسان",
    area: "سوق النصر",
    workingHours: defaultHours,
    latitude: null,
    longitude: null,
    isMain: false,
    isFeatured: false,
  },
  {
    id: "ag-17",
    slug: "bartok-erbil",
    name: "مكتبة بارتوك",
    agentCode: "AG-ERB-001",
    phone: "07724073648",
    province: "أربيل",
    area: "داخل معهد بارتوك",
    latitude: null,
    longitude: null,
    isMain: false,
    isFeatured: false,
  },
];

export const agentProvinces = Array.from(new Set(agents.map((a) => a.province)));

export const getAgentBySlug = (slug: string) => agents.find((a) => a.slug === slug);

/** "بغداد — الكرخ — المنصور" */
export const agentLocationLine = (a: Agent) => [a.province, a.side, a.area].filter(Boolean).join(" — ");

export const whatsAppLink = (a: Agent) => (a.whatsApp ? `https://wa.me/${a.whatsApp.replace(/\D/g, "")}` : undefined);

export const mapsLink = (a: Agent) =>
  a.latitude != null && a.longitude != null
    ? `https://www.google.com/maps?q=${a.latitude},${a.longitude}`
    : undefined;

/** Great-circle distance in km (Haversine) — used to sort by "الأقرب إليّ". */
export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ── Home hero banners ────────────────────────────────────────────────────────
export interface Banner {
  id: Id;
  title: string;
  body: string;
  cta: string;
  href: string;
  icon: string;
  gradient: string;
  /** Artwork behind the slide; the gradient shows through as a scrim. */
  image?: string;
  /** object-position for the artwork, so the subject stays in frame. */
  focus?: string;
}

export const banners: Banner[] = [
  {
    id: "bn-inqath",
    title: "أنقاذ من دار الأعرجي",
    body: "كل ما يحتاجه الطالب بمكان واحد — توصيل لكل المحافظات",
    cta: "اطلب هسّه",
    href: "/store",
    icon: "Truck",
    gradient: surfaces.brand,
    image: "/images/banners/inqath-delivery.png",
    focus: "50% 50%",
  },
  {
    id: "bn-sale",
    title: "ملازم دار الأعرجي",
    body: "طريقك لبداية أفضل ومستقبل أجمل",
    cta: "تسوّق الآن",
    href: "/store",
    icon: "Tag",
    gradient: surfaces.brand,
    image: "/images/banners/tareeqak.jpg",
    focus: "50% 50%",
  },
  {
    id: "bn-releases",
    title: "أحدث الإصدارات",
    body: "ملازم 2027 من نخبة مدرسي العراق",
    cta: "شوف الجديد",
    href: "/store",
    icon: "GraduationCap",
    gradient: surfaces.maroon,
    image: "/images/banners/latest-releases.jpg",
    focus: "30% 50%",
  },
  {
    id: "bn-1985",
    title: "من 1985 لليوم",
    body: "أكثر من 35 عاماً من الخبرة والعطاء",
    cta: "تعرّف علينا",
    href: "/agents",
    icon: "Store",
    gradient: surfaces.charcoal,
    image: "/images/banners/since-1985.png",
    focus: "20% 50%",
  },
  {
    id: "bn-agents",
    title: "وكلاء الأعرجي",
    body: `${agents.length}+ وكيل معتمد بكل المحافظات`,
    cta: "شوف الوكلاء",
    href: "/agents",
    icon: "Store",
    gradient: surfaces.ember,
  },
  {
    id: "bn-delivery",
    title: "توصيل مجاني",
    body: `لكل طلب فوق ${formatIQD(freeDeliveryOver)} داخل بغداد`,
    cta: "اطلب هسّه",
    href: "/store",
    icon: "Truck",
    gradient: surfaces.graphite,
  },
];
