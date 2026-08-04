"use client";

import { useMemo, useState } from "react";
import { Search, SearchX } from "lucide-react";
import { teachers, taughtSubjects } from "@/lib/mock";
import Header from "@/components/Header";
import { Chip, EmptyState } from "@/components/ui";
import { TeacherCard } from "@/components/TeacherCard";

export default function TeachersScreen() {
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState<string | null>(null);
  const subjectFilters = taughtSubjects();

  const results = useMemo(() => {
    const q = query.trim();
    return teachers.filter((t) => {
      if (subject && t.subjectId !== subject) return false;
      if (q && !t.name.includes(q) && !t.title.includes(q)) return false;
      return true;
    });
  }, [query, subject]);

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title="نخبة المدرسين" subtitle={`${teachers.length} مدرّس بكل المواد`} />
      <div className="scroll-area flex-1">
        <div className="sticky top-0 z-20 bg-surface-muted/95 px-4 pb-3 pt-3 backdrop-blur">
          <div className="flex items-center gap-2 rounded-2xl bg-surface px-4 py-3 shadow-card">
            <Search className="h-[18px] w-[18px] text-ink-faint" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن مدرّس..."
              className="w-full bg-transparent text-[13.5px] font-medium text-ink outline-none placeholder:text-ink-faint"
            />
          </div>
          <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 no-scrollbar">
            <Chip as="button" active={subject === null} onClick={() => setSubject(null)}>
              كل المواد
            </Chip>
            {subjectFilters.map((s) => (
              <Chip key={s.id} as="button" active={subject === s.id} onClick={() => setSubject(s.id)}>
                {s.name}
              </Chip>
            ))}
          </div>
        </div>

        <div className="px-4 pb-6 pt-3">
          {results.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {results.map((t) => (
                <TeacherCard key={t.id} teacher={t} wide />
              ))}
            </div>
          ) : (
            <EmptyState icon={<SearchX className="h-7 w-7" />} title="لا يوجد مدرّس" body="جرّب اسم ثاني أو أزل الفلتر." />
          )}
        </div>
      </div>
    </div>
  );
}
