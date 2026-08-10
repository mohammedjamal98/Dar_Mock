"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Zap, Images, ScanLine, BadgeCheck, Store } from "lucide-react";
import { originalCopies } from "@/lib/mock";
import QrGlyph from "@/components/QrGlyph";

/**
 * The camera can't be faked convincingly, so the viewfinder frames a printed QR
 * mock-up: tapping it (or the capture button) "reads" a copy and pushes the
 * thank-you screen. Copies cycle so repeat scans don't always land on the same one.
 */
export default function ScanScreen() {
  const router = useRouter();
  const [reading, setReading] = useState(false);
  const [torch, setTorch] = useState(false);
  const attempt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  const capture = () => {
    if (reading) return;
    setReading(true);
    const copy = originalCopies[attempt.current % originalCopies.length];
    // A beat of "focusing" before the result — the scan should feel like work.
    // The counter only moves on the way out, so the framed code doesn't swap
    // under the sweep line while it is still "reading".
    timer.current = setTimeout(() => {
      attempt.current += 1;
      router.push(`/scan/verified?serial=${encodeURIComponent(copy.serial)}`);
    }, 900);
  };

  const preview = originalCopies[attempt.current % originalCopies.length];

  return (
    <div className="flex h-full flex-col bg-black">
      {/* Camera chrome */}
      <div className="flex items-center gap-2 px-3 py-3 text-white">
        <button
          aria-label="رجوع"
          onClick={() => router.back()}
          className="tap flex h-9 w-9 items-center justify-center rounded-full bg-white/10"
        >
          <ChevronRight className="h-6 w-6" strokeWidth={2.4} />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="text-[16px] font-extrabold">مسح رمز النسخة الأصلية</h1>
          <p className="text-[11.5px] font-medium text-white/60">وجّه الكاميرا على الرمز الموجود على الغلاف</p>
        </div>
        <button
          aria-label="الفلاش"
          onClick={() => setTorch((t) => !t)}
          className={`tap flex h-9 w-9 items-center justify-center rounded-full ${
            torch ? "bg-white text-black" : "bg-white/10 text-white"
          }`}
        >
          <Zap className="h-5 w-5" />
        </button>
      </div>

      {/* Viewfinder */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        {/* Stand-in for the camera feed. */}
        <div className={`absolute inset-0 bg-gradient-to-b from-slate-700 to-black ${torch ? "opacity-90" : "opacity-70"}`} />

        <button onClick={capture} className="tap relative z-10 flex flex-col items-center">
          <div className="relative h-[228px] w-[228px] rounded-3xl bg-white p-6 shadow-card">
            <QrGlyph seed={preview.serial} className="h-full w-full text-slate-700" />
            {/* Sweep line */}
            <span className="pointer-events-none absolute inset-x-6 top-0 h-[3px] rounded-full bg-brand-500/90 shadow-[0_0_14px_3px_rgb(186_32_39/0.6)] scan-sweep" />
          </div>

          {/* Corner brackets */}
          <span className="pointer-events-none absolute -inset-3 rounded-[28px]">
            {[
              "right-0 top-0 border-l-0 border-b-0 rounded-tr-[22px]",
              "left-0 top-0 border-r-0 border-b-0 rounded-tl-[22px]",
              "right-0 bottom-0 border-l-0 border-t-0 rounded-br-[22px]",
              "left-0 bottom-0 border-r-0 border-t-0 rounded-bl-[22px]",
            ].map((pos) => (
              <span key={pos} className={`absolute h-10 w-10 border-4 border-white/85 ${pos}`} />
            ))}
          </span>

          <p className="mt-6 text-[13px] font-bold text-white/85">
            {reading ? "جارٍ قراءة الرمز…" : "اضغط على الرمز لمحاكاة المسح"}
          </p>
        </button>
      </div>

      {/* Actions */}
      <div className="shrink-0 space-y-3 px-4 pb-5 pt-3">
        <div className="flex items-center justify-center gap-8">
          <button
            aria-label="من الصور"
            className="tap flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-white"
          >
            <Images className="h-5 w-5" />
          </button>

          <button
            onClick={capture}
            aria-label="مسح"
            disabled={reading}
            className="tap flex h-[68px] w-[68px] items-center justify-center rounded-full bg-white text-black ring-4 ring-white/25 disabled:opacity-60"
          >
            <ScanLine className="h-8 w-8" strokeWidth={2.2} />
          </button>

          <Link
            href="/scan/verified"
            aria-label="إدخال الكود يدوياً"
            className="tap flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-white"
          >
            <BadgeCheck className="h-5 w-5" />
          </Link>
        </div>

        <p className="text-center text-[11.5px] font-medium text-white/55">
          ما عندك رمز؟{" "}
          <Link href="/agents" className="font-extrabold text-white">
            <Store className="inline h-3.5 w-3.5" /> شوف أقرب وكيل
          </Link>
        </p>
      </div>
    </div>
  );
}
