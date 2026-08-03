import Link from "next/link";
import { PlayCircle, ClipboardList, CalendarDays, LibraryBig, ChevronLeft } from "lucide-react";
import { courses, enrolledCourses, continueLesson, assessments, sessions } from "@/lib/mock";
import { SectionHeader } from "@/components/ui";
import { CourseCard, CourseProgressCard } from "@/components/CourseCard";

export default function LearnScreen() {
  const cont = continueLesson();
  const enrolled = enrolledCourses();
  const openAssessments = assessments.filter((a) => a.status === "open").length;
  const todaySessions = sessions.filter((s) => s.day === "اليوم" && !s.done).length;

  return (
    <div className="pb-6">
      <div className="sticky top-0 z-20 bg-surface-muted/95 px-4 pb-2 pt-4 backdrop-blur">
        <h1 className="text-[20px] font-extrabold text-ink">تعلّم</h1>
        <p className="mt-0.5 text-[12.5px] font-medium text-ink-soft">كورساتك وواجباتك وجدولك بمكان واحد</p>
      </div>

      <div className="space-y-6 px-4 pt-4">
        {/* Continue */}
        {cont && (
          <Link
            href={`/lesson/${cont.lesson.id}`}
            className="tap flex items-center gap-3 overflow-hidden rounded-xl2 bg-ink p-3 text-white shadow-card"
          >
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10">
              <PlayCircle className="h-8 w-8" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-semibold text-white/60">{cont.course.title}</p>
              <p className="truncate text-[14.5px] font-extrabold">{cont.lesson.title}</p>
              <p className="mt-0.5 text-[11px] font-medium text-white/60">متابعة عند {cont.lesson.progressPct}%</p>
            </div>
          </Link>
        )}

        {/* Quick actions */}
        <div className="grid grid-cols-3 gap-3">
          <Link href="/courses" className="tap flex flex-col items-center gap-2 rounded-xl2 bg-white p-3.5 shadow-card">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand">
              <LibraryBig className="h-6 w-6" />
            </span>
            <span className="text-[12px] font-bold text-ink">الكورسات</span>
          </Link>
          <Link href="/assessments" className="tap relative flex flex-col items-center gap-2 rounded-xl2 bg-white p-3.5 shadow-card">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <ClipboardList className="h-6 w-6" />
            </span>
            <span className="text-[12px] font-bold text-ink">الواجبات</span>
            {openAssessments > 0 && (
              <span className="absolute right-2 top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-extrabold text-white">
                {openAssessments}
              </span>
            )}
          </Link>
          <Link href="/schedule" className="tap relative flex flex-col items-center gap-2 rounded-xl2 bg-white p-3.5 shadow-card">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <CalendarDays className="h-6 w-6" />
            </span>
            <span className="text-[12px] font-bold text-ink">الجدول</span>
            {todaySessions > 0 && (
              <span className="absolute right-2 top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-extrabold text-white">
                {todaySessions}
              </span>
            )}
          </Link>
        </div>

        {/* Enrolled */}
        <section>
          <SectionHeader title="كورساتي" />
          <div className="space-y-3">
            {enrolled.map((c) => (
              <CourseProgressCard key={c.id} course={c} />
            ))}
          </div>
        </section>

        {/* Explore */}
        <section>
          <SectionHeader title="اكتشف المزيد" actionLabel="عرض الكل" href="/courses" />
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
            {courses.filter((c) => !c.entitled).map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
