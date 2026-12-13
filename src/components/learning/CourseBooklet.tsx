"use client";

import Link from "next/link";
import { BookOpen, BookOpenText, ChevronLeft, Lock, LogIn, Sparkles } from "lucide-react";
import type { Course } from "@/lib/mock";
import { useEntitlement } from "@/lib/entitlement";
import { useSession } from "@/lib/session";
import {
  bookletHref,
  lastReadLabel,
  readingPercent,
  useBookletReading,
  type CourseBooklet,
} from "@/lib/data/booklets";

/**
 * The booklet's cover: its artwork when it has one, else a page drawn from the
 * course gradient with the title on it. A locked booklet keeps its cover and
 * wears a lock — the lock is what sells the card.
 */
export function BookletCover({
  booklet,
  gradient,
  locked = false,
  className = "h-[104px] w-[74px]",
}: {
  booklet: CourseBooklet;
  gradient: string;
  locked?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative shrink-0 overflow-hidden rounded-[10px] shadow-[0_6px_16px_rgba(0,0,0,0.28)] ${className}`}>
      {booklet.cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={booklet.cover} alt="" className="h-full w-full object-cover" />
      ) : (
        <div className={`flex h-full w-full flex-col justify-between bg-gradient-to-br p-1.5 ${gradient}`}>
          <BookOpenText className="h-4 w-4 text-white/80" />
          <p className="line-clamp-3 text-[8.5px] font-extrabold leading-[1.35] text-white">{booklet.title}</p>
        </div>
      )}
      {/* The spine. */}
      <span className="absolute inset-y-0 start-0 w-[5px] bg-black/20" />
      {locked && (
        <span className="absolute inset-0 flex items-center justify-center bg-black/45">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink">
            <Lock className="h-4 w-4" />
          </span>
        </span>
      )}
    </div>
  );
}

/**
 * «الملزمة الرقمية» on the course page — the course's headline component, above
 * its tabs so it shows whichever tab is open. Access is the course's: the code
 * that unlocks the course unlocks its booklet (no separate purchase).
 *
 * - readable → progress and «أكمل القراءة» / «ابدأ القراءة»
 * - guest → sign in (the server's `Booklet:SignInRequired`)
 * - locked → the lock and a pointer to the code field right below it
 */
export function CourseBookletHero({ course, booklet }: { course: Course; booklet: CourseBooklet }) {
  const { signedIn } = useSession();
  const { isAccessible } = useEntitlement();
  const { readingOf } = useBookletReading();
  const readable = isAccessible(course);
  const reading = readable ? readingOf(booklet.id) : undefined;
  const pct = readingPercent(booklet, reading);

  return (
    <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-brand-600 to-brand-900 p-4 text-white shadow-card">
      {/* Soft page-stack decoration behind the content. */}
      <span className="pointer-events-none absolute -end-8 -top-10 h-36 w-36 rounded-full bg-white/[0.07]" />
      <span className="pointer-events-none absolute -bottom-12 end-16 h-28 w-28 rounded-full bg-white/[0.05]" />

      <div className="relative flex gap-3.5">
        <BookletCover booklet={booklet} gradient={course.gradient} locked={!readable && signedIn} />
        <div className="min-w-0 flex-1 py-0.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-[3px] text-[10.5px] font-bold">
            <Sparkles className="h-3 w-3" /> الملزمة الرقمية
          </span>
          <p className="mt-1.5 line-clamp-2 text-[15px] font-extrabold leading-[1.35]">{booklet.title}</p>
          <p className="mt-1 text-[11.5px] font-medium text-white/75">
            {booklet.pages} صفحة · {booklet.editionLabel}
          </p>
          {readable && (
            <p className="mt-1.5 text-[11.5px] font-semibold text-white/90">
              {reading ? `توقفت عند الصفحة ${reading.page} · ${lastReadLabel(reading)}` : "لم تبدأ القراءة بعد"}
            </p>
          )}
        </div>
      </div>

      {readable && reading && (
        <div className="relative mt-3 flex items-center gap-2.5">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
            <div className="h-full rounded-full bg-white" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-[11.5px] font-extrabold">{pct}%</span>
        </div>
      )}

      <div className="relative mt-3.5">
        {readable ? (
          <Link
            href={bookletHref(booklet, reading?.page)}
            className="tap flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-[14.5px] font-extrabold text-brand-700"
          >
            <BookOpen className="h-[18px] w-[18px]" />
            {reading ? `أكمل القراءة — صفحة ${reading.page}` : "ابدأ القراءة"}
          </Link>
        ) : !signedIn ? (
          <Link
            href="/login"
            className="tap flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-[14.5px] font-extrabold text-brand-700"
          >
            <LogIn className="h-[18px] w-[18px]" /> سجّل دخولك لتقرأها
          </Link>
        ) : (
          <p className="flex items-center gap-2 rounded-2xl bg-black/20 px-3.5 py-2.5 text-[12px] font-semibold leading-[1.5]">
            <Lock className="h-4 w-4 shrink-0" />
            تُفتح مع الكورس — أدخل الكود المخدوش داخل ملزمتك المطبوعة بالأسفل
          </p>
        )}
      </div>
    </section>
  );
}

/** «أكمل القراءة» on the Learn tab — the booklet the learner read last. */
export function ResumeBookletCard({ course, booklet }: { course: Course; booklet: CourseBooklet }) {
  const { readingOf } = useBookletReading();
  const reading = readingOf(booklet.id);
  const pct = readingPercent(booklet, reading);
  return (
    <Link
      href={bookletHref(booklet, reading?.page)}
      className="tap relative flex items-center gap-3.5 overflow-hidden rounded-[22px] bg-gradient-to-br from-brand-600 to-brand-900 p-3.5 text-white shadow-card"
    >
      <span className="pointer-events-none absolute -end-8 -top-10 h-32 w-32 rounded-full bg-white/[0.07]" />
      <BookletCover booklet={booklet} gradient={course.gradient} className="h-[84px] w-[60px]" />
      <div className="relative min-w-0 flex-1">
        <p className="text-[11px] font-bold text-white/75">{reading ? "أكمل القراءة" : "ملزمتك الرقمية جاهزة"}</p>
        <p className="mt-0.5 line-clamp-2 text-[14px] font-extrabold leading-[1.35]">{booklet.title}</p>
        {reading ? (
          <div className="mt-2 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
              <div className="h-full rounded-full bg-white" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-[11px] font-extrabold">
              ص {reading.page}/{booklet.pages}
            </span>
          </div>
        ) : (
          <p className="mt-1 text-[11.5px] font-medium text-white/75">{booklet.pages} صفحة · اقرأها الآن داخل التطبيق</p>
        )}
      </div>
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-brand-700">
        <ChevronLeft className="h-5 w-5" />
      </span>
    </Link>
  );
}
