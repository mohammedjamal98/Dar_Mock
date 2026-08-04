"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Circle, Clock, Plus, CalendarDays, Trash2 } from "lucide-react";
import { scheduleDays, getCourse, timeToMinutes, type StudySession } from "@/lib/mock";
import { useSession } from "@/lib/session";
import Header from "@/components/Header";
import SessionSheet from "@/components/SessionSheet";
import SignInGate from "@/components/SignInGate";
import { EmptyState, Button } from "@/components/ui";

const week = [
  { d: "السبت", n: "12", active: false },
  { d: "الأحد", n: "13", active: false },
  { d: "الاثنين", n: "14", active: true },
  { d: "الثلاثاء", n: "15", active: false },
  { d: "الأربعاء", n: "16", active: false },
  { d: "الخميس", n: "17", active: false },
];

export default function ScheduleScreen() {
  const { isGuest, sessions: seedSessions, mode } = useSession();
  const [list, setList] = useState<StudySession[]>(seedSessions);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const nextId = useRef(1);

  // Reset the board when the demo state changes (a new user starts empty).
  useEffect(() => setList(seedSessions), [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const total = list.length;
  const completed = list.filter((s) => s.done).length;

  // Only days that actually hold sessions, in the canonical week order.
  const days = useMemo(() => scheduleDays.filter((d) => list.some((s) => s.day === d)), [list]);

  const toggle = (id: string) =>
    setList((l) => l.map((s) => (s.id === id ? { ...s, done: !s.done } : s)));

  const remove = (id: string) => {
    setList((l) => l.filter((s) => s.id !== id));
    setToast("تم حذف الجلسة");
    setTimeout(() => setToast(null), 1800);
  };

  const create = (draft: Omit<StudySession, "id">) => {
    setList((l) => [...l, { ...draft, id: `ss-new-${nextId.current++}` }]);
    setToast("تمت إضافة الجلسة ✓");
    setTimeout(() => setToast(null), 1800);
  };

  if (isGuest) {
    return (
      <div className="flex h-full flex-col bg-surface-muted">
        <Header title="جدول المذاكرة" />
        <SignInGate body="سجّل دخولك حتى تنظّم جلسات مذاكرتك وتتابع إنجازك." />
      </div>
    );
  }

  return (
    <div className="relative flex h-full flex-col bg-surface-muted">
      <Header
        title="جدول المذاكرة"
        subtitle={`أنجزت ${completed} من ${total} جلسات`}
        right={
          <button
            onClick={() => setSheetOpen(true)}
            aria-label="إضافة جلسة"
            className="tap flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-white"
          >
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
                  w.active ? "bg-brand-500 text-white shadow-card" : "bg-surface text-ink-soft"
                }`}
              >
                <span className="text-[11px] font-bold">{w.d}</span>
                <span className="text-[16px] font-extrabold">{w.n}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5 px-4 pb-6 pt-3">
          {days.map((day) => (
            <section key={day}>
              <div className="mb-2 flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-brand" />
                <h2 className="text-[14px] font-extrabold text-ink">{day}</h2>
              </div>
              <div className="space-y-2.5">
                {list
                  .filter((s) => s.day === day)
                  .sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start))
                  .map((s) => {
                    const course = getCourse(s.courseId);
                    return (
                      <div key={s.id} className={`flex items-center gap-3 rounded-xl2 bg-surface p-3.5 shadow-card ${s.done ? "opacity-70" : ""}`}>
                        <button onClick={() => toggle(s.id)} className="tap shrink-0" aria-label="تبديل الإنجاز">
                          {s.done ? <CheckCircle2 className="h-7 w-7 text-success" /> : <Circle className="h-7 w-7 text-ink-faint" />}
                        </button>
                        <div className="min-w-0 flex-1">
                          <p className={`truncate text-[14px] font-extrabold text-ink ${s.done ? "line-through" : ""}`}>{s.title}</p>
                          <p className="truncate text-[11.5px] font-medium text-ink-soft">{course?.title}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-bold text-ink-soft">
                          <Clock className="h-3.5 w-3.5" />
                          {s.start}
                        </div>
                        <button onClick={() => remove(s.id)} className="tap shrink-0 text-ink-faint" aria-label="حذف الجلسة">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
              </div>
            </section>
          ))}

          {total === 0 && (
            <div className="pt-6">
              <EmptyState icon={<CalendarDays className="h-7 w-7" />} title="لا توجد جلسات" body="أضف جلسة مذاكرة جديدة ونظّم وقتك." />
              <div className="mx-auto mt-3 w-fit">
                <Button onClick={() => setSheetOpen(true)} variant="primary">
                  <Plus className="h-5 w-5" /> إضافة جلسة
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {toast && (
        <div className="fade-in pointer-events-none absolute inset-x-0 bottom-4 z-30 flex justify-center">
          <span className="rounded-full bg-surface-raised px-4 py-2 text-[12.5px] font-bold text-white shadow-card">{toast}</span>
        </div>
      )}

      {sheetOpen && <SessionSheet onClose={() => setSheetOpen(false)} onCreate={create} />}
    </div>
  );
}
