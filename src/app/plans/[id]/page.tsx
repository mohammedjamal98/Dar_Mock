"use client";

import { courseTabHref } from "@/lib/data/course-study";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  CalendarX,
  Clock,
  Hourglass,
  Info,
  ListChecks,
  Loader2,
  Lock,
  LogIn,
  Users,
} from "lucide-react";
import { useSession } from "@/lib/session";
import { adoptPlan, isFollowing, setPendingToast, useStudyStore } from "@/lib/data/study-store";
import {
  formatDate,
  fromInputDate,
  getStudyPlan,
  minutesLabel,
  planSessionCount,
  planTotalMinutes,
  startOfDay,
  toInputDate,
} from "@/lib/data/study";
import { Button, EmptyState } from "@/components/ui";
import { SkeletonList, StudyBadge, StudyScreen } from "@/components/study/kit";

/**
 * StudyPlanPreviewScreen — what a plan contains before adopting it: stats, the
 * honest note about copying, the start date (picked, or fixed by the plan),
 * every session, and a footer that is "adopt", "sign in", "open my schedule"
 * or the server's reason it cannot be adopted.
 */
export default function StudyPlanPreviewScreen({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { signedIn } = useSession();
  const store = useStudyStore();
  const plan = getStudyPlan(params.id);
  const [startDate, setStartDate] = useState<string>("");
  const [today, setToday] = useState<string>("");
  const [adopting, setAdopting] = useState(false);

  useEffect(() => setToday(toInputDate(new Date())), []);

  if (!plan) {
    return (
      <StudyScreen title="خطة مذاكرة">
        <EmptyState icon={<CalendarX className="h-7 w-7" />} title="حدث خطأ ما" />
      </StudyScreen>
    );
  }

  const following = isFollowing(store, plan.id);
  const total = planTotalMinutes(plan);
  const items = [...plan.items].sort((a, b) => a.dayOffset - b.dayOffset || a.timeOfDay.localeCompare(b.timeOfDay));

  const adopt = () => {
    if (!signedIn) {
      // Browsing is anonymous; adopting is not.
      router.push("/login");
      return;
    }
    setAdopting(true);
    setTimeout(() => {
      const start = plan.fixedStartDate ? fromInputDate(plan.fixedStartDate) : startDate ? fromInputDate(startDate) : startOfDay(new Date());
      const n = adoptPlan(plan.id, start);
      // alreadyEnrolled is not an error — say nothing and open the calendar.
      if (n >= 0) setPendingToast(`تمت إضافة ${n} جلسة إلى تقويمك ✓`);
      router.replace(plan.courseId ? courseTabHref(plan.courseId, "schedule") : "/learn");
    }, 600);
  };

  const footer = !store ? undefined : following ? (
    <Button variant="dark" full href={plan.courseId ? courseTabHref(plan.courseId, "schedule") : "/learn"}>
      <CalendarCheck className="h-[18px] w-[18px]" /> افتح جدولي
    </Button>
  ) : !plan.canAdopt ? (
    <div className="flex items-center gap-2.5 px-1 py-1">
      <Lock className="h-[18px] w-[18px] shrink-0 text-ink-faint" />
      <p className="flex-1 text-[12px] font-bold leading-[1.5] text-ink-soft">{plan.denyReason || "لا يمكنك تبنّي هذه الخطة الآن."}</p>
    </div>
  ) : (
    <Button full onClick={adopt} disabled={adopting}>
      {adopting ? (
        <Loader2 className="h-[18px] w-[18px] animate-spin" />
      ) : signedIn ? (
        <CalendarPlus className="h-[18px] w-[18px]" />
      ) : (
        <LogIn className="h-[18px] w-[18px]" />
      )}
      {signedIn ? "تبنَّ الخطة" : "تسجيل الدخول"}
    </Button>
  );

  return (
    <StudyScreen title={plan.title || "خطة مذاكرة"} footer={footer}>
      {!store ? (
        <SkeletonList count={4} height={100} />
      ) : (
        <div className="px-4 pb-6 pt-4">
          <div className="rounded-xl2 bg-surface p-4 shadow-card">
            <div className="flex flex-wrap gap-2">
              <StudyBadge icon={CalendarDays}>{plan.durationDays} يوم</StudyBadge>
              <StudyBadge tone="gray" icon={ListChecks}>
                {planSessionCount(plan)} جلسة
              </StudyBadge>
              {total > 0 && (
                <StudyBadge tone="gray" icon={Hourglass}>
                  {minutesLabel(total)}
                </StudyBadge>
              )}
              {plan.activeEnrollmentCount > 0 && (
                <StudyBadge tone="green" icon={Users}>
                  {plan.activeEnrollmentCount} يتابعونها
                </StudyBadge>
              )}
            </div>
            {plan.description && <p className="mt-3 text-[13px] font-medium leading-[1.7] text-ink-soft">{plan.description}</p>}
            <div className="mt-3 flex items-start gap-1.5">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-faint" />
              <p className="flex-1 text-[11.5px] font-medium leading-[1.6] text-ink-faint">
                تبنّي الخطة ينسخ جلساتها إلى تقويمك، وتصير ملكك: تعدّلها أو تلغي أي جلسة وقتما تشاء. وأي تعديل يطرأ على الخطة لاحقًا لن يغيّر تقويمك.
              </p>
            </div>
          </div>

          {/* Start date */}
          <div className="mt-4 rounded-xl2 bg-surface p-3.5 shadow-card">
            {plan.fixedStartDate ? (
              <div className="flex items-center gap-2.5">
                <CalendarClock className="h-[18px] w-[18px] text-brand" />
                <div className="flex-1">
                  <p className="text-[12px] font-bold text-ink-soft">تاريخ البدء محدد مسبقًا</p>
                  <p className="mt-0.5 text-[14px] font-extrabold text-ink">{formatDate(fromInputDate(plan.fixedStartDate))}</p>
                </div>
              </div>
            ) : (
              <>
                <p className="text-[12px] font-bold text-ink-soft">اختر تاريخ البدء</p>
                <div className="relative mt-2">
                  {/* A start date in the past is refused server-side; the picker never offers one. */}
                  <input
                    type="date"
                    min={today}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-2xl border border-line/10 bg-surface px-3 py-2.5 text-[13.5px] font-bold text-ink outline-none focus:border-brand"
                  />
                  {!startDate && (
                    <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center bg-surface pe-2 text-[13.5px] font-medium text-ink-faint">
                      تبدأ اليوم
                    </span>
                  )}
                </div>
              </>
            )}
          </div>

          <p className="mb-2.5 mt-4 text-[15px] font-extrabold text-ink">جلسات الخطة</p>
          {items.length === 0 ? (
            <EmptyState icon={<CalendarX className="h-7 w-7" />} title="لا توجد جلسات في هذه الخطة" />
          ) : (
            <div className="space-y-2">
              {items.map((it) => (
                <div key={it.id} className="flex items-start gap-2.5 rounded-2xl bg-surface p-3 shadow-card">
                  <div className="w-10 shrink-0 rounded-[10px] bg-surface-muted py-1.5 text-center">
                    <p className="text-[9px] font-medium leading-[1.2] text-ink-faint">يوم</p>
                    <p className="text-[14px] font-extrabold leading-[1.2] text-ink">{it.dayOffset + 1}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[13.5px] font-extrabold leading-[1.35] text-ink">{it.title || "جلسة مذاكرة"}</p>
                    {it.lessonTitle && <p className="mt-0.5 truncate text-[11px] font-medium text-ink-soft">{it.lessonTitle}</p>}
                    <div className="mt-1.5 flex items-center gap-1 text-[11px] font-bold leading-[1.2] text-ink-soft">
                      <Clock className="h-[11px] w-[11px] text-ink-faint" />
                      {/* Wall clock — printed exactly as authored. */}
                      <span>{it.timeOfDay || "—"}</span>
                      <Hourglass className="ms-2.5 h-[11px] w-[11px] text-ink-faint" />
                      <span>{minutesLabel(it.durationMinutes)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </StudyScreen>
  );
}
