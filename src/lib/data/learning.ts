// ─────────────────────────────────────────────────────────────────────────────
// Slice D — Learning core (learn hub, catalog, course page, player, access).
//
// Ports the shapes the Flutter app reads from the learning API onto the shared
// mock catalog (`@/lib/mock`). Everything here is derived deterministically —
// never from Math.random — so a lesson URL survives a reload.
// ─────────────────────────────────────────────────────────────────────────────

import {
  assessments as seedAssessments,
  courses as baseCourses,
  getStage,
  getSubject,
  getTeacher,
  surfaces,
  type Course,
  type Lesson,
  type Module,
} from "@/lib/mock";

/** The learner's recorded grade — `GET /course/public` defaults to it. */
export const LEARNER_STAGE_ID = "st-6s";

// ── Extra catalog rows (other grades) so the stage filter has something to lift ──
const fixedLessons = (prefix: string, items: [string, number, boolean][]): Lesson[] =>
  items.map(([title, durationMin, isFree], i) => ({
    id: `${prefix}-${i + 1}`,
    title,
    durationMin,
    isFree,
    progressPct: 0,
  }));

export const extraCourses: Course[] = [
  {
    id: "c-math-m3",
    title: "رياضيات الثالث المتوسط — الجبر",
    subjectId: "s-math",
    teacherId: "t-muammal",
    stageLabel: "الثالث المتوسط",
    priceIQD: 15000,
    rating: 4.8,
    students: 2140,
    description: "المعادلات والمتباينات وكثيرات الحدود بشرح مبسّط وتمارين محلولة لكل درس.",
    gradient: surfaces.brand,
    access: "coupon",
    accessCode: "MATH3M2025",
    entitled: false,
    featured: false,
    modules: [
      {
        id: "m-1",
        title: "المعادلات",
        lessons: fixedLessons("l-mm3-a", [
          ["المعادلات من الدرجة الأولى", 14, true],
          ["المعادلات من الدرجة الثانية", 19, false],
        ]),
      },
      {
        id: "m-2",
        title: "كثيرات الحدود",
        lessons: fixedLessons("l-mm3-b", [
          ["تحليل كثيرات الحدود", 17, false],
          ["القسمة الطويلة", 21, false],
        ]),
      },
    ],
  },
  {
    id: "c-phys-5s",
    title: "فيزياء الخامس العلمي — الكهربائية",
    subjectId: "s-phys",
    teacherId: "t-hussein",
    stageLabel: "الخامس العلمي",
    priceIQD: 20000,
    rating: 4.7,
    students: 1210,
    description: "الشحنة والمجال الكهربائي والمتسعات مع حل أسئلة الكتاب والأسئلة الوزارية.",
    gradient: surfaces.ember,
    access: "coupon",
    accessCode: "PHYS5S2025",
    entitled: false,
    featured: false,
    modules: [
      {
        id: "m-1",
        title: "الكهربائية الساكنة",
        lessons: fixedLessons("l-p5s-a", [
          ["الشحنة الكهربائية", 13, true],
          ["قانون كولوم", 18, false],
          ["المجال الكهربائي", 20, false],
        ]),
      },
    ],
  },
  {
    id: "c-ara-m3",
    title: "قواعد اللغة العربية — الثالث المتوسط",
    subjectId: "s-ara",
    teacherId: "t-samar",
    stageLabel: "الثالث المتوسط",
    priceIQD: 0,
    rating: 4.8,
    students: 3050,
    description: "الإعراب والجملة الاسمية والفعلية بأسلوب هادئ ومنظّم، مع تدريبات بعد كل درس.",
    gradient: surfaces.graphite,
    access: "free",
    entitled: false,
    featured: false,
    modules: [
      {
        id: "m-1",
        title: "الجملة الاسمية",
        lessons: fixedLessons("l-am3-a", [
          ["المبتدأ والخبر", 15, true],
          ["كان وأخواتها", 17, true],
        ]),
      },
    ],
  },
];

/** The whole course catalog this slice browses. */
export const allCourses: Course[] = [...baseCourses, ...extraCourses];

export const findCourse = (id: string) => allCourses.find((c) => c.id === id);

