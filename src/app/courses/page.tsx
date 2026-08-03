"use client";

import { useMemo, useState } from "react";
import { Search, SearchX } from "lucide-react";
import { courses, subjects, type CourseAccess } from "@/lib/mock";
import Header from "@/components/Header";
import { Chip, EmptyState } from "@/components/ui";
import { CourseCard } from "@/components/CourseCard";

const accessFilters: { id: CourseAccess; label: string }[] = [
  { id: "free", label: "مجاني" },
  { id: "paid", label: "مدفوع" },
  { id: "coupon", label: "بكود" },
];

export default function CoursesScreen() {
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState<string | null>(null);
  const [access, setAccess] = useState<CourseAccess | null>(null);

  const results = useMemo(() => {
    const q = query.trim();
    return courses.filter((c) => {
      if (subject && c.subjectId !== subject) return false;
      if (access && c.access !== access) return false;
      if (q && !c.title.includes(q)) return false;
      return true;
    });
  }, [query, subject, access]);

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title="الكورسات" />
      <div className="scroll-area flex-1">
        <div className="sticky top-0 z-20 bg-surface-muted/95 px-4 pb-3 pt-3 backdrop-blur">
          <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-card">
            <Search className="h-[18px] w-[18px] text-ink-faint" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن كورس..."
              className="w-full bg-transparent text-[13.5px] font-medium text-ink outline-none placeholder:text-ink-faint"
            />
          </div>
          <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 no-scrollbar">
            <Chip as="button" active={subject === null} onClick={() => setSubject(null)}>
              كل المواد
            </Chip>
            {subjects.map((s) => (
              <Chip key={s.id} as="button" active={subject === s.id} onClick={() => setSubject(s.id)}>
                {s.name}
              </Chip>
            ))}
          </div>
          <div className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 no-scrollbar">
            <Chip as="button" active={access === null} onClick={() => setAccess(null)}>
              كل الأنواع
            </Chip>
            {accessFilters.map((a) => (
              <Chip key={a.id} as="button" active={access === a.id} onClick={() => setAccess(access === a.id ? null : a.id)}>
                {a.label}
              </Chip>
            ))}
          </div>
        </div>

        <div className="px-4 pt-3">
          {results.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {results.map((c) => (
                <CourseCard key={c.id} course={c} wide />
              ))}
            </div>
          ) : (
            <EmptyState icon={<SearchX className="h-7 w-7" />} title="لا توجد نتائج" body="جرّب كلمات مختلفة أو أزل الفلاتر." />
          )}
        </div>
      </div>
    </div>
  );
}
