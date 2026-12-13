import Link from "next/link";
import { ChevronRight, CircleUser } from "lucide-react";
import type { Teacher } from "@/lib/mock";
import { getSubject } from "@/lib/mock";
import { editionsLabel, teacherProductCount } from "@/lib/data/store";
import { Avatar, Rating } from "./ui";

/**
 * The app's `TeacherCard` (CMS `card` style, square shape): the portrait on a
 * red panel with a chevron disc, the editions pill, the name and a one-line
 * bio (or the generic role). `wide` fills a grid cell at the directory's
 * 0.68 proportions; otherwise it is a 160px rail card.
 */
export function TeacherCard({ teacher, wide = false }: { teacher: Teacher; wide?: boolean }) {
  const count = teacherProductCount(teacher);
  const role = teacher.bio.trim() || "مدرس";
  return (
    <Link
      href={`/teacher/${teacher.slug}`}
      className={`tap flex flex-col rounded-xl2 bg-surface px-[7px] pb-3 pt-[7px] shadow-card ${
        wide ? "aspect-[0.68] w-full" : "w-[160px] shrink-0"
      }`}
    >
      <div className={`flex justify-center ${wide ? "min-h-0 flex-1" : ""}`}>
        <div className={`relative aspect-square ${wide ? "h-full max-w-full" : "w-full"}`}>
          <div className="h-full w-full overflow-hidden rounded-[18px] bg-gradient-to-br from-brand-500 to-brand-700">
            {teacher.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={teacher.image} alt={teacher.name} className="h-full w-full object-cover object-top" />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <CircleUser className="h-[72px] w-[72px] text-white/35" strokeWidth={1.5} />
              </div>
            )}
          </div>
          <span className="absolute bottom-2.5 end-2 flex h-[30px] w-[30px] items-center justify-center rounded-full border border-white/[0.18] bg-[#141518]/55">
            <ChevronRight className="h-4 w-4 text-white/90" />
          </span>
        </div>
      </div>
      <div className="mt-2.5 shrink-0">
        {count > 0 && (
          <div className="mb-2 flex justify-end">
            <span className="max-w-full truncate rounded-full bg-brand-500 px-2.5 py-1 text-[11px] font-extrabold leading-[1.4] text-white">
              {editionsLabel(count)}
            </span>
          </div>
        )}
        <p className="truncate text-center text-[14.5px] font-extrabold leading-[1.35] text-ink">{teacher.name}</p>
        <p className="mt-0.5 truncate text-center text-[11px] font-medium leading-[1.35] text-ink-soft">{role}</p>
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
