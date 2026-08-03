"use client";

import { useState } from "react";
import { CheckCircle2, Circle, Clock, Plus, CalendarDays } from "lucide-react";
import { sessions as seedSessions, getCourse } from "@/lib/mock";
import Header from "@/components/Header";
import { EmptyState } from "@/components/ui";

const week = [
  { d: "السبت", n: "12", active: false },
  { d: "الأحد", n: "13", active: false },
  { d: "الاثنين", n: "14", active: true },
  { d: "الثلاثاء", n: "15", active: false },
  { d: "الأربعاء", n: "16", active: false },
  { d: "الخميس", n: "17", active: false },
];

export default function ScheduleScreen() {
  const [done, setDone] = useState<Record<string, boolean>>(
    Object.fromEntries(seedSessions.map((s) => [s.id, s.done]))
  );

  const days = Array.from(new Set(seedSessions.map((s) => s.day)));
  const total = seedSessions.length;
  const completed = Object.values(done).filter(Boolean).length;

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header
        title="جدول المذاكرة"
        subtitle={`أنجزت ${completed} من ${total} جلسات`}
        right={
          <button className="tap flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white">
            <Plus className="h-5 w-5" />
          </button>
        }
      />
      <div className="scroll-area flex-1">
        <div className="sticky top-0 z-20 bg-surface-muted/95 px-4 pb-2 pt-3 backdrop-blur">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 no-scrollbar">
            {week.map((w) => (
              <div
                key={w.n}
                className={`flex w-[52px] shrink-0 flex-col items-center gap-1 rounded-2xl py-2.5 ${
                  w.active ? "bg-brand text-white shadow-card" : "bg-white text-ink-soft"
                }`}
              >
                <span className="text-[11px] font-bold">{w.d}</span>
                <span className="text-[16px] font-extrabold">{w.n}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5 px-4 pt-3">
          {days.map((day) => (
            <section key={day}>
              <div className="mb-2 flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-brand" />
                <h2 className="text-[14px] font-extrabold text-ink">{day}</h2>
              </div>
              <div className="space-y-2.5">
                {seedSessions
                  .filter((s) => s.day === day)
                  .map((s) => {
                    const course = getCourse(s.courseId);
                    const isDone = done[s.id];
                    return (
                      <div key={s.id} className={`flex items-center gap-3 rounded-xl2 bg-white p-3.5 shadow-card ${isDone ? "opacity-70" : ""}`}>
                        <button onClick={() => setDone((d) => ({ ...d, [s.id]: !d[s.id] }))} className="tap shrink-0" aria-label="تبديل الإنجاز">
                          {isDone ? <CheckCircle2 className="h-7 w-7 text-emerald-500" /> : <Circle className="h-7 w-7 text-ink-faint" />}
                        </button>
                        <div className="min-w-0 flex-1">
                          <p className={`truncate text-[14px] font-extrabold text-ink ${isDone ? "line-through" : ""}`}>{s.title}</p>
                          <p className="truncate text-[11.5px] font-medium text-ink-soft">{course?.title}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-bold text-ink-soft">
                          <Clock className="h-3.5 w-3.5" />
                          {s.start}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </section>
          ))}

          {total === 0 && <EmptyState icon={<CalendarDays className="h-7 w-7" />} title="لا توجد جلسات" body="أضف جلسة مذاكرة جديدة." />}
        </div>
      </div>
    </div>
  );
}
