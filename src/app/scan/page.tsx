"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, Keyboard, ScanLine, Search, Ticket } from "lucide-react";
import { DEMO_QR, findCourse, resolveQr, teacherName } from "@/lib/data/learning";
import type { Course } from "@/lib/mock";
import QrGlyph from "@/components/QrGlyph";
import { Button } from "@/components/ui";
import { LearningScreen, TextField } from "@/components/learning/LearningKit";

/**
 * `scan_screen.dart`. The cover QR only identifies the copy: a hit opens the
 * course page directly (`LearningFlow.openCourse`), where the locked callout
 * takes the scratch code. A code printed on more than one copy asks first.
 *
 * Mock: tap the viewfinder to "read" the demo cover (DA-2025-MT-084213), or
 * type a serial — DA-2025-PH-031977 opens physics, DA-2025-CH-060518 is the
 * ambiguous one.
 */
export default function ScanPage() {
  const router = useRouter();
  const [manual, setManual] = useState("");
  const [resolving, setResolving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ambiguous, setAmbiguous] = useState<Course | null>(null);

  const open = (c: Course) => router.push(`/course/${c.id}`);

  const resolve = (raw: string) => {
    const payload = raw.trim();
    if (!payload || resolving) return;
    setResolving(true);
    setError(null);
    setAmbiguous(null);
    setTimeout(() => {
      setResolving(false);
      const hit = resolveQr(payload);
      const course = hit && findCourse(hit.courseId);
      if (!hit || !course) return setError("ما لگينا كورس بهذا الرمز، تأكد من الرمز وحاول مرة أخرى.");
      if (hit.ambiguous) return setAmbiguous(course);
      open(course);
    }, 700);
  };

  const rescan = () => {
    setError(null);
    setAmbiguous(null);
  };

  return (
    <LearningScreen title="امسح رمز النسخة الأصلية" subtitle="وجّه الكاميرا نحو الرمز على الغلاف">
      <div className="px-4 pb-8 pt-5">
        {/* Viewfinder */}
        <button
          aria-label="امسح الرمز"
          onClick={() => !error && !ambiguous && resolve(DEMO_QR)}
          className="relative block aspect-square w-full overflow-hidden rounded-3xl bg-surface-raised"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-slate-500/30 via-transparent to-black/40" />
          <div className="absolute left-1/2 top-1/2 flex h-[200px] w-[200px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[20px] border-[3px] border-brand-400">
            <QrGlyph seed={DEMO_QR} className="h-[120px] w-[120px] text-white/25" />
          </div>
          {resolving && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/55">
              <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-white/30 border-t-white" />
            </div>
          )}
        </button>

        {error && (
          <div className="mt-4 rounded-2xl border border-brand/35 bg-brand-50 p-3.5">
            <div className="flex items-start gap-2">
              <CircleAlert className="h-[18px] w-[18px] shrink-0 text-brand" />
              <p className="flex-1 text-[12.5px] font-semibold leading-[1.5] text-ink">{error}</p>
            </div>
            <div className="mt-3">
              <Button variant="soft" full onClick={rescan}>
                <ScanLine className="h-[18px] w-[18px]" /> امسح مرة أخرى
              </Button>
            </div>
          </div>
        )}

        {ambiguous && (
          <div className="mt-4 rounded-2xl border-2 border-gold/40 bg-gold-50 p-3.5">
            <div className="flex items-start gap-2">
              <CircleAlert className="h-[18px] w-[18px] shrink-0 text-gold" />
              <p className="flex-1 text-[12.5px] font-semibold leading-[1.5] text-ink">
                هذا الرمز مطبوع على أكثر من نسخة. تأكد أن هذا هو الكورس اللي تريده.
              </p>
            </div>
            <p className="mt-2.5 text-[14px] font-extrabold leading-[1.35] text-ink">{ambiguous.title}</p>
            <p className="text-[12px] font-medium leading-[1.4] text-ink-soft">{teacherName(ambiguous)}</p>
            <div className="mt-3 space-y-2">
              <Button full onClick={() => open(ambiguous)}>
                افتح الكورس
              </Button>
              <Button variant="ghost" full onClick={rescan}>
                امسح مرة أخرى
              </Button>
            </div>
          </div>
        )}

        {/* Manual entry */}
        <div className="mt-4">
          <p className="text-[14px] font-extrabold text-ink">أو أدخل الرمز يدوياً</p>
          <div className="mt-2 flex">
            <TextField value={manual} onChange={setManual} onSubmit={() => resolve(manual)} placeholder="الرمز المطبوع على الغلاف" icon={Keyboard} ltr />
          </div>
          <div className="mt-2.5">
            <Button full onClick={() => resolve(manual)} disabled={resolving}>
              {resolving ? (
                <span className="h-[18px] w-[18px] animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : (
                <Search className="h-[18px] w-[18px]" />
              )}
              دوّر على الكورس
            </Button>
          </div>
        </div>

        {/* The scratch code is a different thing from the cover QR. */}
        <div className="mt-5 rounded-2xl border border-gold/40 bg-gold-50 p-3.5">
          <div className="flex items-start gap-2">
            <Ticket className="h-[18px] w-[18px] shrink-0 text-gold" />
            <p className="flex-1 text-[13px] font-extrabold leading-[1.4] text-ink">عندك كود مخدوش داخل الملزمة؟</p>
          </div>
          <p className="mt-1.5 text-[12px] font-medium leading-[1.6] text-ink-soft">
            الرمز على الغلاف يفتح صفحة الكورس. لتفعيل الاشتراك استخدم الكود المخدوش داخل الملزمة.
          </p>
          <div className="mt-3">
            <Button href="/redeem" variant="soft" full>
              <Ticket className="h-[18px] w-[18px]" /> فعّل كود الوصول
            </Button>
          </div>
        </div>
      </div>
    </LearningScreen>
  );
}
