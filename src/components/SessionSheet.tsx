"use client";

import { useState } from "react";
import { X, AlertCircle } from "lucide-react";
import { courses, scheduleDays, formatTimeLabel, type StudySession } from "@/lib/mock";
import { Chip, Button } from "./ui";

/** Bottom sheet for creating a study session. Mounted only while open. */
export default function SessionSheet({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (session: Omit<StudySession, "id">) => void;
}) {
  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState(courses[0].id);
  const [day, setDay] = useState(scheduleDays[0]);
  const [start, setStart] = useState("17:00");
  const [end, setEnd] = useState("18:00");
  const [error, setError] = useState<string | null>(null);

  function submit() {
    if (!title.trim()) return setError("اكتب عنوان الجلسة.");
    if (!start || !end) return setError("حدّد وقت البداية والنهاية.");
    if (end <= start) return setError("وقت النهاية لازم يكون بعد البداية.");

    onCreate({
      title: title.trim(),
      courseId,
      day,
      start: formatTimeLabel(start),
      end: formatTimeLabel(end),
      done: false,
    });
    onClose();
  }

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <button aria-label="إغلاق" onClick={onClose} className="fade-in absolute inset-0 bg-black/50" />

      <div className="sheet-in relative max-h-full overflow-y-auto rounded-t-[28px] bg-surface p-4 pb-5 no-scrollbar">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line/10" />

        <div className="mb-4 flex items-center gap-2">
          <h2 className="flex-1 text-[16px] font-extrabold text-ink">جلسة مذاكرة جديدة</h2>
          <button onClick={onClose} className="tap flex h-8 w-8 items-center justify-center rounded-full bg-surface-muted text-ink-soft">
            <X className="h-4 w-4" />
          </button>
        </div>

        <label className="mb-1 block text-[12px] font-bold text-ink-soft">عنوان الجلسة</label>
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError(null);
          }}
          placeholder="مثلاً: مراجعة المشتقات"
          className="mb-3.5 h-12 w-full rounded-2xl bg-surface-muted px-4 text-[14px] font-bold text-ink outline-none placeholder:font-medium placeholder:text-ink-faint"
        />

        <label className="mb-1 block text-[12px] font-bold text-ink-soft">الكورس</label>
        <select
          value={courseId}
          onChange={(e) => setCourseId(e.target.value)}
          className="mb-3.5 h-12 w-full rounded-2xl bg-surface-muted px-4 text-[13.5px] font-bold text-ink outline-none"
        >
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>

        <label className="mb-1 block text-[12px] font-bold text-ink-soft">اليوم</label>
        <div className="-mx-4 mb-3.5 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar">
          {scheduleDays.map((d) => (
            <Chip key={d} as="button" active={day === d} onClick={() => setDay(d)}>
              {d}
            </Chip>
          ))}
        </div>

        <div className="mb-3.5 grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-[12px] font-bold text-ink-soft">من</label>
            <input
              type="time"
              value={start}
              onChange={(e) => {
                setStart(e.target.value);
                setError(null);
              }}
              dir="ltr"
              className="h-12 w-full rounded-2xl bg-surface-muted px-4 text-center text-[14px] font-bold text-ink outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-bold text-ink-soft">إلى</label>
            <input
              type="time"
              value={end}
              onChange={(e) => {
                setEnd(e.target.value);
                setError(null);
              }}
              dir="ltr"
              className="h-12 w-full rounded-2xl bg-surface-muted px-4 text-center text-[14px] font-bold text-ink outline-none"
            />
          </div>
        </div>

        {error && (
          <p className="mb-3 flex items-center gap-1.5 text-[12px] font-bold text-brand">
            <AlertCircle className="h-4 w-4 shrink-0" /> {error}
          </p>
        )}

        <div className="flex gap-2.5">
          <Button onClick={onClose} variant="ghost" full>
            إلغاء
          </Button>
          <Button onClick={submit} variant="primary" full>
            إضافة الجلسة
          </Button>
        </div>
      </div>
    </div>
  );
}
