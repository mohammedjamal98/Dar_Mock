"use client";

import Link from "next/link";
import { useState } from "react";
import { notFound, useRouter, useSearchParams } from "next/navigation";
import {
  BadgeCheck,
  BookOpen,
  ChevronDown,
  CircleCheckBig,
  CirclePlay,
  Clock,
  FileQuestion,
  FileText,
  Gift,
  GraduationCap,
  KeyRound,
  LibraryBig,
  Lock,
  LogIn,
  Paperclip,
  Store,
  Tag,
} from "lucide-react";
import { formatIQD, getTeacher, type Course } from "@/lib/mock";
import { useEntitlement } from "@/lib/entitlement";
import { useSession } from "@/lib/session";
import {
  courseDurationDays,
  courseMinutes,
  courseStageName,
  findCourse,
  flatLessons,
  formatCourseDuration,
  formatLessonDuration,
  lessonCount,
  lessonMeta,
  subjectName,
  type FlatLesson,
} from "@/lib/data/learning";
import { Avatar, Badge, Button, EmptyState, ProgressBar } from "@/components/ui";
import { FooterBar, LearningScreen, TextField } from "@/components/learning/LearningKit";
import { CourseAssessmentsTab, CourseBankTab, CourseScheduleTab, CourseTabBar, useCourseTabCounts } from "@/components/learning/CourseTabs";
import { courseTabHref, courseTabs, type CourseTab } from "@/lib/data/course-study";
import { bookletOfCourse } from "@/lib/data/booklets";
import { CourseBookletHero } from "@/components/learning/CourseBooklet";

/**
 * Course page (`course_detail_screen.dart`), always wired as `LearningFlow.openCourse`
 * wires it: the footer carries the playback button (start / free preview) or the
 * unlock button, and the locked callout carries the code field. Locked lessons
 * stay visible with their lock — that is what sells the card.
 */
export default function CourseDetailPage({ params }: { params: { id: string } }) {
  const course = findCourse(params.id);
  if (!course) notFound();
  return <CourseDetail course={course} />;
}

