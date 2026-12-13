// ─────────────────────────────────────────────────────────────────────────────
// Slice E — assessments, ministry question banks, study plans & the study
// schedule. Ported from the Flutter app (lib/features/learning/{assessments,
// question_banks,study_plans}), which is the source of truth for every shape,
// state and string here. All data is fake.
// ─────────────────────────────────────────────────────────────────────────────

import { getCourse, subjects } from "@/lib/mock";

// ── Shared labels (ar.json, verbatim) ────────────────────────────────────────

/** `minutes_count` / `hours_count` — StudyLabels.minutes. */
export function minutesLabel(total: number): string {
  if (total <= 0) return "0 دقيقة";
  if (total < 60) return `${total} دقيقة`;
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  return rest === 0 ? `${hours} ساعة` : `${hours} ساعة ${rest} دقيقة`;
}

/** StudyLabels.reminderOffset. */
export function reminderLabel(minutesBefore: number | null): string {
  if (minutesBefore === null) return "بدون تذكير";
  if (minutesBefore === 0) return "في وقت الجلسة";
  return `قبل ${minutesLabel(minutesBefore)}`;
}

/** Scores print `17`, not `17.0` — formatScore in assessment_status_badge.dart. */
export function formatScore(v: number): string {
  if (Number.isInteger(v)) return String(v);
  return v.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

// ═════════════════════════════════════════════════════════════════════════════
// Assessments
// ═════════════════════════════════════════════════════════════════════════════

/** AssessmentKind — homework (photos, human-marked) or quiz (MCQ, auto-scored). */
export type AssessmentKind = "homework" | "quiz";
/** SubmissionStatus; null = never opened (the "مطلوب" badge). */
export type SubmissionStatus = "draft" | "submitted" | "graded";

export interface QuizOption {
  id: string;
  text: string;
}

export interface AssessmentQuestion {
  id: string;
  /** Authored text — maths arrives as inline formulas. */
  text: string;
  maxScore: number;
  /** Empty for homework: the answer arrives as photographs. */
  options: QuizOption[];
  /** Quiz only — never sent to the learner, used by the fake scorer. */
  correctOptionId?: string;
  /** A worksheet attached to the question — an image or a PDF. */
  attachment?: { kind: "image" | "pdf"; docId: string };
}

export interface StudyAssessment {
  id: string;
  kind: AssessmentKind;
  title: string;
  description?: string;
  courseId: string;
  totalMaxScore: number;
  /** null = no pass mark at all (not a pass mark of zero). */
  passScore: number | null;
  questions: AssessmentQuestion[];
  status: SubmissionStatus;
  /** `relativeTimeLabel(activityAt)` — when the submission last moved. */
  activityLabel: string;
  /** Homework already attached / handed in. */
  photoCount: number;
  /** Present once graded. */
  result?: {
    score: number;
    isAutoGraded: boolean;
    comment?: string;
    /** Quiz only: questionId → the option the learner picked. */
    selections?: Record<string, string>;
  };
}

const opts = (...texts: string[]): QuizOption[] => texts.map((text, i) => ({ id: `o${i + 1}`, text }));

export const studyAssessments: StudyAssessment[] = [
  {
    id: "as-limits-quiz",
    kind: "quiz",
    title: "اختبار قصير — النهايات والاتصال",
    description: "أربعة أسئلة اختيار من متعدد. النتيجة تظهر مباشرة بعد التسليم.",
    courseId: "c-math-calc",
    totalMaxScore: 20,
    passScore: 10,
    status: "draft",
    activityLabel: "قبل 2 ساعة",
    photoCount: 0,
    questions: [
      { id: "q1", text: "قيمة lim (x→2) (x² − 4)/(x − 2) تساوي:", maxScore: 5, options: opts("0", "2", "4", "غير موجودة"), correctOptionId: "o3" },
      { id: "q2", text: "إذا كانت f(x) = 3x² فإن f′(x) =", maxScore: 5, options: opts("3x", "6x", "6x²", "x³"), correctOptionId: "o2" },
      { id: "q3", text: "الدالة f(x) = (x² − 9)/(x − 3) عند x = 3 تكون:", maxScore: 5, options: opts("متصلة", "منفصلة انفصالاً قابلاً للإزالة", "غير معرّفة ونهايتها غير موجودة", "متصلة من اليمين فقط"), correctOptionId: "o2" },
      { id: "q4", text: "ميل المماس لمنحني y = x² عند x = 3 هو:", maxScore: 5, options: opts("3", "6", "9", "2"), correctOptionId: "o2" },
    ],
  },
  {
    id: "as-deriv-hw",
    kind: "homework",
    title: "واجب المشتقات — قواعد الاشتقاق",
    description: "حل الأسئلة على الورق بخط واضح، ثم صوّر كل صفحة وأرفقها.",
    courseId: "c-math-calc",
    totalMaxScore: 20,
    passScore: 12,
    status: "draft",
    activityLabel: "قبل 1 يوم",
    photoCount: 0,
    questions: [
      { id: "q1", text: "أوجد مشتقة الدالة f(x) = 3x² − 5x + 2", maxScore: 6, options: [] },
      { id: "q2", text: "أثبت أن مشتقة sin(x) هي cos(x) باستخدام تعريف المشتقة.", maxScore: 8, options: [], attachment: { kind: "image", docId: "ws-deriv-graph" } },
      { id: "q3", text: "حل تمارين ورقة العمل المرفقة (من 1 إلى 4).", maxScore: 6, options: [], attachment: { kind: "pdf", docId: "ws-deriv-sheet" } },
    ],
  },
  {
    id: "as-newton-hw",
    kind: "homework",
    title: "واجب قوانين نيوتن",
    courseId: "c-phys-mech",
    totalMaxScore: 15,
    passScore: null,
    status: "submitted",
    activityLabel: "قبل 5 ساعة",
    photoCount: 2,
    questions: [
      { id: "q1", text: "جسم كتلته 5 kg يتحرك بتسارع 3 m/s². جد القوة المحصلة المؤثرة فيه.", maxScore: 5, options: [] },
      { id: "q2", text: "اذكر قانون نيوتن الثالث مع مثال من الحياة اليومية.", maxScore: 10, options: [] },
    ],
  },
  {
    id: "as-tenses-quiz",
    kind: "quiz",
    title: "Tenses — اختبار الأزمنة",
    courseId: "c-eng-gram",
    totalMaxScore: 10,
    passScore: 6,
    status: "graded",
    activityLabel: "قبل 2 يوم",
    photoCount: 0,
    questions: [
      { id: "q1", text: "She ___ to school every day.", maxScore: 2.5, options: opts("go", "goes", "is go", "went"), correctOptionId: "o2" },
      { id: "q2", text: "They ___ football when it started to rain.", maxScore: 2.5, options: opts("played", "were playing", "are playing", "play"), correctOptionId: "o2" },
      { id: "q3", text: "I ___ here since 2020.", maxScore: 2.5, options: opts("live", "lived", "have lived", "am living"), correctOptionId: "o3" },
      { id: "q4", text: "By next year, he ___ his degree.", maxScore: 2.5, options: opts("will finish", "will have finished", "finishes", "finished"), correctOptionId: "o2" },
    ],
    result: { score: 7.5, isAutoGraded: true, selections: { q1: "o2", q2: "o2", q3: "o1", q4: "o2" } },
  },
  {
    id: "as-tenses-hw",
    kind: "homework",
    title: "واجب الأزمنة — Tenses",
    courseId: "c-eng-gram",
    totalMaxScore: 10,
    passScore: 5,
    status: "graded",
    activityLabel: "قبل 3 يوم",
    photoCount: 1,
    questions: [{ id: "q1", text: "Rewrite the sentences using the present perfect.", maxScore: 10, options: [] }],
    result: { score: 9, isAutoGraded: false, comment: "ممتاز، انتبه فقط لاستخدام الـ present perfect في السؤال الثالث." },
  },
  {
    id: "as-org-quiz",
    kind: "quiz",
    title: "اختبار الهيدروكاربونات",
    courseId: "c-chem-org",
    totalMaxScore: 9,
    passScore: 6,
    status: "graded",
    activityLabel: "قبل 6 يوم",
    photoCount: 0,
    questions: [
      { id: "q1", text: "الصيغة العامة للألكانات هي:", maxScore: 3, options: opts("CₙH₂ₙ", "CₙH₂ₙ₊₂", "CₙH₂ₙ₋₂", "CₙHₙ"), correctOptionId: "o2" },
      { id: "q2", text: "ناتج هدرجة الإيثين هو:", maxScore: 3, options: opts("الإيثان", "الإيثاين", "الميثان", "البروبان"), correctOptionId: "o1" },
      { id: "q3", text: "اسم المركب CH₃—CH(CH₃)—CH₂—CH₃ هو:", maxScore: 3, options: opts("بنتان", "2-مثيل بيوتان", "3-مثيل بيوتان", "بيوتان"), correctOptionId: "o2" },
    ],
    result: { score: 3, isAutoGraded: true, selections: { q1: "o1", q2: "o1", q3: "o3" } },
  },
];

/** Ids other screens still link with (the shared mock's `assessments`). */
const assessmentAliases: Record<string, string> = { "a-1": "as-deriv-hw", "a-2": "as-limits-quiz", "a-3": "as-tenses-hw" };
export const getStudyAssessment = (id: string) => {
  const key = assessmentAliases[id] ?? id;
  return studyAssessments.find((a) => a.id === key);
};

export interface AnswerResult {
  questionId: string;
  questionText: string;
  maxScore: number;
  selectedOptionText?: string;
  correctOptionText?: string;
  isCorrect: boolean;
  awardedScore: number;
}

/** Scores a quiz the way the submit call would. */
export function scoreQuiz(a: StudyAssessment, selections: Record<string, string>): { score: number; answers: AnswerResult[] } {
  let score = 0;
  const answers = a.questions.map((q) => {
    const picked = q.options.find((o) => o.id === selections[q.id]);
    const correct = q.options.find((o) => o.id === q.correctOptionId);
    const isCorrect = !!picked && picked.id === q.correctOptionId;
    const awardedScore = isCorrect ? q.maxScore : 0;
    score += awardedScore;
    return {
      questionId: q.id,
      questionText: q.text,
      maxScore: q.maxScore,
      selectedOptionText: picked?.text,
      correctOptionText: correct?.text,
      isCorrect,
      awardedScore,
    };
  });
  return { score, answers };
}

/** `?a=q1:o2,q2:o1` — how the take screen hands a scored quiz to the result. */
export const encodeSelections = (s: Record<string, string>) =>
  Object.entries(s)
    .map(([q, o]) => `${q}:${o}`)
    .join(",");
export const decodeSelections = (raw: string | null): Record<string, string> | null => {
  if (!raw) return null;
  const out: Record<string, string> = {};
  for (const pair of raw.split(",")) {
    const [q, o] = pair.split(":");
    if (q && o) out[q] = o;
  }
  return out;
};

export const courseTitle = (courseId?: string) => (courseId ? getCourse(courseId)?.title : undefined);

// ═════════════════════════════════════════════════════════════════════════════
// Ministry question banks — one paper per (subject, year, session)
// ═════════════════════════════════════════════════════════════════════════════

/** ExamSession — `exam_session_*`. */
export type ExamSession = "first" | "second" | "third";
export const examSessionLabel: Record<ExamSession, string> = {
  first: "الدور الأول",
  second: "الدور الثاني",
  third: "الدور الثالث",
};
export const examSessions: ExamSession[] = ["first", "second", "third"];

export interface BankQuestion {
  /** As printed on the paper ("1", "2-أ"); may be empty. */
  number: string;
  text: string;
  marks?: number;
  modelAnswer?: string;
  /** Doc ids of figures that belong to the question. */
  diagrams?: string[];
}

export interface BankPaper {
  slug: string;
  title: string;
  description?: string;
  subjectId: string;
  subjectName: string;
  stageName: string;
  year: number;
  session: ExamSession;
  isFreePreview: boolean;
  /** Courses the paper opens with. Accessible if free or any is entitled. */
  linkedCourseIds: string[];
  hasPaperDocument: boolean;
  hasAnswerKeyDocument: boolean;
  /** Server-localized refusal, rendered verbatim when present. */
  denyReason?: string;
  questions: BankQuestion[];
}

/** The learner's own grade — the default the `all_stages` chip widens. */
export const LEARNER_STAGE = "السادس العلمي";

const subj = (id: string) => subjects.find((s) => s.id === id)?.name ?? "";

export const bankPapers: BankPaper[] = [
  {
    slug: "math-6s-2024-1",
    title: "أسئلة الرياضيات الوزارية 2024 — الدور الأول",
    description: "الأسئلة كاملة مع نموذج الإجابة الوزاري لكل سؤال.",
    subjectId: "s-math",
    subjectName: subj("s-math"),
    stageName: LEARNER_STAGE,
    year: 2024,
    session: "first",
    isFreePreview: false,
    linkedCourseIds: ["c-math-calc"],
    hasPaperDocument: true,
    hasAnswerKeyDocument: true,
    questions: [
      { number: "1-أ", text: "جد النهاية: lim (x→2) (x² − 4)/(x − 2).", marks: 6, modelAnswer: "بتحليل البسط: (x−2)(x+2)/(x−2) = x+2، وبالتعويض x=2 تكون النهاية = 4." },
      { number: "1-ب", text: "إذا كانت f(x) = 3x³ − 5x + 7، فجد f′(x) ثم f′(1).", marks: 6, modelAnswer: "f′(x) = 9x² − 5، وبالتعويض x=1 ينتج f′(1) = 4." },
      { number: "2", text: "جد معادلة المماس لمنحني y = x² عند النقطة (3، 9) مستعيناً بالشكل.", marks: 8, modelAnswer: "الميل = y′ = 2x = 6 عند x=3، فتكون المعادلة y − 9 = 6(x − 3) أي y = 6x − 9.", diagrams: ["fig-tangent"] },
      { number: "3", text: "جد مساحة المنطقة المحصورة بين المنحني y = x² والمستقيم y = 4.", marks: 10, modelAnswer: "المساحة = ∫ من −2 إلى 2 لـ (4 − x²) dx = 32/3 وحدة مربعة." },
    ],
  },
  {
    slug: "math-6s-2024-2",
    title: "أسئلة الرياضيات الوزارية 2024 — الدور الثاني",
    subjectId: "s-math",
    subjectName: subj("s-math"),
    stageName: LEARNER_STAGE,
    year: 2024,
    session: "second",
    isFreePreview: true,
    linkedCourseIds: ["c-math-calc"],
    hasPaperDocument: true,
    hasAnswerKeyDocument: false,
    questions: [
      { number: "1", text: "احسب ∫ (4x³ − 2x) dx.", marks: 5, modelAnswer: "= x⁴ − x² + c." },
      { number: "2", text: "بيّن اتصال الدالة f(x) = (x² − 9)/(x − 3) عند x = 3.", marks: 7, modelAnswer: "الدالة غير معرّفة عند x=3 فهي منفصلة انفصالاً قابلاً للإزالة، ونهايتها عند x→3 تساوي 6." },
      { number: "", text: "سؤال إثرائي: ناقش تقعّر المنحني y = x³ − 3x.", marks: undefined, modelAnswer: "y″ = 6x، مقعّر للأسفل عندما x < 0 وللأعلى عندما x > 0، ونقطة الانقلاب (0، 0)." },
    ],
  },
  {
    slug: "math-6s-2023-1",
    title: "أسئلة الرياضيات الوزارية 2023 — الدور الأول",
    subjectId: "s-math",
    subjectName: subj("s-math"),
    stageName: LEARNER_STAGE,
    year: 2023,
    session: "first",
    isFreePreview: false,
    linkedCourseIds: ["c-math-calc"],
    hasPaperDocument: true,
    hasAnswerKeyDocument: true,
    questions: [],
  },
  {
    slug: "phys-6s-2024-1",
    title: "أسئلة الفيزياء الوزارية 2024 — الدور الأول",
    description: "أسئلة الميكانيك مع الحلول خطوة بخطوة.",
    subjectId: "s-phys",
    subjectName: subj("s-phys"),
    stageName: LEARNER_STAGE,
    year: 2024,
    session: "first",
    isFreePreview: false,
    linkedCourseIds: ["c-phys-mech"],
    hasPaperDocument: true,
    hasAnswerKeyDocument: true,
    questions: [
      { number: "1", text: "جسم كتلته 5 kg يتحرك بتسارع 3 m/s². جد القوة المحصلة المؤثرة فيه.", marks: 5, modelAnswer: "F = m·a = 5 × 3 = 15 نيوتن." },
      { number: "2", text: "سيارة تنطلق من السكون وتصل إلى 20 m/s خلال 8 ثوانٍ. جد التسارع والمسافة المقطوعة.", marks: 8, modelAnswer: "a = 20/8 = 2.5 m/s²، والمسافة = ½·a·t² = 80 متر." },
    ],
  },
  {
    slug: "phys-6s-2023-3",
    title: "أسئلة الفيزياء الوزارية 2023 — الدور الثالث",
    subjectId: "s-phys",
    subjectName: subj("s-phys"),
    stageName: LEARNER_STAGE,
    year: 2023,
    session: "third",
    isFreePreview: false,
    linkedCourseIds: ["c-phys-mech"],
    hasPaperDocument: false,
    hasAnswerKeyDocument: false,
    denyReason: "أكمل الفصل الأول من كورس الميكانيك حتى ينفتح هذا البنك.",
    questions: [
      { number: "1", text: "احسب الشغل المبذول لرفع جسم كتلته 10 kg مسافة 3 m عمودياً (g = 10 m/s²).", marks: 6, modelAnswer: "W = m·g·h = 300 جول." },
    ],
  },
  {
    slug: "chem-6s-2024-1",
    title: "أسئلة الكيمياء الوزارية 2024 — الدور الأول",
    subjectId: "s-chem",
    subjectName: subj("s-chem"),
    stageName: LEARNER_STAGE,
    year: 2024,
    session: "first",
    isFreePreview: false,
    linkedCourseIds: ["c-chem-org"],
    hasPaperDocument: true,
    hasAnswerKeyDocument: false,
    questions: [
      { number: "1", text: "اكتب الصيغة البنائية للبروبان وبيّن نوع الأواصر فيه.", marks: 6, modelAnswer: "CH₃—CH₂—CH₃، وكل أواصره أحادية (سيكما)." },
      { number: "2", text: "علّل: الألكينات أنشط كيميائياً من الألكانات.", marks: 7, modelAnswer: "لاحتوائها على آصرة ثنائية غنية بالإلكترونات تجعلها عرضة لتفاعلات الإضافة." },
    ],
  },
  {
    slug: "bio-6s-2023-2",
    title: "أسئلة الأحياء الوزارية 2023 — الدور الثاني",
    subjectId: "s-bio",
    subjectName: subj("s-bio"),
    stageName: LEARNER_STAGE,
    year: 2023,
    session: "second",
    isFreePreview: false,
    linkedCourseIds: ["c-bio-cell"],
    hasPaperDocument: true,
    hasAnswerKeyDocument: true,
    questions: [
      { number: "1", text: "إذا تزاوج نبات طويل نقي (TT) مع قصير (tt)، فما الطراز الشكلي للجيل الأول؟", marks: 6, modelAnswer: "جميع أفراد الجيل الأول طويلة وطرازها الوراثي Tt." },
    ],
  },
  {
    slug: "eng-6s-2022-1",
    title: "Ministry English Paper 2022 — الدور الأول",
    subjectId: "s-eng",
    subjectName: subj("s-eng"),
    stageName: LEARNER_STAGE,
    year: 2022,
    session: "first",
    isFreePreview: false,
    linkedCourseIds: ["c-eng-gram"],
    hasPaperDocument: false,
    hasAnswerKeyDocument: false,
    questions: [],
  },
  {
    slug: "math-5s-2024-1",
    title: "أسئلة الرياضيات — الخامس العلمي 2024",
    subjectId: "s-math",
    subjectName: subj("s-math"),
    stageName: "الخامس العلمي",
    year: 2024,
    session: "first",
    isFreePreview: true,
    linkedCourseIds: [],
    hasPaperDocument: true,
    hasAnswerKeyDocument: false,
    questions: [{ number: "1", text: "حل المعادلة: 2x² − 8 = 0.", marks: 5, modelAnswer: "x² = 4، إذن x = ±2." }],
  },
  {
    slug: "phys-3m-2022-1",
    title: "أسئلة الفيزياء — الثالث المتوسط 2022",
    subjectId: "s-phys",
    subjectName: subj("s-phys"),
    stageName: "الثالث المتوسط",
    year: 2022,
    session: "first",
    isFreePreview: false,
    linkedCourseIds: [],
    hasPaperDocument: true,
    hasAnswerKeyDocument: true,
    questions: [{ number: "1", text: "عرّف الكثافة واذكر وحدتها.", marks: 4, modelAnswer: "الكثافة = الكتلة ÷ الحجم، ووحدتها kg/m³." }],
  },
];

export const getBankPaper = (slug: string) => bankPapers.find((p) => p.slug === slug);

// ═════════════════════════════════════════════════════════════════════════════
// Documents — what the in-app viewer can open (/bank/doc/[id])
// ═════════════════════════════════════════════════════════════════════════════

export interface ViewerDoc {
  id: string;
  kind: "pdf" | "image";
  /** Lines printed on the fake page(s). */
  pages?: { heading: string; lines: string[] }[];
  /** For images: which figure to draw. */
  figure?: "tangent" | "sine" | "worksheet";
}

const paperPages = (p: BankPaper, key: boolean) => [
  {
    heading: key ? `نموذج الإجابة — ${p.subjectName} ${p.year}` : `${p.subjectName} — ${examSessionLabel[p.session]} ${p.year}`,
    lines: (p.questions.length
      ? p.questions.map((q) => `${q.number ? `س${q.number}: ` : ""}${key ? q.modelAnswer ?? "" : q.text}`)
      : ["(نص الورقة الأصلية الممسوحة ضوئياً)"]),
  },
  { heading: "تابع", lines: ["…", "انتهت الأسئلة — مع التمنيات بالنجاح"] },
];

export function getViewerDoc(id: string): ViewerDoc | undefined {
  if (id === "fig-tangent") return { id, kind: "image", figure: "tangent" };
  if (id === "ws-deriv-graph") return { id, kind: "image", figure: "sine" };
  if (id === "ws-deriv-sheet")
    return {
      id,
      kind: "pdf",
      pages: [
        {
          heading: "ورقة عمل — قواعد الاشتقاق",
          lines: ["1) جد مشتقة y = 5x⁴ − 3x² + 1", "2) جد مشتقة y = (2x + 1)³", "3) جد مشتقة y = x·sin(x)", "4) جد ميل المماس لـ y = √x عند x = 4"],
        },
      ],
    };
  const m = id.match(/^(paper|key)-(.+)$/);
  if (m) {
    const p = getBankPaper(m[2]);
    if (!p) return undefined;
    if (m[1] === "paper" && p.hasPaperDocument) return { id, kind: "pdf", pages: paperPages(p, false) };
    if (m[1] === "key" && p.hasAnswerKeyDocument) return { id, kind: "pdf", pages: paperPages(p, true) };
  }
  return undefined;
}

/** `/bank/doc/[id]?title=…&subtitle=…` — DocumentViewerScreen(url, title, subtitle). */
export const docHref = (id: string, title: string, subtitle?: string) =>
  `/bank/doc/${id}?title=${encodeURIComponent(title)}${subtitle ? `&subtitle=${encodeURIComponent(subtitle)}` : ""}`;

// ═════════════════════════════════════════════════════════════════════════════
// Study plans (StudySchedule templates) & the learner's calendar
// ═════════════════════════════════════════════════════════════════════════════

export interface PlanItem {
  id: string;
  title: string;
  lessonTitle?: string;
  /** 0-based day from the start date. */
  dayOffset: number;
  /** "HH:mm" wall clock — never converted. */
  timeOfDay: string;
  durationMinutes: number;
  reminderMinutesBefore: number | null;
}

export interface StudyPlan {
  id: string;
  title: string;
  description?: string;
  courseId?: string;
  subjectName?: string;
  stageName?: string;
  /** "yyyy-MM-dd" — not an instant. When set the learner cannot pick one. */
  fixedStartDate?: string;
  durationDays: number;
  canAdopt: boolean;
  denyReason?: string;
  activeEnrollmentCount: number;
  items: PlanItem[];
}

const item = (
  id: string,
  dayOffset: number,
  timeOfDay: string,
  durationMinutes: number,
  title: string,
  lessonTitle?: string,
  reminder: number | null = 10
): PlanItem => ({ id, dayOffset, timeOfDay, durationMinutes, title, lessonTitle, reminderMinutesBefore: reminder });

export const studyPlans: StudyPlan[] = [
  {
    id: "sp-calc-2w",
    title: "خطة أسبوعين — التفاضل",
    description: "مراجعة منظمة لفصل التفاضل: درس كل يوم مع حل أسئلة وزارية في نهاية كل أسبوع.",
    courseId: "c-math-calc",
    stageName: LEARNER_STAGE,
    durationDays: 14,
    canAdopt: true,
    activeEnrollmentCount: 214,
    items: [
      item("i1", 0, "17:00", 45, "مراجعة النهايات", "النهايات — المفهوم والتعريف"),
      item("i2", 1, "17:00", 45, "قواعد الاشتقاق", "قواعد الاشتقاق الأساسية"),
      item("i3", 2, "18:30", 60, "حل تمارين المشتقات"),
      item("i4", 4, "17:00", 30, "مشتقة الدوال المثلثية", "اشتقاق الدوال المثلثية"),
      item("i5", 6, "16:00", 90, "أسئلة وزارية — الأسبوع الأول"),
      item("i6", 8, "17:00", 45, "تطبيقات المشتقة", "المماس والعمودي"),
      item("i7", 13, "16:00", 120, "امتحان تجريبي شامل", undefined, 60),
    ],
  },
  {
    id: "sp-eng-daily",
    title: "Grammar كل يوم — 10 أيام",
    description: "جلسة قصيرة يومياً لتثبيت الأزمنة وقواعد الوزاري.",
    courseId: "c-eng-gram",
    stageName: LEARNER_STAGE,
    durationDays: 10,
    canAdopt: true,
    activeEnrollmentCount: 96,
    items: [
      item("i1", 0, "20:00", 30, "Present tenses", "Present Simple vs Continuous"),
      item("i2", 1, "20:00", 30, "Past tenses", "Past Simple vs Continuous"),
      item("i3", 2, "20:00", 30, "Perfect tenses"),
      item("i4", 4, "20:00", 30, "Passive voice"),
      item("i5", 9, "19:00", 60, "Ministry questions review"),
    ],
  },
  {
    id: "sp-final-sprint",
    title: "سباق الوزاري — الرياضيات",
    description: "خطة المراجعة النهائية قبل امتحان الدور الأول، تبدأ بموعد ثابت لكل الطلاب.",
    courseId: "c-math-calc",
    stageName: LEARNER_STAGE,
    fixedStartDate: "2027-05-01",
    durationDays: 21,
    canAdopt: true,
    activeEnrollmentCount: 0,
    items: [item("i1", 0, "09:00", 120, "التفاضل — مراجعة شاملة"), item("i2", 7, "09:00", 120, "التكامل — مراجعة شاملة"), item("i3", 14, "09:00", 120, "امتحانات تجريبية")],
  },
  {
    id: "sp-mech",
    title: "خطة الميكانيك — 7 أيام",
    courseId: "c-phys-mech",
    stageName: LEARNER_STAGE,
    durationDays: 7,
    canAdopt: false,
    denyReason: "هذه الخطة لطلاب كورس الميكانيك. فعّل الكورس بكود نسختك الأصلية حتى تگدر تتبناها.",
    activeEnrollmentCount: 58,
    items: [item("i1", 0, "18:00", 60, "قوانين نيوتن"), item("i2", 2, "18:00", 60, "الشغل والطاقة"), item("i3", 6, "17:00", 90, "أسئلة وزارية")],
  },
  {
    id: "sp-5s-algebra",
    title: "أساسيات الجبر — الخامس العلمي",
    subjectName: subj("s-math"),
    stageName: "الخامس العلمي",
    durationDays: 5,
    canAdopt: true,
    activeEnrollmentCount: 31,
    items: [item("i1", 0, "16:00", 45, "المعادلات التربيعية"), item("i2", 2, "16:00", 45, "المتباينات")],
  },
];

/** Also accepts the course page's `sp-<courseId>-…` ids — that course's first plan. */
export const getStudyPlan = (id: string) =>
  studyPlans.find((p) => p.id === id) ?? studyPlans.find((p) => !!p.courseId && id.startsWith(`sp-${p.courseId}-`));
export const planSessionCount = (p: StudyPlan) => p.items.length;
export const planTotalMinutes = (p: StudyPlan) => p.items.reduce((s, i) => s + i.durationMinutes, 0);

// ── Calendar maths (StudyDates) ──────────────────────────────────────────────

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes());
/** The week starts on Saturday: `(weekday + 1) % 7` days back. */
export const startOfWeek = (d: Date) => {
  const day = startOfDay(d);
  return addDays(day, -((day.getDay() + 1) % 7));
};
export const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const pad = (n: number) => String(n).padStart(2, "0");
/** `2026/08/17` — Western digits, numeric month. */
export const formatDate = (d: Date) => `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`;
/** "HH:mm". */
export const formatTime = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const toInputDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromInputDate = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const weekdayNames = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
export const weekdayLabel = (d: Date) => weekdayNames[d.getDay()];
/** StudyLabels.dayHeading — today / tomorrow / yesterday, else the weekday. */
export function dayHeading(d: Date): string {
  const delta = Math.round((startOfDay(d).getTime() - startOfDay(new Date()).getTime()) / 86400000);
  if (delta === 0) return "اليوم";
  if (delta === 1) return "غدًا";
  if (delta === -1) return "أمس";
  return weekdayLabel(d);
}

