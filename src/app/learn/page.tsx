"use client";

import Link from "next/link";
import { BookOpen, BookOpenText, CalendarDays, ChevronLeft, ClipboardList, KeyRound, LibraryBig, ScanLine, Sun, Ticket } from "lucide-react";
import type { Course } from "@/lib/mock";
import { useSession } from "@/lib/session";
import { useEntitlement } from "@/lib/entitlement";
import { allCourses, findCourse, flatLessons, teacherName } from "@/lib/data/learning";
import { formatTime, type CalendarSession, type StudyAssessment } from "@/lib/data/study";
import { useStudyStore } from "@/lib/data/study-store";
import { assessmentHref, courseIdOfSession, courseTabHref, pendingAssessments, todaysSessions } from "@/lib/data/course-study";
import CartButton from "@/components/CartButton";
import { Button, ProgressBar } from "@/components/ui";
import { LearnSignInGate } from "@/components/learning/LearningKit";
import { ResumeBookletCard } from "@/components/learning/CourseBooklet";
import { bookletOfCourse, useBookletReading, type CourseBooklet } from "@/lib/data/booklets";

/**
 * The Learn tab, course-centred: one «اليوم» card for what's due across every
 * course, then «كورساتي». Question banks, assessments and the schedule live
 * inside each course (its tabs) — there are no cross-course lists here.
 */
export default function LearnScreen() {
  const { signedIn } = useSession();
  const { myCourses, hasActiveAccess, isLessonDone, isAccessible } = useEntitlement();
  const store = useStudyStore();
  const { readingOf, lastRead } = useBookletReading();

  // Owned courses, plus free ones the learner has actually started.
  const started = allCourses.filter((c) => c.access === "free" && flatLessons(c).some((f) => isLessonDone(f.key)));
  const courses = signedIn ? [...myCourses, ...started.filter((c) => !myCourses.some((m) => m.id === c.id))] : [];

  // The digital booklets the learner can open: the one read last leads the tab,
  // else the first one not opened yet.
  const readable = courses
    .filter((c) => isAccessible(c))
    .map((c) => bookletOfCourse(c.id))
    .filter((b): b is CourseBooklet => !!b);
  const resume = lastRead(readable) ?? readable[0];
  const resumeCourse = resume ? findCourse(resume.courseId) : undefined;

  const sessions = store && signedIn ? todaysSessions(store) : [];
  const pending = store && signedIn ? pendingAssessments(store) : [];

  return (
    <div className="flex min-h-full flex-col bg-surface-muted">
      <div className="flex items-center gap-3 px-4 pb-2 pt-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-[20px] font-extrabold text-ink">تعلّم</h1>
          <p className="mt-0.5 text-[12.5px] font-medium text-ink-soft">كل مادة بمكانها: ملزمتها ودروسها وواجباتها وجدولها</p>
        </div>
        <CartButton />
      </div>

      <div className="space-y-5 px-4 pb-6 pt-2">
        {!signedIn ? (
          <LearnSignInGate inline body="كورساتك وواجباتك وجدولك تظهر هنا بعد ما تسجّل دخولك." />
        ) : (
          <>
            {resume && resumeCourse && <ResumeBookletCard course={resumeCourse} booklet={resume} />}
            {store && <TodayCard sessions={sessions} pending={pending} sessionCourse={(s) => courseIdOfSession(store, s)} />}
          </>
        )}

        {courses.length > 0 && (
          <section>
            <div className="mb-2.5 flex items-center">
              <h2 className="flex-1 text-[15px] font-extrabold text-ink">كورساتي</h2>
              <span className="text-[12px] font-bold text-ink-faint">{courses.length} كورس</span>
            </div>
            <div className="space-y-2.5">
              {courses.map((c) => (
                <MyCourseCard
                  key={c.id}
                  course={c}
                  pct={progressOf(c, isLessonDone)}
                  pendingCount={pending.filter((a) => a.courseId === c.id).length}
                  todaySession={store ? sessions.find((s) => courseIdOfSession(store, s) === c.id) : undefined}
                  bookletPage={isAccessible(c) ? readingPage(c.id, readingOf) : undefined}
                />
              ))}
            </div>
          </section>
        )}

        {/* The revenue path: access comes from the scratch code — no online checkout. */}
        {!hasActiveAccess ? (
          <div className="rounded-[20px] border border-line/10 bg-surface/60 px-5 py-[22px] text-center">
            <div className="mx-auto flex h-[52px] w-[52px] items-center justify-center rounded-full bg-surface-sunken text-ink-faint">
              <BookOpen className="h-[26px] w-[26px]" />
            </div>
            <p className="mt-3 text-[14px] font-extrabold text-ink">ما عندك كورسات بعد</p>
            <p className="mt-1 text-[12.5px] font-medium leading-[1.6] text-ink-soft">
              ابدأ بكورس مجاني، أو امسح رمز نسختك الأصلية وفعّل الكود المخدوش داخل الملزمة.
            </p>
            <div className="mt-4 space-y-2">
              <Button href="/scan" full>
                <ScanLine className="h-[18px] w-[18px]" /> امسح رمز النسخة الأصلية
              </Button>
              <Button href="/redeem" variant="soft" full>
                <Ticket className="h-[18px] w-[18px]" /> فعّل كود الوصول
              </Button>
              <Button href="/courses" variant="ghost" full>
                تصفّح الكورسات
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <RowLink href="/courses" icon={LibraryBig} title="تصفّح الكورسات" body="كورسات جديدة لمرحلتك وكل المراحل" />
            {signedIn && <RowLink href="/subscriptions" icon={KeyRound} title="اشتراكاتي" body="شوف اشتراكاتك ومتى تنتهي" />}
          </div>
        )}
      </div>
    </div>
  );
}

