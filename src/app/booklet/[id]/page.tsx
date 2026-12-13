"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { notFound, useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import Header from "@/components/Header";
import { Button, EmptyState } from "@/components/ui";
import { PdfOverlayPill, PdfPages } from "@/components/ProductDocument";
import { useEntitlement } from "@/lib/entitlement";
import { useSession } from "@/lib/session";
import { findCourse } from "@/lib/data/learning";
import { getBooklet, useBookletReading } from "@/lib/data/booklets";
import { courseTabHref } from "@/lib/data/course-study";

/**
 * The booklet reader (`BookletReaderScreen` through `BookletReaderFlow`): the
 * digital booklet as swipeable pages, opened on the page the learner stopped
 * on, with the account watermark the app draws over every page. Each page the
 * reader rests on is saved as the learner's place.
 */
export default function BookletReader({ params }: { params: { id: string } }) {
  const booklet = getBooklet(params.id);
  const course = booklet ? findCourse(booklet.courseId) : undefined;
  if (!booklet || !course) notFound();

  const { signedIn, profile } = useSession();
  const { isAccessible } = useEntitlement();
  const { readingOf, saveReading } = useBookletReading();
  const requested = Number(useSearchParams().get("page")) || readingOf(booklet.id)?.page || 1;
  const initial = Math.min(booklet.pages, Math.max(1, requested));
  const [page, setPage] = useState(initial);
  const saved = useRef(0);

  const onPage = (p: number) => {
    setPage(p);
    if (saved.current !== p) {
      saved.current = p;
      saveReading(booklet.id, p);
    }
  };

  if (!isAccessible(course)) {
    return (
      <div className="flex h-full flex-col bg-surface-muted">
        <Header title="الملزمة الرقمية" />
        <div className="flex flex-1 flex-col justify-center px-6">
          <EmptyState
            icon={<Lock className="h-7 w-7" />}
            title={signedIn ? "هذه الملزمة مقفلة حالياً" : "سجّل دخولك لتقرأ الملزمة"}
            body={signedIn ? "تُفتح مع الكورس المرتبط بها — أدخل كود الوصول في صفحة الكورس." : undefined}
          />
          <div className="mt-4">
            <Button href={signedIn ? `/course/${course.id}` : "/login"} full>
              {signedIn ? "افتح صفحة الكورس" : "تسجيل الدخول"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const mark = [profile?.name, profile?.phone].filter(Boolean).join(" · ");

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title={booklet.title} subtitle={course.title} />
      <div className="relative min-h-0 flex-1">
        <PdfPages cover={booklet.cover} pages={booklet.pages} initialPage={initial} onPageChanged={onPage} />

        {/* The account watermark — names whose copy this is, on every page. */}
        {mark && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-around overflow-hidden" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className="-rotate-[28deg] whitespace-nowrap text-[13px] font-bold text-ink/[0.07]" dir="ltr">
                {mark}
              </span>
            ))}
          </div>
        )}

        <span className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-2">
          <PdfOverlayPill>
            <span dir="ltr">
              {page} / {booklet.pages}
            </span>
          </PdfOverlayPill>
        </span>
      </div>
      <div className="flex items-center gap-3 border-t border-line/5 bg-surface px-4 py-2.5">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-sunken">
          <div className="h-full rounded-full bg-brand-500" style={{ width: `${(page / booklet.pages) * 100}%` }} />
        </div>
        <Link href={courseTabHref(course.id, "lessons")} className="tap text-[12px] font-bold text-brand">
          دروس الكورس
        </Link>
      </div>
    </div>
  );
}