// ── Calendar sessions & enrollments ──────────────────────────────────────────

export type SessionStatus = "planned" | "completed" | "missed" | "cancelled";

export interface CalendarSession {
  id: string;
  title: string;
  notes?: string;
  courseTitle?: string;
  lessonTitle?: string;
  /** Local instant. */
  scheduledAt: Date;
  durationMinutes: number;
  reminderMinutesBefore: number | null;
  status: SessionStatus;
  isCustomised: boolean;
  enrollmentId: string;
}

export type EnrollmentStatus = "active" | "left" | "completed";

export interface Enrollment {
  id: string;
  planId: string;
  title: string;
  startDate: Date;
  status: EnrollmentStatus;
}

/** Copies a plan's items onto the calendar from `start`. */
export function generateSessions(plan: StudyPlan, enrollmentId: string, start: Date): CalendarSession[] {
  const course = courseTitle(plan.courseId);
  return plan.items.map((it) => {
    const [h, m] = it.timeOfDay.split(":").map(Number);
    const day = addDays(startOfDay(start), it.dayOffset);
    return {
      id: `${enrollmentId}-${it.id}`,
      title: it.title,
      courseTitle: course,
      lessonTitle: it.lessonTitle,
      scheduledAt: new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m),
      durationMinutes: it.durationMinutes,
      reminderMinutesBefore: it.reminderMinutesBefore,
      status: "planned" as SessionStatus,
      isCustomised: false,
      enrollmentId,
    };
  });
}

