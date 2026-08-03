"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import {
  ChevronRight,
  Play,
  Pause,
  Volume2,
  Maximize,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  ChevronLeft,
} from "lucide-react";
import { findLesson, getTeacher } from "@/lib/mock";
import { Avatar, Button, Badge } from "@/components/ui";

export default function LessonScreen({ params }: { params: { id: string } }) {
  const router = useRouter();
  const found = findLesson(params.id);
  const [playing, setPlaying] = useState(false);
  if (!found) return notFound();

  const { course, lesson } = found;
  const teacher = getTeacher(course.teacherId);
  const flat = course.modules.flatMap((m) => m.lessons);
  const idx = flat.findIndex((l) => l.id === lesson.id);
  const next = flat[idx + 1];

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Video */}
      <div className="relative aspect-video w-full shrink-0 bg-ink">
        <button
          onClick={() => router.back()}
          aria-label="رجوع"
          className="tap absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur"
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        <button
          onClick={() => setPlaying((p) => !p)}
          className="tap absolute inset-0 flex items-center justify-center"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur">
            {playing ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8 translate-x-0.5" />}
          </span>
        </button>

        {/* Fake controls */}
        <div className="absolute inset-x-0 bottom-0 p-3">
          <div className="mb-2 h-1 w-full overflow-hidden rounded-full bg-white/25">
            <div className="h-full rounded-full bg-brand" style={{ width: playing ? "42%" : `${lesson.progressPct}%` }} />
          </div>
          <div className="flex items-center justify-between text-[11px] font-semibold text-white/85">
            <div className="flex items-center gap-3">
              <Volume2 className="h-4 w-4" />
              <span className="tabular-nums">
                {playing ? "06:12" : "00:00"} / {lesson.durationMin}:00
              </span>
            </div>
            <Maximize className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="scroll-area flex-1">
        <div className="space-y-5 p-4">
          <div>
            <p className="text-[12px] font-semibold text-ink-faint">{course.title}</p>
            <h1 className="mt-0.5 text-[18px] font-extrabold leading-snug text-ink">{lesson.title}</h1>
            <div className="mt-2 flex items-center gap-2">
              <Badge tone="gray"><Clock className="h-3.5 w-3.5" /> {lesson.durationMin} دقيقة</Badge>
              {lesson.progressPct >= 100 ? (
                <Badge tone="green"><CheckCircle2 className="h-3.5 w-3.5" /> مكتمل</Badge>
              ) : (
                <Badge tone="amber">قيد المتابعة</Badge>
              )}
            </div>
          </div>

          <Link href={`/course/${course.id}`} className="flex items-center gap-3 rounded-xl2 bg-surface-muted p-3">
            <Avatar initial={teacher?.initial ?? "؟"} className="h-10 w-10 text-[15px]" />
            <div className="flex-1">
              <p className="text-[13px] font-extrabold text-ink">{teacher?.name}</p>
              <p className="text-[11px] font-medium text-ink-soft">اذهب إلى صفحة الكورس</p>
            </div>
            <ChevronLeft className="h-5 w-5 text-ink-faint" />
          </Link>

          {/* Attachments */}
          <div>
            <h2 className="mb-2 text-[14px] font-extrabold text-ink">المرفقات</h2>
            <div className="flex items-center gap-3 rounded-xl2 bg-white p-3 shadow-card">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand">
                <FileText className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="text-[13px] font-bold text-ink">ملزمة الدرس.pdf</p>
                <p className="text-[11px] font-medium text-ink-faint">1.4 MB</p>
              </div>
              <Button variant="soft" onClick={() => {}}>تحميل</Button>
            </div>
          </div>

          {/* Up next */}
          <div>
            <h2 className="mb-2 text-[14px] font-extrabold text-ink">التالي في الكورس</h2>
            <div className="space-y-1 rounded-xl2 bg-white p-1.5 shadow-card">
              {flat.slice(idx + 1, idx + 4).map((l) => (
                <Link key={l.id} href={`/lesson/${l.id}`} className="tap flex items-center gap-3 rounded-2xl p-2">
                  <Circle className="h-4 w-4 text-ink-faint" />
                  <span className="flex-1 truncate text-[13px] font-bold text-ink">{l.title}</span>
                  <span className="text-[11px] font-semibold text-ink-faint">{l.durationMin} د</span>
                </Link>
              ))}
              {idx + 1 >= flat.length && (
                <p className="p-3 text-center text-[12.5px] font-medium text-ink-faint">هذا آخر درس في الكورس 🎉</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-black/5 bg-white p-3">
        {next ? (
          <Button href={`/lesson/${next.id}`} variant="primary" full>
            الدرس التالي <ChevronLeft className="h-5 w-5" />
          </Button>
        ) : (
          <Button href={`/course/${course.id}`} variant="dark" full>
            <CheckCircle2 className="h-5 w-5" /> إنهاء الكورس
          </Button>
        )}
      </div>
    </div>
  );
}