function CourseDetail({ course }: { course: Course }) {
  const { signedIn } = useSession();
  const { isAccessible, isLessonAccessible, isLessonDone } = useEntitlement();
  const accessible = isAccessible(course);
  const free = course.access === "free";
  const lessons = flatLessons(course);
  const firstAccessible = lessons.find((f) => isLessonAccessible(f));
  const teacher = getTeacher(course.teacherId);
  const subject = subjectName(course);
  const days = courseDurationDays(course);
  const booklet = bookletOfCourse(course.id);

  const router = useRouter();
  const params = useSearchParams();
  const requested = params.get("tab");
  const tab: CourseTab = courseTabs.some((t) => t.id === requested) ? (requested as CourseTab) : "lessons";
  const counts = useCourseTabCounts(course.id);
  const selectTab = (t: CourseTab) => router.replace(courseTabHref(course.id, t), { scroll: false });

  const completed = lessons.filter((f) => isLessonDone(f.key)).length;
  const pct = lessons.length ? (completed / lessons.length) * 100 : 0;

  const footer = (() => {
    if (tab !== "lessons") return null;
    if (accessible || firstAccessible) {
      if (!firstAccessible) return null;
      return (
        <FooterBar>
          <Button href={`/lesson/${firstAccessible.key}`} full>
            <CirclePlay className="h-[18px] w-[18px]" /> {accessible ? "ابدأ التعلّم" : "شاهد المعاينة المجانية"}
          </Button>
        </FooterBar>
      );
    }
    return (
      <FooterBar>
        <Button href={`/course/${course.id}/access`} full>
          <KeyRound className="h-[18px] w-[18px]" /> فعّل بكود الوصول
        </Button>
      </FooterBar>
    );
  })();

  return (
    <LearningScreen title={subject || "الكورس"} footer={footer}>
      {/* Hero */}
      <div className={`flex h-40 items-center justify-center bg-gradient-to-br ${course.gradient}`}>
        <BookOpen className="h-14 w-14 text-white/35" />
      </div>

      <div className="p-4">
        <div className="flex flex-wrap gap-2">
          <Badge tone="gray">
            <GraduationCap className="h-3 w-3" /> {courseStageName(course)}
          </Badge>
          {free ? (
            <Badge tone="green">
              <Gift className="h-3 w-3" /> مجاني للجميع
            </Badge>
          ) : accessible ? (
            <Badge tone="green">
              <BadgeCheck className="h-3 w-3" /> مُفعّل
            </Badge>
          ) : (
            <Badge tone="amber">
              <KeyRound className="h-3 w-3" /> يُفتح بكود الوصول
            </Badge>
          )}
        </div>
        <h1 className="mt-2 text-[19px] font-extrabold leading-[1.35] text-ink">{course.title}</h1>
        <div className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1.5">
          <Fact icon={LibraryBig} label={`${lessonCount(course)} درس`} />
          <Fact icon={Clock} label={formatCourseDuration(courseMinutes(course))} />
          {!free && course.priceIQD > 0 && <Fact icon={Tag} label={formatIQD(course.priceIQD)} emphasis />}
        </div>

        {/* The course's digital booklet — its headline component, above the tabs. */}
        {booklet && (
          <div className="mt-4">
            <CourseBookletHero course={course} booklet={booklet} />
          </div>
        )}

        <div className="mt-4 pb-1">
          {!accessible && !free && (
            <div className="rounded-[20px] border-2 border-gold/40 bg-gold-50 p-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-fill text-white">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-extrabold leading-[1.3] text-ink">هذا الكورس مقفل</p>
                  <p className="text-[11.5px] font-medium leading-[1.4] text-ink-soft">أدخل كود الوصول لفتح الدروس والملزمة الرقمية</p>
                </div>
              </div>
              {days > 0 && (
                <p className="mt-2 text-[11.5px] font-semibold leading-[1.4] text-gold">الاشتراك يدوم {days} يوم بعد التفعيل</p>
              )}
              <div className="mt-3">
                <CourseUnlockPanel courseId={course.id} />
              </div>
            </div>
          )}

        </div>
      </div>

      <CourseTabBar tab={tab} onSelect={selectTab} counts={counts} />

      <div className="pt-1">
        {tab === "assessments" && <CourseAssessmentsTab course={course} />}
        {tab === "bank" && <CourseBankTab course={course} />}
        {tab === "schedule" && <CourseScheduleTab course={course} />}
        {tab === "lessons" && (
        <div className="space-y-5 px-4">
          {teacher && (
            <div className="flex items-center gap-3 rounded-[20px] bg-surface p-3 shadow-card">
              <Avatar initial={teacher.name.charAt(0)} className="h-11 w-11 text-[17px]" />
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-extrabold leading-[1.3] text-ink">{teacher.name}</p>
                {subject && <p className="text-[11.5px] font-medium leading-[1.3] text-ink-soft">مُحاضر {subject}</p>}
              </div>
            </div>
          )}

          {accessible && signedIn && (
            <div className="rounded-[20px] bg-surface p-4 shadow-card">
              <div className="flex items-center">
                <p className="flex-1 text-[13px] font-bold text-ink">تقدّمك في الكورس</p>
                <span className="text-[13px] font-extrabold text-brand">{Math.round(pct)}%</span>
              </div>
              <ProgressBar value={pct} className="mt-2" />
            </div>
          )}

          {course.description.trim() && (
            <div>
              <p className="text-[15px] font-extrabold text-ink">عن الكورس</p>
              <p className="mt-1.5 text-[13.5px] font-medium leading-[1.7] text-ink-soft">{course.description}</p>
            </div>
          )}

          <div>
          {/* Curriculum */}
          <div className="flex items-center">
            <p className="flex-1 text-[15px] font-extrabold text-ink">محتوى الكورس</p>
            <span className="text-[12px] font-bold text-ink-faint">
              {course.modules.length} وحدات · {lessons.length} درس
            </span>
          </div>
          <div className="mt-2.5 space-y-2.5 pb-6">
            {course.modules.length === 0 ? (
              <EmptyState icon={<LibraryBig className="h-7 w-7" />} title="ما تم إضافة دروس بعد" />
            ) : (
              course.modules.map((m, i) => (
                <ModuleTile key={m.id} index={i} lessons={lessons.filter((f) => f.moduleIndex === i)} title={m.title} />
              ))
            )}
          </div>
          </div>
        </div>
        )}
      </div>
    </LearningScreen>
  );
}