const courseStage: Record<string, string> = {
  "c-math-calc": "st-6s",
  "c-phys-mech": "st-6s",
  "c-chem-org": "st-6s",
  "c-eng-gram": "st-6s",
  "c-bio-cell": "st-6s",
  "c-math-m3": "st-m3",
  "c-phys-5s": "st-5s",
  "c-ara-m3": "st-m3",
};

export const courseStageId = (c: Course) => courseStage[c.id] ?? LEARNER_STAGE_ID;
export const courseStageName = (c: Course) => getStage(courseStageId(c))?.name ?? c.stageLabel;
export const teacherName = (c: Course) => getTeacher(c.teacherId)?.name ?? "";
export const subjectName = (c: Course) => getSubject(c.subjectId)?.name ?? "";

/** Access lasts this long after a card is redeemed (`durationDays`). */
export const courseDurationDays = (c: Course) => (c.access === "free" ? 0 : 365);

// ── Subject colour (the mock's `SubjectColor`) ──────────────────────────────────
// Tailwind needs literal class names, so each brand surface maps to its solid,
// tint and dot classes here — the single place a subject becomes a colour.
const subjectTone: Record<string, { solid: string; tint: string; dot: string; text: string }> = {
  [surfaces.blush]: { solid: "bg-brand-400", tint: "bg-brand-400/10", dot: "bg-brand-400", text: "text-brand-400" },
  [surfaces.brand]: { solid: "bg-brand-500", tint: "bg-brand-500/10", dot: "bg-brand-500", text: "text-brand" },
  [surfaces.ember]: { solid: "bg-brand-600", tint: "bg-brand-600/10", dot: "bg-brand-600", text: "text-brand-600" },
  [surfaces.maroon]: { solid: "bg-brand-700", tint: "bg-brand-700/10", dot: "bg-brand-700", text: "text-brand-700" },
  [surfaces.charcoal]: { solid: "bg-slate-500", tint: "bg-slate-500/10", dot: "bg-slate-500", text: "text-ink-soft" },
  [surfaces.graphite]: { solid: "bg-slate-400", tint: "bg-slate-400/10", dot: "bg-slate-400", text: "text-ink-soft" },
};
export const subjectToneOf = (gradient: string) => subjectTone[gradient] ?? subjectTone[surfaces.brand];

// ── Lessons ─────────────────────────────────────────────────────────────────────
export interface FlatLesson {
  course: Course;
  module: Module;
  moduleIndex: number;
  lesson: Lesson;
  /** Position across the whole course — the stable half of the lesson key. */
  flatIndex: number;
  key: string;
}

/** Stable lesson route id: `<courseId>~<flatIndex>`. */
export const lessonKey = (courseId: string, flatIndex: number) => `${courseId}~${flatIndex}`;

export function flatLessons(course: Course): FlatLesson[] {
  const out: FlatLesson[] = [];
  let flat = 0;
  course.modules.forEach((module, moduleIndex) => {
    module.lessons.forEach((lesson) => {
      out.push({ course, module, moduleIndex, lesson, flatIndex: flat, key: lessonKey(course.id, flat) });
      flat++;
    });
  });
  return out;
}

/** Resolves a `/lesson/[id]` param — the stable key, or a raw mock lesson id. */
export function resolveLesson(id: string): FlatLesson | undefined {
  const raw = decodeURIComponent(id);
  const sep = raw.lastIndexOf("~");
  if (sep > 0) {
    const course = findCourse(raw.slice(0, sep));
    const idx = Number(raw.slice(sep + 1));
    if (course) return flatLessons(course)[idx];
  }
  for (const course of allCourses) {
    const hit = flatLessons(course).find((f) => f.lesson.id === raw);
    if (hit) return hit;
  }
  return undefined;
}

/** What the course DTO says about a lesson beyond the shared mock fields. */
export function lessonMeta(f: FlatLesson) {
  const i = f.flatIndex;
  return {
    hasVideo: i % 4 !== 3,
    attachmentCount: i % 3 === 0 ? 2 : i % 3 === 1 ? 1 : 0,
    assessmentCount: lessonAssessments(f).length,
    description:
      i % 2 === 0
        ? `شرح «${f.lesson.title}» خطوة بخطوة مع أمثلة محلولة وتمارين قصيرة بعد كل فقرة.`
        : "",
  };
}

