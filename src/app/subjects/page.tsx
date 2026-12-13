"use client";

import Link from "next/link";
import { BookOpen, BookX } from "lucide-react";
import { subjects } from "@/lib/mock";
import { copy, subjectDescription } from "@/lib/data/store";
import Header from "@/components/Header";
import { EmptyState } from "@/components/ui";

/** The app's `SubjectsBrowseScreen` — every subject as a square tile, three across. */
export default function SubjectsScreen() {
  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title={copy.subjectsTitle} subtitle={copy.subjectsSubtitle} />
      <div className="scroll-area flex-1">
        {subjects.length === 0 ? (
          <EmptyState icon={<BookX className="h-7 w-7" />} title={copy.noSubjects} body={copy.noSubjectsBody} />
        ) : (
          <div className="grid grid-cols-3 gap-x-3 gap-y-4 px-4 pb-6 pt-4">
            {subjects.map((s) => {
              const description = subjectDescription(s);
              return (
                <Link key={s.id} href={`/subject/${s.id}`} className="tap block">
                  <div className={`aspect-square w-full overflow-hidden rounded-xl2 bg-gradient-to-br shadow-card ${s.gradient}`}>
                    {s.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.image} alt={s.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <BookOpen className="h-1/3 w-1/3 text-white" />
                      </div>
                    )}
                  </div>
                  <p className="mt-2 truncate text-center text-[12px] font-semibold leading-[1.2] text-ink">{s.name || "—"}</p>
                  {description && (
                    <p className="truncate text-center text-[11px] font-medium leading-[1.2] text-ink-faint">{description}</p>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
