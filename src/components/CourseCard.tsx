"use client";

import Link from "next/link";
import { Lock, KeyRound, Users } from "lucide-react";
import type { Course } from "@/lib/mock";
import { getTeacher, getSubject, courseProgress, formatIQD } from "@/lib/mock";
import { useEntitlement } from "@/lib/entitlement";
import Icon from "./Icon";
import { ProgressBar, Rating } from "./ui";

export function CourseCover({ course, className = "" }: { course: Course; className?: string }) {
  const { isEntitled } = useEntitlement();
  const subject = getSubject(course.subjectId);
  const locked = !isEntitled(course) && course.access !== "free";
  return (
    <div className={`relative flex items-center justify-center bg-gradient-to-br ${course.gradient} ${className}`}>
      {subject && <Icon name={subject.icon} className="h-9 w-9 text-white/85" strokeWidth={1.8} />}
      {course.access === "free" && (
        <span className="absolute right-2 top-2 rounded-full bg-white px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-600 shadow">
          مجاني
        </span>
      )}
      {locked && (
        <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur">
          {course.access === "coupon" ? <KeyRound className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
        </span>
      )}
    </div>
  );
}

/** The status/price line shown on a card, based on the three access types. */
function AccessLine({ course }: { course: Course }) {
  const { isEntitled } = useEntitlement();
  const entitled = isEntitled(course);

  if (course.access === "free")
    return <span className="text-[12.5px] font-extrabold text-emerald-600">مجاني</span>;

  if (entitled)
    return (
      <span className="text-[12.5px] font-extrabold text-emerald-600">
        {course.access === "coupon" ? "مُفعّل ✓" : "مشترك ✓"}
      </span>
    );

  if (course.access === "coupon")
    return (
      <span className="inline-flex items-center gap-1 text-[12px] font-extrabold text-amber-600">
        <KeyRound className="h-3.5 w-3.5" /> بكود الوصول
      </span>
    );

  return <span className="text-[12.5px] font-extrabold text-brand">{formatIQD(course.priceIQD)}</span>;
}

/** Wide card used for "my courses" (owned) — shows progress. */
export function CourseProgressCard({ course }: { course: Course }) {
  const teacher = getTeacher(course.teacherId);
  const pct = courseProgress(course);
  return (
    <Link href={`/course/${course.id}`} className="tap block overflow-hidden rounded-xl2 bg-white shadow-card">
      <div className="flex gap-3 p-3">
        <CourseCover course={course} className="h-16 w-16 shrink-0 rounded-2xl" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-extrabold text-ink">{course.title}</p>
          <p className="mt-0.5 truncate text-[12px] font-medium text-ink-soft">{teacher?.name}</p>
          <div className="mt-2 flex items-center gap-2">
            <ProgressBar value={pct} />
            <span className="shrink-0 text-[11px] font-bold text-brand">{pct}%</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

/** Compact card for rails and the courses grid. */
export function CourseCard({ course, wide = false }: { course: Course; wide?: boolean }) {
  const teacher = getTeacher(course.teacherId);
  return (
    <Link
      href={`/course/${course.id}`}
      className={`tap block overflow-hidden rounded-xl2 bg-white shadow-card ${wide ? "w-full" : "w-[172px] shrink-0"}`}
    >
      <CourseCover course={course} className="h-24 w-full" />
      <div className="p-3">
        <p className="line-clamp-2 min-h-[38px] text-[13.5px] font-extrabold leading-snug text-ink">{course.title}</p>
        <p className="mt-1 truncate text-[11.5px] font-medium text-ink-soft">{teacher?.name}</p>
        <div className="mt-2 flex items-center justify-between">
          <Rating value={course.rating} />
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-faint">
            <Users className="h-3.5 w-3.5" />
            {course.students.toLocaleString("en-US")}
          </span>
        </div>
        <div className="mt-2 border-t border-black/5 pt-2">
          <AccessLine course={course} />
        </div>
      </div>
    </Link>
  );
}
