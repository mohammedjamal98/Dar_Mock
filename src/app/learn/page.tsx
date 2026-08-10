"use client";

import Link from "next/link";
import { PlayCircle, ClipboardList, CalendarDays, LibraryBig, BookOpen, FileQuestion, ScanLine } from "lucide-react";
import { courses } from "@/lib/mock";
import { useSession } from "@/lib/session";
import { useEntitlement } from "@/lib/entitlement";
import CartButton from "@/components/CartButton";
import { SectionHeader, Button } from "@/components/ui";
import SignInGate from "@/components/SignInGate";
import { CourseCard, CourseProgressCard } from "@/components/CourseCard";

export default function LearnScreen() {
  const { isGuest, continueLesson: cont, assessments, sessions } = useSession();
  const { myCourses } = useEntitlement();

  const openAssessments = assessments.filter((a) => a.status === "open").length;
  const todaySessions = sessions.filter((s) => s.day === "اليوم" && !s.done).length;
  const myIds = new Set(myCourses.map((c) => c.id));

  if (isGuest) {
    return (
      <div className="flex min-h-full flex-col">
        <div className="sticky top-0 z-20 bg-surface-muted/95 px-4 pb-2 pt-4 backdrop-blur">
          <h1 className="text-[20px] font-extrabold text-ink">تعلّم</h1>
        </div>
        <SignInGate body="كورساتك وواجباتك وجدولك تظهر هنا بعد ما تسجّل دخولك." />
      </div>
    );
  }

  return (
    <div className="pb-6">
      <div className="sticky top-0 z-20 flex items-center gap-3 bg-surface-muted/95 px-4 pb-2 pt-4 backdrop-blur">
        <div className="min-w-0 flex-1">
          <h1 className="text-[20px] font-extrabold text-ink">تعلّم</h1>
          <p className="mt-0.5 text-[12.5px] font-medium text-ink-soft">كورساتك وواجباتك وجدولك بمكان واحد</p>
        </div>
        <CartButton />
      </div>

      <div className="space-y-6 px-4 pt-4">
        {/* Continue */}
        {cont && (
          <Link
            href={`/lesson/${cont.lesson.id}`}
            className="tap flex items-center gap-3 overflow-hidden rounded-xl2 bg-surface-raised p-3 text-white shadow-card"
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
        <div className="grid grid-cols-4 gap-2.5">
          <Link href="/courses" className="tap flex flex-col items-center gap-2 rounded-xl2 bg-surface p-2.5 shadow-card">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand">
              <LibraryBig className="h-[22px] w-[22px]" />
            </span>
            <span className="text-[11px] font-bold text-ink">الكورسات</span>
          </Link>
          <Link href="/bank" className="tap flex flex-col items-center gap-2 rounded-xl2 bg-surface p-2.5 shadow-card">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand">
              <FileQuestion className="h-[22px] w-[22px]" />
            </span>
            <span className="text-center text-[11px] font-bold leading-tight text-ink">بنك الأسئلة</span>
          </Link>
          <Link href="/assessments" className="tap relative flex flex-col items-center gap-2 rounded-xl2 bg-surface p-2.5 shadow-card">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold-50 text-gold">
              <ClipboardList className="h-[22px] w-[22px]" />
            </span>
            <span className="text-[11px] font-bold text-ink">الواجبات</span>
            {openAssessments > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-extrabold text-white">
                {openAssessments}
              </span>
            )}
          </Link>
          <Link href="/schedule" className="tap relative flex flex-col items-center gap-2 rounded-xl2 bg-surface p-2.5 shadow-card">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand">
              <CalendarDays className="h-[22px] w-[22px]" />
            </span>
            <span className="text-[11px] font-bold text-ink">الجدول</span>
            {todaySessions > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-extrabold text-white">
                {todaySessions}
              </span>
            )}
          </Link>
        </div>

        {/* Enrolled */}
        <section>
          <SectionHeader title="كورساتي" />
          {myCourses.length > 0 ? (
            <div className="space-y-3">
              {myCourses.map((c) => (
                <CourseProgressCard key={c.id} course={c} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center rounded-xl2 border border-dashed border-line/10 bg-surface/60 px-6 py-7 text-center">
              <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-surface-sunken text-ink-faint">
                <BookOpen className="h-7 w-7" />
              </span>
              <p className="text-[14px] font-extrabold text-ink">ما عندك كورسات بعد</p>
              <p className="mt-1 text-[12.5px] font-medium text-ink-soft">
                ابدأ بكورس مجاني، أو امسح رمز نسختك الأصلية وفعّل الكود المخدوش داخل الملزمة.
              </p>
              <div className="mt-4 flex w-full flex-col gap-2">
                <Button href="/scan" variant="primary" full>
                  <ScanLine className="h-5 w-5" /> امسح رمز النسخة الأصلية
                </Button>
                <Button href="/courses" variant="ghost" full>
                  تصفّح الكورسات
                </Button>
              </div>
            </div>
          )}
        </section>

        {/* Explore */}
        <section>
          <SectionHeader title="اكتشف المزيد" actionLabel="عرض الكل" href="/courses" />
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
            {courses.filter((c) => !myIds.has(c.id)).map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