/** The returning learner: following the calculus plan since three days ago. */
export function seedCalendar(): { enrollments: Enrollment[]; sessions: CalendarSession[] } {
  const today = startOfDay(new Date());
  const calc = getStudyPlan("sp-calc-2w")!;
  const eng = getStudyPlan("sp-eng-daily")!;
  const calcStart = addDays(today, -3);
  const engStart = addDays(today, -12);

  const now = new Date();
  const calcSessions = generateSessions(calc, "en-calc", calcStart).map((s, i) => {
    if (s.scheduledAt >= now) return s;
    // Past sessions: the first two done, the third missed.
    return { ...s, status: (i === 2 ? "missed" : "completed") as SessionStatus };
  });
  // A session the learner moved and set a reminder for.
  const custom = calcSessions.find((s) => s.id === "en-calc-i4");
  if (custom) {
    custom.isCustomised = true;
    custom.reminderMinutesBefore = 30;
    custom.notes = "راجع جدول المشتقات قبل ما تبدأ.";
  }
  const engSessions = generateSessions(eng, "en-eng", engStart).map((s) => ({ ...s, status: "completed" as SessionStatus }));

  return {
    enrollments: [
      { id: "en-calc", planId: calc.id, title: calc.title, startDate: calcStart, status: "active" },
      { id: "en-eng", planId: eng.id, title: eng.title, startDate: engStart, status: "completed" },
    ],
    sessions: [...calcSessions, ...engSessions],
  };
}
