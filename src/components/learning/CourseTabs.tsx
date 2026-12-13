"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays, CalendarX, ChevronLeft, CircleCheckBig, ClipboardList, Clock, FileQuestion, Hourglass } from "lucide-react";
import type { Course } from "@/lib/mock";
import { useSession } from "@/lib/session";
import { leavePlan, setPendingToast, updateSession, useStudyStore } from "@/lib/data/study-store";
import { addDays, dayHeading, formatDate, getStudyPlan, sameDay, startOfDay, type CalendarSession, type Enrollment, type StudyAssessment } from "@/lib/data/study";
import {
  assessmentHref,
  courseAssessments,
  courseEnrollments,
  coursePapers,
  coursePlans,
  courseSessions,
  courseTabs,
  type CourseTab,
} from "@/lib/data/course-study";
import { EmptyState } from "@/components/ui";
import { ConfirmDialog, SkeletonList, StudySignInGate, useToast } from "@/components/study/kit";
import { AssessmentStatusBadge } from "@/components/study/assessment";
import { QuestionBankCard, usePaperAccess } from "@/components/study/bank";
import { SessionEditSheet, StudyPlanCard, StudySessionRow } from "@/components/study/plans";

/** The sticky tab bar under the course hero: الدروس · الواجبات · بنك الأسئلة · الجدول. */
export function CourseTabBar({ tab, onSelect, counts }: { tab: CourseTab; onSelect: (t: CourseTab) => void; counts: Partial<Record<CourseTab, number>> }) {
  return (
    <div className="sticky top-0 z-20 border-b border-line/5 bg-surface-muted/95 px-4 pb-2.5 pt-2.5 backdrop-blur">
      <div className="flex gap-1 rounded-2xl bg-surface p-1 shadow-card">
        {courseTabs.map((t) => {
          const active = t.id === tab;
          const n = counts[t.id];
          return (
            <button
              key={t.id}
              onClick={() => onSelect(t.id)}
              className={`tap flex min-w-0 flex-1 items-center justify-center gap-1 rounded-xl px-1 py-2 text-[12px] leading-tight ${
                active ? "bg-brand-500 font-extrabold text-white" : "font-bold text-ink-soft"
              }`}
            >
              <span className="truncate">{t.label}</span>
              {!!n && (
                <span
                  className={`flex h-[17px] min-w-[17px] items-center justify-center rounded-full px-1 text-[10px] font-extrabold ${
                    active ? "bg-white/25 text-white" : "bg-gold-50 text-gold"
                  }`}
                >
                  {n}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Pending-work count shown on the الواجبات tab. */
export function useCourseTabCounts(courseId: string): Partial<Record<CourseTab, number>> {
  const store = useStudyStore();
  const { isGuest } = useSession();
  if (isGuest || !store) return {};
  return { assessments: courseAssessments(store, courseId).filter((a) => a.status === "draft").length };
}

// ── الواجبات ────────────────────────────────────────────────────────────────

export function AssessmentRow({ a, courseLabel }: { a: StudyAssessment; courseLabel?: string }) {
  const [Icon, tint] =
    a.status === "draft" ? [Clock, "text-gold"] : a.status === "submitted" ? [Hourglass, "text-brand"] : [CircleCheckBig, "text-success"];
  const kind = a.kind === "quiz" ? "اختبار" : "واجب";
  return (
    <Link href={assessmentHref(a)} className="tap flex items-center gap-3 rounded-xl2 bg-surface p-3.5 shadow-card">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surface-muted">
        <Icon className={`h-5 w-5 ${tint}`} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-extrabold leading-[1.3] text-ink">{a.title || kind}</p>
        <p className="mt-0.5 truncate text-[11.5px] font-medium leading-[1.3] text-ink-soft">
          {courseLabel ? `${courseLabel} · ` : ""}
          {kind} · {a.activityLabel}
        </p>
        <div className="mt-2">
          <AssessmentStatusBadge status={a.status} score={a.result?.score} maxScore={a.totalMaxScore} />
        </div>
      </div>
      <ChevronLeft className="h-[18px] w-[18px] shrink-0 text-ink-faint" />
    </Link>
  );
}

export function CourseAssessmentsTab({ course }: { course: Course }) {
  const { isGuest } = useSession();
  const store = useStudyStore();
  if (isGuest) return <StudySignInGate body="واجبات هذا الكورس ودرجاتك تظهر هنا بعد ما تسجّل دخولك." />;
  if (!store) return <SkeletonList count={3} height={96} />;
  const list = courseAssessments(store, course.id);
  if (!list.length)
    return <EmptyState icon={<ClipboardList className="h-7 w-7" />} title="ما في واجبات لهذا الكورس بعد" body="أول ما يضيف الأستاذ واجب أو اختبار، راح يظهر هنا." />;
  const open = list.filter((a) => a.status === "draft").length;
  const graded = list.filter((a) => a.status === "graded").length;
  return (
    <div className="space-y-2.5 px-4 pb-6">
      <p className="ms-0.5 text-[12px] font-bold text-ink-soft">
        {open} مطلوبة · {graded} مُصححة
      </p>
      {list.map((a) => (
        <AssessmentRow key={a.id} a={a} />
      ))}
    </div>
  );
}

// ── بنك الأسئلة ─────────────────────────────────────────────────────────────

export function CourseBankTab({ course }: { course: Course }) {
  const canOpen = usePaperAccess();
  const papers = coursePapers(course.id).sort((a, b) => b.year - a.year);
  if (!papers.length)
    return <EmptyState icon={<FileQuestion className="h-7 w-7" />} title="ما في أوراق وزارية لهذا الكورس بعد" />;
  return (
    <div className="space-y-2.5 px-4 pb-6">
      <p className="ms-0.5 text-[12px] font-bold text-ink-soft">أسئلة الامتحانات الوزارية مع نموذج الإجابة</p>
      {papers.map((p) => (
        <QuestionBankCard key={p.slug} paper={p} accessible={canOpen(p)} showSubtitle={false} />
      ))}
    </div>
  );
}

// ── الجدول ──────────────────────────────────────────────────────────────────

export function CourseScheduleTab({ course }: { course: Course }) {
  const { isGuest } = useSession();
  const store = useStudyStore();
  const router = useRouter();
  const toast = useToast();
  const [editing, setEditing] = useState<CalendarSession | null>(null);
  const [cancelling, setCancelling] = useState<CalendarSession | null>(null);
  const [leaving, setLeaving] = useState<Enrollment | null>(null);

  // A toast handed over by the plan preview after adopting.
  const pending = store?.pendingToast;
  const showToast = toast.show;
  useEffect(() => {
    if (pending) {
      showToast(pending);
      setPendingToast(null);
    }
  }, [pending, showToast]);

  if (isGuest) return <StudySignInGate body="سجّل دخولك حتى تنظّم جلسات مذاكرة هذا الكورس وتتابع إنجازك." />;
  if (!store) return <SkeletonList count={3} height={88} />;

  const enrollments = courseEnrollments(store, course.id);
  const plans = coursePlans(course.id).filter((p) => !enrollments.some((e) => e.planId === p.id));

  const today = startOfDay(new Date());
  const horizon = addDays(today, 7);
  const upcoming = courseSessions(store, course.id)
    .filter((s) => s.status !== "cancelled" && s.scheduledAt >= today && s.scheduledAt < horizon)
    .sort((a, b) => +a.scheduledAt - +b.scheduledAt);
  const days: [Date, CalendarSession[]][] = [];
  for (const s of upcoming) {
    const key = startOfDay(s.scheduledAt);
    const last = days[days.length - 1];
    if (last && sameDay(last[0], key)) last[1].push(s);
    else days.push([key, [s]]);
  }

  return (
    <div className="px-4 pb-6">
      {enrollments.map((e) => {
        const own = store.sessions.filter((s) => s.enrollmentId === e.id && s.status !== "cancelled");
        const done = own.filter((s) => s.status === "completed").length;
        return (
          <div key={e.id} className="mb-4 flex items-center gap-3 rounded-xl2 bg-surface p-3.5 shadow-card">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-gradient-to-br from-brand-500 to-brand-700 text-white">
              <CalendarDays className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-extrabold leading-[1.3] text-ink">{e.title || getStudyPlan(e.planId)?.title}</p>
              <p className="mt-0.5 text-[11.5px] font-medium text-ink-soft">
                أنجزت {done} من {own.length} جلسة · بدأت {formatDate(e.startDate)}
              </p>
            </div>
            <button onClick={() => setLeaving(e)} className="tap px-2 py-1 text-[12px] font-bold text-brand">
              ترك الخطة
            </button>
          </div>
        );
      })}

      {enrollments.length > 0 &&
        (days.length === 0 ? (
          <EmptyState icon={<CalendarX className="h-7 w-7" />} title="لا جلسات خلال الأيام السبعة القادمة" />
        ) : (
          days.map(([day, list]) => (
            <section key={day.toISOString()} className="mb-[18px]">
              <div className="mb-2 flex items-center gap-1.5">
                <CalendarDays className="h-[15px] w-[15px] text-brand" />
                <h2 className="text-[14px] font-extrabold text-ink">{dayHeading(day)}</h2>
                <span className="flex-1 text-[11px] font-medium text-ink-faint">{formatDate(day)}</span>
              </div>
              <div className="space-y-2.5">
                {list.map((s) => (
                  <StudySessionRow
                    key={s.id}
                    session={s}
                    onComplete={() => updateSession(s.id, { status: "completed" })}
                    onEdit={() => setEditing(s)}
                    onCancel={() => setCancelling(s)}
                  />
                ))}
              </div>
            </section>
          ))
        ))}

      {plans.length > 0 && (
        <div className={enrollments.length ? "mt-2" : ""}>
          <p className="mb-2 ms-0.5 text-[13.5px] font-extrabold text-ink">{enrollments.length ? "خطط أخرى لهذا الكورس" : "اختر خطة مذاكرة لهذا الكورس"}</p>
          <div className="space-y-2.5">
            {plans.map((p) => (
              <StudyPlanCard key={p.id} plan={p} following={false} onClick={() => router.push(`/plans/${p.id}`)} />
            ))}
          </div>
        </div>
      )}

      {!enrollments.length && !plans.length && (
        <EmptyState icon={<CalendarX className="h-7 w-7" />} title="ما في خطط مذاكرة لهذا الكورس بعد" />
      )}

      {editing && (
        <SessionEditSheet
          session={editing}
          onClose={() => setEditing(null)}
          onSave={(e) => {
            updateSession(editing.id, { ...e, notes: e.notes || undefined, isCustomised: true });
            setEditing(null);
            toast.show("تم حفظ التعديلات");
          }}
        />
      )}
      {cancelling && (
        <ConfirmDialog
          title="إلغاء هذه الجلسة؟"
          body="ستختفي من تقويمك. باقي جلسات الخطة تبقى كما هي."
          confirmLabel="إلغاء الجلسة"
          onCancel={() => setCancelling(null)}
          onConfirm={() => {
            updateSession(cancelling.id, { status: "cancelled" });
            setCancelling(null);
            toast.show("تم إلغاء الجلسة");
          }}
        />
      )}
      {leaving && (
        <ConfirmDialog
          title="ترك هذه الخطة؟"
          body="سنلغي الجلسات القادمة فقط. كل ما ذاكرته أو فاتك يبقى في سجلّك كما هو."
          confirmLabel="ترك الخطة"
          onCancel={() => setLeaving(null)}
          onConfirm={() => {
            const n = leavePlan(leaving.id);
            setLeaving(null);
            toast.show(`تركت الخطة، وألغينا ${n} جلسة قادمة`);
          }}
        />
      )}
      {toast.node}
    </div>
  );
}