/** The page the learner stopped on in a course's booklet; 0 = has one, not opened. */
function readingPage(courseId: string, readingOf: (id: string) => { page: number } | undefined) {
  const b = bookletOfCourse(courseId);
  return b ? readingOf(b.id)?.page ?? 0 : undefined;
}

function progressOf(c: Course, isLessonDone: (key: string) => boolean) {
  const lessons = flatLessons(c);
  return lessons.length ? (lessons.filter((f) => isLessonDone(f.key)).length / lessons.length) * 100 : 0;
}

/** «اليوم» — the one cross-course view: today's sessions + work still to hand in. */
function TodayCard({
  sessions,
  pending,
  sessionCourse,
}: {
  sessions: CalendarSession[];
  pending: StudyAssessment[];
  sessionCourse: (s: CalendarSession) => string | undefined;
}) {
  const empty = !sessions.length && !pending.length;
  return (
    <section className="rounded-[20px] bg-surface p-4 shadow-card">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gold-50 text-gold">
          <Sun className="h-[18px] w-[18px]" />
        </div>
        <h2 className="flex-1 text-[15px] font-extrabold text-ink">اليوم</h2>
        {!empty && (
          <span className="text-[11.5px] font-bold text-ink-faint">
            {sessions.length} جلسة · {pending.length} واجب
          </span>
        )}
      </div>

      {empty ? (
        <p className="mt-3 text-[12.5px] font-medium leading-[1.6] text-ink-soft">ما عندك شي مطلوب اليوم. افتح أي كورس وكمّل من وين ما وقفت.</p>
      ) : (
        <div className="mt-3 divide-y divide-line/5">
          {sessions.slice(0, 3).map((s) => {
            const courseId = sessionCourse(s);
            return (
              <TodayRow
                key={s.id}
                href={courseId ? courseTabHref(courseId, "schedule") : "/learn"}
                icon={CalendarDays}
                tone="brand"
                title={s.title}
                meta={[formatTime(s.scheduledAt), s.courseTitle].filter(Boolean).join(" · ")}
              />
            );
          })}
          {pending.slice(0, 2).map((a) => (
            <TodayRow
              key={a.id}
              href={assessmentHref(a)}
              icon={ClipboardList}
              tone="gold"
              title={a.title || (a.kind === "quiz" ? "اختبار" : "واجب")}
              meta={[findCourse(a.courseId)?.title, "مطلوب"].filter(Boolean).join(" · ")}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function TodayRow({
  href,
  icon: Icon,
  tone,
  title,
  meta,
}: {
  href: string;
  icon: typeof CalendarDays;
  tone: "brand" | "gold";
  title: string;
  meta: string;
}) {
  return (
    <Link href={href} className="tap flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tone === "gold" ? "bg-gold-50 text-gold" : "bg-brand-50 text-brand"}`}>
        <Icon className="h-[18px] w-[18px]" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-extrabold leading-[1.3] text-ink">{title}</p>
        <p className="mt-0.5 truncate text-[11.5px] font-medium leading-[1.3] text-ink-soft">{meta}</p>
      </div>
      <ChevronLeft className="h-[18px] w-[18px] shrink-0 text-ink-faint" />
    </Link>
  );
}

/** One owned course: cover, title, teacher, progress, and what's waiting inside. */
function MyCourseCard({
  course,
  pct,
  pendingCount,
  todaySession,
  bookletPage,
}: {
  course: Course;
  pct: number;
  pendingCount: number;
  todaySession?: CalendarSession;
  /** Undefined when the course has no readable booklet. */
  bookletPage?: number;
}) {
  const teacher = teacherName(course);
  return (
    <Link href={`/course/${course.id}`} className="tap block rounded-[20px] bg-surface p-3.5 shadow-card">
      <div className="flex items-center gap-3">
        <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${course.gradient}`}>
          <BookOpen className="h-6 w-6 text-white/70" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-[14.5px] font-extrabold leading-[1.35] text-ink">{course.title}</p>
          {teacher && <p className="mt-0.5 truncate text-[11.5px] font-medium text-ink-soft">{teacher}</p>}
        </div>
        <ChevronLeft className="h-[18px] w-[18px] shrink-0 text-ink-faint" />
      </div>
      <div className="mt-3 flex items-center gap-2.5">
        <ProgressBar value={pct} className="flex-1" />
        <span className="text-[12px] font-extrabold text-brand">{Math.round(pct)}%</span>
      </div>
      {(pendingCount > 0 || todaySession || bookletPage !== undefined) && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {bookletPage !== undefined && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-500 px-2 py-[3px] text-[11px] font-bold text-white">
              <BookOpenText className="h-3 w-3" /> {bookletPage > 0 ? `الملزمة · ص ${bookletPage}` : "الملزمة الرقمية"}
            </span>
          )}
          {pendingCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gold-50 px-2 py-[3px] text-[11px] font-bold text-gold">
              <ClipboardList className="h-3 w-3" /> {pendingCount} واجب مطلوب
            </span>
          )}
          {todaySession && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-[3px] text-[11px] font-bold text-brand">
              <CalendarDays className="h-3 w-3" /> جلسة اليوم {formatTime(todaySession.scheduledAt)}
            </span>
          )}
        </div>
      )}
    </Link>
  );
}

function RowLink({ href, icon: Icon, title, body }: { href: string; icon: typeof KeyRound; title: string; body: string }) {
  return (
    <Link href={href} className="tap flex items-center gap-3 rounded-[20px] bg-surface p-3.5 shadow-card">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] bg-brand-50 text-brand">
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-extrabold leading-[1.3] text-ink">{title}</p>
        <p className="text-[12px] font-medium leading-[1.4] text-ink-soft">{body}</p>
      </div>
      <ChevronLeft className="h-[18px] w-[18px] shrink-0 text-ink-faint" />
    </Link>
  );
}