function Fact({ icon: IconCmp, label, emphasis = false }: { icon: typeof Clock; label: string; emphasis?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-[5px] leading-tight ${
        emphasis ? "text-[13px] font-extrabold text-brand" : "text-[12.5px] font-semibold text-ink-soft"
      }`}
    >
      <IconCmp className="h-[15px] w-[15px]" />
      {label}
    </span>
  );
}

/** `CourseUnlockPanel` — the code field inside the locked callout. */
function CourseUnlockPanel({ courseId }: { courseId: string }) {
  const { signedIn } = useSession();
  const { redeemCard } = useEntitlement();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!signedIn)
    return (
      <div>
        <p className="text-[11.5px] font-medium leading-[1.5] text-ink-soft">سجّل دخولك حتى تفتحه بكود الوصول</p>
        <div className="mt-2.5">
          <Button href="/login" full>
            <LogIn className="h-[18px] w-[18px]" /> تسجيل الدخول
          </Button>
        </div>
      </div>
    );

  const submit = () => {
    if (busy) return;
    setBusy(true);
    setTimeout(() => {
      const res = redeemCard(code, courseId);
      setBusy(false);
      if (!res.ok) setError(res.message);
    }, 500);
  };

  return (
    <div>
      <div className="flex items-center gap-2">
        <TextField
          value={code}
          onChange={(v) => {
            setCode(v);
            setError(null);
          }}
          onSubmit={submit}
          placeholder="مثال: ABCD-1234-EFGH"
          icon={KeyRound}
          clearable={false}
          ltr
        />
        <Button onClick={submit} disabled={busy}>
          {busy && <span className="h-[18px] w-[18px] animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          تفعيل
        </Button>
      </div>
      {error && <p className="mt-2 text-[12px] font-bold leading-[1.5] text-brand">{error}</p>}
      <Link href="/agents" className="tap mt-2.5 flex items-start gap-1.5">
        <Store className="mt-0.5 h-[15px] w-[15px] shrink-0 text-brand" />
        <span className="text-[11.5px] font-medium leading-[1.5] text-ink-soft">
          احصل على كود الوصول من أقرب وكيل للأعرجي
          <span className="font-extrabold text-brand"> — شوف الوكلاء</span>
        </span>
      </Link>
    </div>
  );
}

/** `_ModuleTile` — numbered, collapsible; the first starts open. */
function ModuleTile({ index, title, lessons }: { index: number; title: string; lessons: FlatLesson[] }) {
  const [open, setOpen] = useState(index === 0);
  return (
    <div className="overflow-hidden rounded-[20px] bg-surface shadow-card">
      <button onClick={() => setOpen(!open)} className="tap flex w-full items-center gap-3 p-3.5 text-start">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[12px] font-extrabold text-brand">
          {index + 1}
        </span>
        <span className="flex-1 text-[14px] font-extrabold leading-[1.35] text-ink">{title}</span>
        <ChevronDown className={`h-5 w-5 text-ink-faint transition-transform duration-150 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="px-3.5 pb-1">
          {lessons.map((f, i) => (
            <LessonRow key={f.key} f={f} isLast={i === lessons.length - 1} />
          ))}
        </div>
      )}
    </div>
  );
}

/** `CourseLessonRow` — a locked lesson stays visible, greyed, with its lock. */
function LessonRow({ f, isLast }: { f: FlatLesson; isLast: boolean }) {
  const { isLessonAccessible, isLessonDone } = useEntitlement();
  const unlocked = isLessonAccessible(f);
  const done = unlocked && isLessonDone(f.key);
  const meta = lessonMeta(f);
  const IconCmp = done ? CircleCheckBig : unlocked ? (meta.hasVideo ? CirclePlay : FileText) : Lock;

  const row = (
    <div className={`flex items-start gap-3 py-2.5 ${isLast ? "" : "border-b border-line/5"}`}>
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
          done ? "bg-success-50 text-success" : unlocked ? "bg-brand-50 text-brand" : "bg-surface-sunken text-ink-faint"
        }`}
      >
        <IconCmp className="h-[17px] w-[17px]" />
      </span>
      <div className="min-w-0 flex-1">
        <p className={`line-clamp-2 text-[13.5px] font-bold leading-[1.35] ${unlocked ? "text-ink" : "text-ink-faint"}`}>
          {f.lesson.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <Meta icon={Clock} label={formatLessonDuration(f.lesson.durationMin)} />
          {meta.attachmentCount > 0 && <Meta icon={Paperclip} label={`${meta.attachmentCount} مرفق`} />}
          {meta.assessmentCount > 0 && <Meta icon={FileQuestion} label={`${meta.assessmentCount} اختبار`} />}
          {f.lesson.isFree && <Badge tone="green">معاينة</Badge>}
        </div>
      </div>
    </div>
  );
  return unlocked ? (
    <Link href={`/lesson/${f.key}`} className="tap block">
      {row}
    </Link>
  ) : (
    row
  );
}

function Meta({ icon: IconCmp, label }: { icon: typeof Clock; label: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-[11.5px] font-medium leading-tight text-ink-faint">
      <IconCmp className="h-[13px] w-[13px]" />
      {label}
    </span>
  );
}