/** "{} دقيقة" — `DurationFormat.lesson`. */
export const formatLessonDuration = (minutes: number) => `${Math.max(1, Math.round(minutes))} دقيقة`;

/** `DurationFormat.course` — minutes under an hour, rounded hours above. */
export function formatCourseDuration(minutes: number) {
  if (minutes <= 0) return "0 دقيقة";
  if (minutes < 60) return `${Math.round(minutes)} دقيقة`;
  return `${Math.round(minutes / 60)} ساعة`;
}

export const courseMinutes = (c: Course) =>
  c.modules.flatMap((m) => m.lessons).reduce((s, l) => s + l.durationMin, 0);
export const lessonCount = (c: Course) => c.modules.reduce((s, m) => s + m.lessons.length, 0);

// ── Assessments on a lesson / course ───────────────────────────────────────────
export type SubmissionStatus = null | "draft" | "submitted" | "graded";

export interface LessonAssessmentRow {
  id: string;
  title: string;
  kind: "quiz" | "homework";
  questionCount: number;
  maxScore: number;
  status: SubmissionStatus;
  score?: number;
  locked: boolean;
  /** Group heading on the course page — a lesson title, a module, or the course. */
  heading: string;
}

const statusOf = (s: "open" | "submitted" | "graded"): SubmissionStatus =>
  s === "open" ? null : s;

/** Course-scoped work, anchored to a lesson by position (mock-only wiring). */
export function courseAssessmentRows(course: Course): (LessonAssessmentRow & { flatIndex: number })[] {
  const lessons = flatLessons(course);
  return seedAssessments
    .filter((a) => a.courseId === course.id)
    .map((a, i) => {
      const flatIndex = Math.min(lessons.length - 1, 2 + i * 2);
      const quiz = a.title.includes("اختبار");
      return {
        id: a.id,
        title: a.title,
        kind: quiz ? ("quiz" as const) : ("homework" as const),
        questionCount: a.questions.length,
        maxScore: a.maxScore,
        status: statusOf(a.status),
        score: a.grade?.score,
        locked: false,
        heading: lessons[flatIndex]?.lesson.title ?? "الدرس",
        flatIndex,
      };
    });
}

export const lessonAssessments = (f: FlatLesson) =>
  courseAssessmentRows(f.course).filter((r) => r.flatIndex === f.flatIndex);

// ── Course-page side sections (study plans · ministry papers) ──────────────────
export interface CourseStudyPlan {
  id: string;
  title: string;
  courseTitle: string;
  durationDays: number;
  sessionCount: number;
  stageName: string;
  following: boolean;
}

export function courseStudyPlans(course: Course): CourseStudyPlan[] {
  if (course.access === "free" && course.id !== "c-eng-gram") return [];
  if (!["c-math-calc", "c-phys-mech", "c-eng-gram"].includes(course.id)) return [];
  return [
    {
      id: `sp-${course.id}-30`,
      title: `خطة ${subjectName(course)} — 30 يوم قبل الوزاري`,
      courseTitle: course.title,
      durationDays: 30,
      sessionCount: 24,
      stageName: courseStageName(course),
      following: course.id === "c-math-calc",
    },
  ];
}

export interface CourseBankPaper {
  bankId: string;
  title: string;
  year: number;
  session: string;
  questionCount: number;
  hasPaperDocument: boolean;
  isFreePreview: boolean;
}

export function courseBankPapers(course: Course): CourseBankPaper[] {
  const map: Record<string, CourseBankPaper[]> = {
    "c-math-calc": [
      { bankId: "qb-math-calc", title: "أسئلة الرياضيات الوزارية 2024", year: 2024, session: "الدور الأول", questionCount: 12, hasPaperDocument: true, isFreePreview: true },
      { bankId: "qb-math-calc", title: "أسئلة الرياضيات الوزارية 2023", year: 2023, session: "الدور الثاني", questionCount: 10, hasPaperDocument: true, isFreePreview: false },
    ],
    "c-phys-mech": [
      { bankId: "qb-phys-mech", title: "أسئلة الفيزياء الوزارية 2024", year: 2024, session: "الدور الأول", questionCount: 9, hasPaperDocument: true, isFreePreview: false },
    ],
  };
  return map[course.id] ?? [];
}

