"use client";

import { useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Play,
  Lock,
  KeyRound,
  CheckCircle2,
  Clock,
  Users,
  ChevronDown,
  BadgeCheck,
  GraduationCap,
  Store,
  Gift,
  FileQuestion,
  ChevronLeft,
  ScanLine,
} from "lucide-react";
import { getCourse, getTeacher, getSubject, bankOfCourse, type Lesson } from "@/lib/mock";
import { useEntitlement } from "@/lib/entitlement";
import { useSession } from "@/lib/session";
import Icon from "@/components/Icon";
import Header from "@/components/Header";
import { Avatar, Rating, ProgressBar, Button, Badge } from "@/components/ui";

function LessonRow({ lesson, unlocked }: { lesson: Lesson; unlocked: boolean }) {
  const done = lesson.progressPct >= 100;
  const inner = (
    <div className="flex items-center gap-3 py-2.5">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
          done ? "bg-success-50 text-success" : unlocked ? "bg-brand-50 text-brand" : "bg-surface-sunken text-ink-faint"
        }`}
      >
        {done ? <CheckCircle2 className="h-5 w-5" /> : unlocked ? <Play className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className={`truncate text-[13.5px] font-bold ${unlocked ? "text-ink" : "text-ink-faint"}`}>{lesson.title}</p>
        <p className="flex items-center gap-1 text-[11.5px] font-medium text-ink-faint">
          <Clock className="h-3.5 w-3.5" /> {lesson.durationMin} دقيقة
          {lesson.isFree && !done && <Badge tone="green">معاينة</Badge>}
        </p>
      </div>
    </div>
  );
  return unlocked ? (
    <Link href={`/lesson/${lesson.id}`} className="tap block border-b border-line/5 last:border-0">
      {inner}
    </Link>
  ) : (
    <div className="border-b border-line/5 last:border-0">{inner}</div>
  );
}

export default function CourseDetail({ params }: { params: { id: string } }) {
  const course = getCourse(params.id);
  const { isEntitled, redeem } = useEntitlement();
  const { isGuest, progressOf } = useSession();
  const [open, setOpen] = useState<string | null>(course?.modules[0]?.id ?? null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  if (!course) return notFound();

  const teacher = getTeacher(course.teacherId);
  const subject = getSubject(course.subjectId);
  const entitled = isEntitled(course);
  const pct = progressOf(course);
  const totalLessons = course.modules.reduce((s, m) => s + m.lessons.length, 0);
  const firstLesson = course.modules[0].lessons[0];
  const bank = bankOfCourse(course.id);

  // Bundle codes cover several courses, so accept any code that includes this one.
  const tryUnlock = () => {
    const match = redeem(code);
    if (!match) setError("الكود غير صحيح، تأكد وحاول مرة أخرى.");
    else if (!match.courseIds.includes(course.id)) setError(`هذا الكود يخص «${match.label}» — تلگاه بكورساتي.`);
    else setError(null);
  };

  return (
    <div className="flex h-full flex-col">
      <Header title={subject?.name} />

      <div className="scroll-area flex-1">
        {/* Hero */}
        <div className={`relative flex h-40 items-center justify-center bg-gradient-to-br ${course.gradient}`}>
          {subject && <Icon name={subject.icon} className="h-16 w-16 text-white/30" strokeWidth={1.4} />}
        </div>

        <div className="space-y-5 p-4">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge tone="gray">
                <GraduationCap className="h-3.5 w-3.5" /> {course.stageLabel}
              </Badge>
              {course.access === "free" && <Badge tone="green"><Gift className="h-3.5 w-3.5" /> مجاني للجميع</Badge>}
              {course.access === "coupon" && entitled && <Badge tone="green"><BadgeCheck className="h-3.5 w-3.5" /> مُفعّل بالكود</Badge>}
              {course.access === "coupon" && !entitled && <Badge tone="amber"><KeyRound className="h-3.5 w-3.5" /> يُفتح بكود الوصول</Badge>}
            </div>
            <h1 className="text-[19px] font-extrabold leading-snug text-ink">{course.title}</h1>
            <div className="mt-2 flex items-center gap-3">
              <Rating value={course.rating} />
              <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-ink-soft">
                <Users className="h-4 w-4" /> {course.students.toLocaleString("en-US")} طالب
              </span>
            </div>
          </div>

          {/* Guests can browse the outline, but unlocking needs an account. */}
          {course.access === "coupon" && !entitled && isGuest && (
            <div className="rounded-xl2 border-2 border-gold/40 bg-gold-50 p-4">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-fill text-white">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[14px] font-extrabold text-ink">هذا الكورس مقفل</p>
                  <p className="text-[11.5px] font-medium text-ink-soft">سجّل دخولك حتى تفتحه بكود الوصول</p>
                </div>
              </div>
              <Button href="/onboarding" variant="primary" full>
                تسجيل الدخول
              </Button>
            </div>
          )}

          {/* Coupon unlock card (coupon course, still locked) */}
          {course.access === "coupon" && !entitled && !isGuest && (
            <div className="rounded-xl2 border-2 border-gold/40 bg-gold-50 p-4">
              <div className="mb-2 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-fill text-white">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[14px] font-extrabold text-ink">هذا الكورس مقفل</p>
                  <p className="text-[11.5px] font-medium text-ink-soft">أدخل كود الوصول لفتح كل الدروس</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    setError(null);
                  }}
                  onKeyDown={(e) => e.key === "Enter" && tryUnlock()}
                  placeholder="أدخل الكود"
                  className={`h-11 flex-1 rounded-2xl border-2 bg-surface px-4 text-[14px] font-bold tracking-wide text-ink outline-none ${
                    error ? "border-brand" : "border-gold/25 focus:border-gold"
                  }`}
                />
                <button
                  onClick={tryUnlock}
                  disabled={!code.trim()}
                  className="tap flex h-11 items-center rounded-2xl bg-brand-500 px-5 text-[14px] font-extrabold text-white disabled:opacity-40"
                >
                  تفعيل
                </button>
              </div>
              {error && <p className="mt-2 text-[12px] font-bold text-brand">{error}</p>}
              <Link
                href="/scan"
                className="tap mt-3 flex items-center gap-1.5 rounded-2xl bg-surface px-3 py-2.5 text-[12px] font-extrabold text-brand shadow-card"
              >
                <ScanLine className="h-4 w-4 shrink-0" /> عندك النسخة الأصلية؟ امسح الرمز على الغلاف
                <ChevronLeft className="mr-auto h-4 w-4" />
              </Link>
              <Link href="/agents" className="tap mt-3 flex items-center gap-1.5 text-[11.5px] font-medium text-ink-soft">
                <Store className="h-4 w-4 shrink-0 text-brand" /> احصل على كود الوصول من أقرب وكيل للأعرجي
                <span className="font-extrabold text-brand">— شوف الوكلاء</span>
              </Link>
              <p className="mt-1 text-[11px] font-semibold text-gold">للتجربة استخدم الكود: {course.accessCode}</p>
            </div>
          )}

          {/* Teacher */}
          <Link
            href={teacher ? `/teacher/${teacher.slug}` : "#"}
            className="tap flex items-center gap-3 rounded-xl2 bg-surface p-3 shadow-card"
          >
            <Avatar
              initial={teacher?.initial ?? "؟"}
              src={teacher?.image}
              alt={teacher?.name}
              className="h-11 w-11 text-[16px]"
            />
            <div className="flex-1">
              <p className="text-[13.5px] font-extrabold text-ink">{teacher?.name}</p>
              <p className="text-[11.5px] font-medium text-ink-soft">مُحاضر {subject?.name}</p>
            </div>
          </Link>

          {/* Progress */}
          {entitled && (
            <div className="rounded-xl2 bg-surface p-4 shadow-card">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[13px] font-bold text-ink">تقدّمك</span>
                <span className="text-[13px] font-extrabold text-brand">{pct}%</span>
              </div>
              <ProgressBar value={pct} />
            </div>
          )}

          {/* About */}
          <div>
            <h2 className="mb-1.5 text-[15px] font-extrabold text-ink">عن الكورس</h2>
            <p className="text-[13.5px] font-medium leading-relaxed text-ink-soft">{course.description}</p>
          </div>

          {/* Ministry exam question bank — ships with the course. */}
          {bank && (
            <Link href={`/bank/${bank.id}`} className="tap flex items-center gap-3 rounded-xl2 bg-surface p-3.5 shadow-card">
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                  entitled ? "bg-brand-50 text-brand" : "bg-surface-sunken text-ink-faint"
                }`}
              >
                {entitled ? <FileQuestion className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-extrabold text-ink">بنك الأسئلة الوزارية</p>
                <p className="mt-0.5 text-[11.5px] font-medium text-ink-soft">
                  {bank.questions.length} سؤال وزاري بنموذج الإجابة · {bank.pdfs.length} ملف PDF
                </p>
              </div>
              <ChevronLeft className="h-5 w-5 shrink-0 text-ink-faint" />
            </Link>
          )}

          {/* Curriculum */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-[15px] font-extrabold text-ink">محتوى الكورس</h2>
              <span className="text-[12px] font-bold text-ink-faint">
                {course.modules.length} وحدات · {totalLessons} درس
              </span>
            </div>
            <div className="space-y-2.5">
              {course.modules.map((m, idx) => {
                const isOpen = open === m.id;
                return (
                  <div key={m.id} className="overflow-hidden rounded-xl2 bg-surface shadow-card">
                    <button onClick={() => setOpen(isOpen ? null : m.id)} className="tap flex w-full items-center gap-3 p-3.5 text-right">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-50 text-[12px] font-extrabold text-brand">
                        {idx + 1}
                      </span>
                      <span className="flex-1 text-[14px] font-extrabold text-ink">{m.title}</span>
                      <ChevronDown className={`h-5 w-5 text-ink-faint transition ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                    {isOpen && (
                      <div className="px-3.5 pb-1">
                        {m.lessons.map((l) => (
                          <LessonRow key={l.id} lesson={l} unlocked={entitled || l.isFree} />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky CTA — shown once the course is unlocked */}
      {entitled && (
        <div className="shrink-0 border-t border-line/5 bg-surface p-3">
          <Button href={`/lesson/${firstLesson.id}`} variant="primary" full>
            <Play className="h-5 w-5" /> {course.access === "free" && pct === 0 ? "ابدأ التعلّم مجاناً" : "أكمل التعلّم"}
          </Button>
        </div>
      )}
    </div>
  );
}
