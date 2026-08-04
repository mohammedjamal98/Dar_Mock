import Link from "next/link";
import { Users } from "lucide-react";
import type { Teacher } from "@/lib/mock";
import { getSubject } from "@/lib/mock";
import { Avatar, Rating } from "./ui";

/** Portrait tile used in the home rail and the teachers directory. */
export function TeacherCard({ teacher, wide = false }: { teacher: Teacher; wide?: boolean }) {
  const subject = getSubject(teacher.subjectId);
  return (
    <Link
      href={`/teacher/${teacher.slug}`}
      className={`tap block overflow-hidden rounded-xl2 bg-surface shadow-card ${wide ? "w-full" : "w-[148px] shrink-0"}`}
    >
      <div className="relative aspect-square bg-gradient-to-br from-brand-500 to-brand-700">
        {teacher.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={teacher.image} alt={teacher.name} className="h-full w-full object-cover object-top" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[38px] font-extrabold text-white">
            {teacher.initial}
          </div>
        )}
        {subject && (
          <span className="absolute bottom-2 right-2 rounded-full bg-white/90 px-2 py-0.5 text-[10.5px] font-extrabold text-brand backdrop-blur">
            {subject.name}
          </span>
        )}
      </div>
      <div className="p-2.5">
        <p className="truncate text-[13px] font-extrabold text-ink">{teacher.name}</p>
        <p className="mt-0.5 truncate text-[11px] font-medium text-ink-soft">{teacher.title}</p>
        <div className="mt-1.5 flex items-center justify-between">
          <Rating value={teacher.rating} />
          <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-ink-faint">
            <Users className="h-3 w-3" />
            {teacher.students.toLocaleString("en-US")}
          </span>
        </div>
      </div>
    </Link>
  );
}

/** Single-line teacher row (used under a subject heading). */
export function TeacherRow({ teacher }: { teacher: Teacher }) {
  const subject = getSubject(teacher.subjectId);
  return (
    <Link
      href={`/teacher/${teacher.slug}`}
      className="tap flex items-center gap-3 rounded-xl2 bg-surface p-3 shadow-card"
    >
      <Avatar initial={teacher.initial} src={teacher.image} alt={teacher.name} className="h-12 w-12 text-[17px]" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-extrabold text-ink">{teacher.name}</p>
        <p className="truncate text-[11.5px] font-medium text-ink-soft">{subject?.name}</p>
      </div>
      <Rating value={teacher.rating} />
    </Link>
  );
}
