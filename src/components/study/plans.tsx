"use client";

import { useState } from "react";
import {
  Bell,
  BellOff,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Circle,
  CircleAlert,
  CircleCheckBig,
  Clock,
  GraduationCap,
  Hourglass,
  Info,
  ListChecks,
  Lock,
  Pencil,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  addDays,
  courseTitle,
  formatDate,
  formatTime,
  fromInputDate,
  minutesLabel,
  planSessionCount,
  reminderLabel,
  sameDay,
  toInputDate,
  weekdayLabel,
  type CalendarSession,
  type StudyPlan,
} from "@/lib/data/study";
import { Button, ProgressBar } from "@/components/ui";
import { Sheet, StudyBadge, StudyChip } from "./kit";

// ── StudyPlanCard ────────────────────────────────────────────────────────────

const Meta = ({ icon: Icon, label }: { icon: LucideIcon; label: string }) => (
  <span className="inline-flex items-center gap-1 pe-1.5">
    <Icon className="h-3 w-3 text-ink-faint" />
    <span className="text-[11px] font-bold leading-[1.2] text-ink-soft">{label}</span>
  </span>
);

export function StudyPlanCard({ plan, following, onClick }: { plan: StudyPlan; following: boolean; onClick: () => void }) {
  const locked = !plan.canAdopt && !following;
  const sub = courseTitle(plan.courseId) ?? plan.subjectName;
  return (
    <button onClick={onClick} className="tap block w-full rounded-xl2 bg-surface p-3.5 text-start shadow-card">
      <div className="flex items-start gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] ${
            locked ? "bg-surface-sunken text-ink-faint" : "bg-gradient-to-br from-brand-500 to-brand-700 text-white"
          }`}
        >
          {locked ? <Lock className="h-5 w-5" /> : <CalendarCheck className="h-5 w-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-[14.5px] font-extrabold leading-[1.35] text-ink">{plan.title || "خطة مذاكرة"}</p>
          {sub && <p className="mt-0.5 truncate text-[11.5px] font-medium text-ink-soft">{sub}</p>}
        </div>
        {following ? (
          <StudyBadge tone="green" icon={Check}>
            متابِع
          </StudyBadge>
        ) : (
          locked && (
            <StudyBadge tone="gray" icon={Lock}>
              مقفلة
            </StudyBadge>
          )
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-y-1.5">
        <Meta icon={CalendarDays} label={`${plan.durationDays} يوم`} />
        <Meta icon={ListChecks} label={`${planSessionCount(plan)} جلسة`} />
        {plan.stageName && <Meta icon={GraduationCap} label={plan.stageName} />}
        {plan.fixedStartDate && <Meta icon={CalendarClock} label={`تبدأ ${formatDate(fromInputDate(plan.fixedStartDate))}`} />}
      </div>
      {locked && plan.denyReason && (
        <div className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-surface-muted px-2.5 py-2">
          <Info className="mt-0.5 h-[13px] w-[13px] shrink-0 text-ink-soft" />
          <p className="flex-1 text-[11.5px] font-medium leading-[1.5] text-ink-soft">{plan.denyReason}</p>
        </div>
      )}
    </button>
  );
}

// ── WeekStrip ────────────────────────────────────────────────────────────────

export function WeekStrip({
  weekStart,
  sessions,
  selectedDay,
  onSelectDay,
  onShiftWeek,
  onToday,
}: {
  weekStart: Date;
  sessions: CalendarSession[];
  selectedDay: Date | null;
  onSelectDay: (d: Date) => void;
  onShiftWeek: (delta: number) => void;
  onToday: () => void;
}) {
  const today = new Date();
  const week = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const containsToday = week.some((d) => sameDay(d, today));

  return (
    <div className="bg-surface-muted pb-2 pt-2.5">
      <div className="flex items-center px-3">
        {/* RTL: the "previous" arrow sits at the start and points right. */}
        <ArrowButton icon={ChevronRight} onClick={() => onShiftWeek(-1)} label="الأسبوع السابق" />
        <p className="flex-1 text-center text-[12px] font-bold leading-[1.2] text-ink-soft">
          {formatDate(week[0])} — {formatDate(week[6])}
        </p>
        <ArrowButton icon={ChevronLeft} onClick={() => onShiftWeek(1)} label="الأسبوع التالي" />
      </div>
      {!containsToday && (
        <div className="mt-2 flex justify-center">
          <StudyChip icon={CalendarDays} onClick={onToday}>
            الأسبوع الحالي
          </StudyChip>
        </div>
      )}
      <div className="mt-2.5 flex h-[66px] gap-2 overflow-x-auto px-4 no-scrollbar">
        {week.map((day) => {
          const daySessions = sessions.filter((s) => sameDay(s.scheduledAt, day));
          const isToday = sameDay(day, today);
          const selected = !!selectedDay && sameDay(selectedDay, day);
          const allDone = daySessions.length > 0 && daySessions.every((s) => s.status === "completed");
          return (
            <button
              key={day.toISOString()}
              onClick={() => onSelectDay(day)}
              className={`tap flex w-[52px] shrink-0 flex-col items-center rounded-2xl py-2 ${
                selected ? "bg-brand-500 shadow-card" : isToday ? "border-[1.5px] border-brand bg-surface" : "bg-surface"
              }`}
            >
              <span className={`max-w-full truncate px-0.5 text-[10.5px] font-bold leading-[1.2] ${selected ? "text-white" : "text-ink-soft"}`}>
                {weekdayLabel(day)}
              </span>
              <span className={`mt-0.5 text-[16px] font-extrabold leading-[1.2] ${selected ? "text-white" : isToday ? "text-brand" : "text-ink"}`}>
                {day.getDate()}
              </span>
              <span className="mt-1 flex h-2 items-center">
                {daySessions.length > 0 &&
                  (allDone ? (
                    <Check className={`h-2.5 w-2.5 ${selected ? "text-white" : "text-success"}`} strokeWidth={3} />
                  ) : (
                    <span className={`h-[5px] w-[5px] rounded-full ${selected ? "bg-white" : "bg-brand-500"}`} />
                  ))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ArrowButton({ icon: Icon, onClick, label }: { icon: LucideIcon; onClick: () => void; label: string }) {
  return (
    <button onClick={onClick} aria-label={label} className="tap flex h-8 w-8 items-center justify-center rounded-full bg-surface text-ink-soft">
      <Icon className="h-[17px] w-[17px]" />
    </button>
  );
}

// ── StudySessionRow ──────────────────────────────────────────────────────────

const Pill = ({ icon: Icon, label }: { icon: LucideIcon; label: string }) => (
  <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2 py-[3px]">
    <Icon className="h-[11px] w-[11px] text-ink-soft" />
    <span className="text-[10.5px] font-bold leading-[1.2] text-ink-soft">{label}</span>
  </span>
);

export function StudySessionRow({
  session,
  onComplete,
  onEdit,
  onCancel,
}: {
  session: CalendarSession;
  onComplete: () => void;
  onEdit: () => void;
  onCancel: () => void;
}) {
  const done = session.status === "completed";
  const missed = session.status === "missed";
  const canAct = session.status === "planned";
  const sub = session.lessonTitle ?? session.courseTitle;
  const tick = done ? <CircleCheckBig className="h-[26px] w-[26px] text-success" /> : <Circle className="h-[26px] w-[26px] text-ink-faint" />;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onEdit}
      className="tap flex cursor-pointer items-start gap-2.5 rounded-2xl bg-surface p-3 shadow-card"
    >
      <div className={done ? "opacity-75" : undefined}>
        {/* No tap target once it is done — completing is one-way. */}
        {done || !canAct ? (
          <div className="pt-0.5">{tick}</div>
        ) : (
          <button
            aria-label="إنجاز"
            onClick={(e) => {
              e.stopPropagation();
              onComplete();
            }}
            className="tap pt-0.5"
          >
            {tick}
          </button>
        )}
      </div>
      <div className={`min-w-0 flex-1 ${done ? "opacity-75" : ""}`}>
        <p className={`line-clamp-2 text-[14px] font-extrabold leading-[1.35] text-ink ${done ? "line-through" : ""}`}>{session.title || "جلسة مذاكرة"}</p>
        {sub && <p className="mt-0.5 truncate text-[11.5px] font-medium leading-[1.3] text-ink-soft">{sub}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Pill icon={Clock} label={formatTime(session.scheduledAt)} />
          {session.durationMinutes > 0 && <Pill icon={Hourglass} label={minutesLabel(session.durationMinutes)} />}
          {session.reminderMinutesBefore !== null && <Pill icon={Bell} label={reminderLabel(session.reminderMinutesBefore)} />}
          {missed && (
            <StudyBadge tone="amber" icon={CircleAlert}>
              فاتتك
            </StudyBadge>
          )}
          {session.isCustomised && !done && (
            <StudyBadge tone="gray" icon={Pencil}>
              معدّلة
            </StudyBadge>
          )}
        </div>
      </div>
      {canAct && (
        <button
          aria-label="إلغاء الجلسة"
          onClick={(e) => {
            e.stopPropagation();
            onCancel();
          }}
          className="tap p-1 text-ink-faint"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

// ── StudyStatsCard ───────────────────────────────────────────────────────────

export function StudyStatsCard({ sessions }: { sessions: CalendarSession[] }) {
  const count = (s: CalendarSession["status"]) => sessions.filter((x) => x.status === s).length;
  const completed = count("completed");
  const planned = count("planned");
  const missed = count("missed");
  const cancelled = count("cancelled");
  if (completed + planned + missed + cancelled === 0) return <div className="h-2" />;
  const completedMinutes = sessions.filter((s) => s.status === "completed").reduce((n, s) => n + s.durationMinutes, 0);
  const plannedMinutes = sessions.filter((s) => s.status !== "cancelled").reduce((n, s) => n + s.durationMinutes, 0);
  const ratio = plannedMinutes > 0 ? Math.min(1, completedMinutes / plannedMinutes) : null;

  const tally = (label: string, v: number) => (
    <div className="flex-1 text-center">
      <p className="text-[15px] font-extrabold leading-[1.2] text-ink">{v}</p>
      <p className="mt-0.5 truncate text-[10.5px] font-medium leading-[1.2] text-ink-faint">{label}</p>
    </div>
  );

  return (
    <div className="mt-2 rounded-xl2 bg-surface p-3.5 shadow-card">
      <div className="flex items-end">
        <div className="flex-1">
          <p className="text-[11.5px] font-bold text-ink-soft">ذاكرت هذا الأسبوع</p>
          <p className="mt-1 text-[20px] font-extrabold leading-[1.2] text-ink">{minutesLabel(completedMinutes)}</p>
        </div>
        <p className="text-[11.5px] font-medium text-ink-faint">من {minutesLabel(plannedMinutes)} مخططة</p>
      </div>
      {ratio !== null && <ProgressBar value={ratio * 100} className="mt-2.5" />}
      <div className="mt-3 flex">
        {tally("منجزة", completed)}
        {tally("مخططة", planned)}
        {tally("فائتة", missed)}
        {tally("ملغاة", cancelled)}
      </div>
    </div>
  );
}

// ── SessionEditSheet ─────────────────────────────────────────────────────────

const DURATIONS = [15, 30, 45, 60, 90, 120];
const REMINDERS: (number | null)[] = [null, 0, 10, 30, 60];

export interface SessionEdit {
  title: string;
  notes: string;
  scheduledAt: Date;
  durationMinutes: number;
  reminderMinutesBefore: number | null;
}

export function SessionEditSheet({ session, onClose, onSave }: { session: CalendarSession; onClose: () => void; onSave: (e: SessionEdit) => void }) {
  const [title, setTitle] = useState(session.title);
  const [notes, setNotes] = useState(session.notes ?? "");
  const [date, setDate] = useState(toInputDate(session.scheduledAt));
  const [time, setTime] = useState(formatTime(session.scheduledAt));
  const [duration, setDuration] = useState(session.durationMinutes > 0 ? session.durationMinutes : 60);
  const [reminder, setReminder] = useState<number | null>(session.reminderMinutesBefore);
  const [error, setError] = useState<string | null>(null);

  const durations = DURATIONS.includes(duration) ? DURATIONS : [...DURATIONS, duration].sort((a, b) => a - b);
  const reminders = reminder === null || REMINDERS.includes(reminder) ? REMINDERS : [...REMINDERS, reminder];

  const submit = () => {
    const t = title.trim();
    if (!t) return setError("اكتب عنوان الجلسة.");
    if (t.length > 300) return setError("العنوان طويل جدًا (٣٠٠ حرف كحد أقصى).");
    if (notes.length > 2000) return setError("الملاحظات طويلة جدًا (٢٠٠٠ حرف كحد أقصى).");
    const d = fromInputDate(date);
    const [h, m] = time.split(":").map(Number);
    onSave({
      title: t,
      notes: notes.trim(),
      scheduledAt: new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m),
      durationMinutes: duration,
      reminderMinutesBefore: reminder,
    });
  };

  const label = (text: string) => <p className="mb-1.5 text-[12px] font-bold text-ink-soft">{text}</p>;
  const field = "w-full rounded-2xl border border-line/10 bg-surface px-3 py-2.5 text-ink outline-none focus:border-brand";

  return (
    <Sheet onClose={onClose}>
      <div className="mb-3.5 flex items-center">
        <h2 className="flex-1 text-[16px] font-extrabold text-ink">تعديل الجلسة</h2>
        <button onClick={onClose} aria-label="إغلاق" className="tap flex h-8 w-8 items-center justify-center rounded-full bg-surface-muted text-ink-soft">
          <X className="h-[15px] w-[15px]" />
        </button>
      </div>

      {label("عنوان الجلسة")}
      <input
        value={title}
        maxLength={300}
        onChange={(e) => {
          setTitle(e.target.value);
          setError(null);
        }}
        placeholder="مثلاً: مراجعة المشتقات"
        className={`${field} text-[14px] font-bold placeholder:font-medium placeholder:text-ink-faint`}
      />

      <div className="mt-3.5">{label("ملاحظات")}</div>
      <textarea
        value={notes}
        rows={3}
        maxLength={2000}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="أي شيء تحب تتذكره قبل ما تبدأ"
        className={`${field} resize-none text-[13.5px] font-medium placeholder:text-ink-faint`}
      />

      <div className="mt-3.5 flex gap-2.5">
        <div className="flex-1">
          {label("التاريخ")}
          <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className={`${field} text-[13.5px] font-bold`} />
        </div>
        <div className="flex-1">
          {label("الوقت")}
          <input type="time" value={time} onChange={(e) => e.target.value && setTime(e.target.value)} className={`${field} text-[13.5px] font-bold`} />
        </div>
      </div>

      <div className="mt-3.5">{label("المدة")}</div>
      <div className="flex flex-wrap gap-2">
        {durations.map((m) => (
          <StudyChip key={m} active={duration === m} onClick={() => setDuration(m)}>
            {minutesLabel(m)}
          </StudyChip>
        ))}
      </div>

      <div className="mt-3.5">{label("التذكير")}</div>
      <div className="flex flex-wrap gap-2">
        {reminders.map((m) => (
          <StudyChip key={String(m)} active={reminder === m} icon={m === null ? BellOff : Bell} onClick={() => setReminder(m)}>
            {reminderLabel(m)}
          </StudyChip>
        ))}
      </div>
      <p className="mt-1.5 text-[11px] font-medium leading-[1.5] text-ink-faint">
        التذكير يصلك كإشعار من التطبيق في وقته — ما تحتاج تضبط منبّه على جهازك.
      </p>

      {error && (
        <div className="mt-3 flex items-center gap-1.5">
          <CircleAlert className="h-[15px] w-[15px] text-brand" />
          <p className="flex-1 text-[12px] font-bold text-brand">{error}</p>
        </div>
      )}

      <div className="mt-4 flex gap-2.5">
        <div className="flex-1">
          <Button variant="ghost" full onClick={onClose}>
            إلغاء
          </Button>
        </div>
        <div className="flex-1">
          <Button full onClick={submit}>
            حفظ
          </Button>
        </div>
      </div>
    </Sheet>
  );
}