// ── Subscription plans (`GET /subscription-plan/public-list`) ──────────────────
export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  durationDays: number;
  includesAllCourses: boolean;
  courseCount?: number;
  isFeatured: boolean;
}

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: "plan-6s-bundle",
    name: "حزمة السادس العلمي",
    description: "الرياضيات والفيزياء والكيمياء والأحياء — كل كورسات السادس العلمي بكرت واحد.",
    price: 60000,
    compareAtPrice: 90000,
    durationDays: 365,
    includesAllCourses: false,
    courseCount: 4,
    isFeatured: true,
  },
  {
    id: "plan-all",
    name: "الوصول الكامل",
    description: "كل كورسات دار الأعرجي لكل المراحل طوال السنة الدراسية.",
    price: 120000,
    durationDays: 365,
    includesAllCourses: true,
    isFeatured: false,
  },
  {
    id: "plan-term",
    name: "اشتراك الكورس الواحد",
    description: "",
    price: 25000,
    durationDays: 180,
    includesAllCourses: false,
    courseCount: 1,
    isFeatured: false,
  },
];

// ── My subscriptions (`GET /subscription/mine`) ────────────────────────────────
export type SubscriptionScope = "all" | "course" | "plan";
export type SubscriptionStatus = "active" | "expired" | "cancelled";

export interface MySubscription {
  id: string;
  title: string;
  scope: SubscriptionScope;
  status: SubscriptionStatus;
  /** yyyy/MM/dd — `AccessDate.format`. */
  startsAt: string;
  endsAt?: string;
  daysRemaining: number;
  courseIds: string[];
  code?: string;
}

/** The returning learner's history: one live card, one about to run out, one ended. */
export const seedSubscriptions: MySubscription[] = [
  {
    id: "sub-math",
    title: "التفاضل والتكامل — الفصل الأول",
    scope: "course",
    status: "active",
    startsAt: "2025/09/14",
    endsAt: "2026/09/14",
    daysRemaining: 276,
    courseIds: ["c-math-calc"],
    code: "MATH2025",
  },
  {
    id: "sub-eng-pack",
    title: "حزمة الإنجليزي — المراجعة المركزة",
    scope: "plan",
    status: "active",
    startsAt: "2025/12/16",
    endsAt: "2026/12/16",
    daysRemaining: 4,
    courseIds: [],
  },
  {
    id: "sub-old",
    title: "كورس الفيزياء — الفصل الثاني 2024",
    scope: "course",
    status: "expired",
    startsAt: "2024/02/01",
    endsAt: "2024/08/01",
    daysRemaining: 0,
    courseIds: [],
  },
];

// ── Cover QR payloads (`GET /course/resolve-qr`) ───────────────────────────────
export interface QrHit {
  courseId: string;
  ambiguous?: boolean;
}

/** Serials printed under the cover QR, plus the demo viewfinder's own read. */
export const qrPayloads: Record<string, QrHit> = {
  "DA-2025-MT-084213": { courseId: "c-math-calc" },
  "DA-2025-PH-031977": { courseId: "c-phys-mech" },
  "DA-2025-CH-060518": { courseId: "c-chem-org", ambiguous: true },
};

export const DEMO_QR = "DA-2025-MT-084213";

export function resolveQr(raw: string): QrHit | undefined {
  const needle = raw.trim().toUpperCase();
  return qrPayloads[needle];
}

// ── Coupon error copy (`couponRedemptionErrorMessage`) ─────────────────────────
export const couponErrors = {
  notFound: "ما لگينا هذا الكود. تأكد من الحروف والأرقام وحاول مرة ثانية.",
  alreadyUsed: "فعّلت هذا الكود من قبل على حسابك. شوف اشتراكاتك.",
  outsideScope:
    "هذا الكرت مو مال هذا الكورس. كل كرت يفتح المادة والصف المطبوعين على الملزمة اللي جاي وياها — كودك باقي سليم وتگدر تستخدمه بمكانه الصحيح.",
  unknown: "ما گدرنا نفعّل الكود هسه. جرّب مرة ثانية بعد شوية.",
};

/** One year from "today" in the mock's calendar. */
export const REDEEM_EXPIRES_AT = "2026/12/12";
export const TODAY = "2025/12/12";
