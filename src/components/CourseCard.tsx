"use client";

import Link from "next/link";
import { BadgeCheck, BookOpen, BookOpenText, Clock, KeyRound, LibraryBig, Users } from "lucide-react";
import type { Course } from "@/lib/mock";
import { formatIQD } from "@/lib/mock";
import { useEntitlement } from "@/lib/entitlement";
import { useSession } from "@/lib/session";
import { courseMinutes, formatCourseDuration, lessonCount, teacherName } from "@/lib/data/learning";
import { bookletOfCourse } from "@/lib/data/booklets";
import { ProgressBar, Rating } from "./ui";

/**
 * Port of Flutter's `course_card.dart`. Every course card opens the course page
 * at `/course/[id]` — the mock's `LearningFlow.openCourse`.
 */

/** The access marker on a cover's top-end corner (`_CoverMarker`). */
function CoverMarker({ course }: { course: Course }) {
  const { isAccessible } = useEntitlement();
  if (isAccessible(course))
    return (
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-success-fill text-white">
        <BadgeCheck className="h-3.5 w-3.5" />
      </span>
    );
  if (course.access === "free")
    return (
      <span className="rounded-full bg-surface px-1.5 py-0.5 text-[10px] font-extrabold text-success shadow-card">
        مجاني
      </span>
    );
  return (
    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/35 text-white">
      <KeyRound className="h-[13px] w-[13px]" />
    </span>
  );
}

/** Subject-gradient cover with the book glyph (no course image in the mock). */
export function CourseCover({
  course,
  className = "",
  iconClassName = "h-[30px] w-[30px]",
  showAccessState = true,
  showBooklet = false,
}: {
  course: Course;
  className?: string;
  iconClassName?: string;
  showAccessState?: boolean;
  /** Tag a course that comes with its digital booklet (wide covers only). */
  showBooklet?: boolean;
}) {
  return (
    <div className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${course.gradient} ${className}`}>
      <BookOpen className={`text-white/85 ${iconClassName}`} />
      {showAccessState && (
        <span className="absolute end-2 top-2">
          <CoverMarker course={course} />
        </span>
      )}
      {/* The course comes with its digital booklet — say so on the cover. */}
      {showBooklet && bookletOfCourse(course.id) && (
        <span className="absolute bottom-2 start-2 inline-flex items-center gap-1 rounded-full bg-surface px-1.5 py-0.5 text-[10px] font-extrabold text-brand shadow-card">
          <BookOpenText className="h-3 w-3" /> + ملزمة رقمية
        </span>
      )}
    </div>
  );
}

/** `CourseAccessLine` — unlocked · free · needs a code · price. */
export function CourseAccessLine({ course, showPrice = true }: { course: Course; showPrice?: boolean }) {
  const { isAccessible } = useEntitlement();
  if (isAccessible(course))
    return (
      <span className="inline-flex items-center gap-1 text-[12.5px] font-extrabold leading-tight text-success">
        <BadgeCheck className="h-[13px] w-[13px]" /> مُفعّل
      </span>
    );
  if (course.access === "free")
    return <span className="text-[12.5px] font-extrabold leading-tight text-success">مجاني</span>;
  if (course.access === "coupon")
    return (
      <span className="inline-flex min-w-0 items-center gap-1 text-[12px] font-extrabold leading-tight text-gold">
        <KeyRound className="h-[13px] w-[13px] shrink-0" />
        <span className="truncate">بكود الوصول</span>
      </span>
    );
  if (!showPrice) return null;
  return <span className="truncate text-[12.5px] font-extrabold text-brand">{formatIQD(course.priceIQD)}</span>;
}

/** Compact card for rails (172px) and the courses grid (`wide`). */
export function CourseCard({
  course,
  wide = false,
  showRating = false,
  showStudentCount = false,
}: {
  course: Course;
  wide?: boolean;
  showRating?: boolean;
  showStudentCount?: boolean;
}) {
  const metaSocial = showRating || showStudentCount;
  return (
    <Link
      href={`/course/${course.id}`}
      className={`tap block overflow-hidden rounded-[20px] bg-surface shadow-card ${wide ? "w-full" : "w-[172px] shrink-0"}`}
    >
      <CourseCover course={course} className="h-24 w-full" showBooklet />
      <div className="p-3">
        <p className="line-clamp-2 h-[38px] text-[13.5px] font-extrabold leading-[1.35] text-ink">{course.title}</p>
        <p className="mt-1 truncate text-[11.5px] font-medium leading-tight text-ink-soft">{teacherName(course)}</p>
        <div className="mt-2 flex items-center justify-between text-[11px] font-semibold leading-tight text-ink-faint">
          {metaSocial ? (
            <>
              {showRating && <Rating value={course.rating} />}
              {showStudentCount && (
                <span className="inline-flex items-center gap-1">
                  <Users className="h-[13px] w-[13px]" />
                  {course.students}
                </span>
              )}
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1">
                <LibraryBig className="h-[13px] w-[13px]" />
                {lessonCount(course)} درس
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-[13px] w-[13px]" />
                {formatCourseDuration(courseMinutes(course))}
              </span>
            </>
          )}
        </div>
        <div className="mt-2 h-px bg-line/5" />
        <div className="mt-2 flex">
          <CourseAccessLine course={course} />
        </div>
      </div>
    </Link>
  );
}

/** Wide row for "my courses" — progress when known, else the access line. */
export function CourseProgressCard({ course, progress }: { course: Course; progress?: number }) {
  const { signedIn, progressOf } = useSession();
  const pct = progress ?? (signedIn ? progressOf(course) : undefined);
  return (
    <Link href={`/course/${course.id}`} className="tap block overflow-hidden rounded-[20px] bg-surface p-3 shadow-card">
      <div className="flex items-start gap-3">
        <CourseCover course={course} className="h-16 w-16 shrink-0 rounded-2xl" iconClassName="h-[22px] w-[22px]" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-extrabold leading-[1.3] text-ink">{course.title}</p>
          <p className="mt-0.5 truncate text-[12px] font-medium leading-[1.3] text-ink-soft">{teacherName(course)}</p>
          <div className="mt-2">
            {pct !== undefined ? (
              <div className="flex items-center gap-2">
                <ProgressBar value={pct} />
                <span className="shrink-0 text-[11px] font-bold text-brand">{Math.round(pct)}%</span>
              </div>
            ) : (
              <CourseAccessLine course={course} />
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
