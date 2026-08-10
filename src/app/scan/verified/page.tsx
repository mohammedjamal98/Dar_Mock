"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ShieldCheck,
  Ticket,
  KeyRound,
  Store,
  BookOpen,
  FileQuestion,
  ChevronLeft,
  PartyPopper,
  Hash,
} from "lucide-react";
import { getOriginalCopy, getTeacher, bankOfCourse, courses, type AccessCode } from "@/lib/mock";
import { useEntitlement } from "@/lib/entitlement";
import { useSession } from "@/lib/session";
import Header from "@/components/Header";
import QrGlyph from "@/components/QrGlyph";
import { Button, Badge } from "@/components/ui";
import { CourseCover } from "@/components/CourseCard";

function VerifiedBody() {
  const serial = useSearchParams().get("serial");
  const copy = serial ? getOriginalCopy(serial) : undefined;
  const { redeem } = useEntitlement();
  const { isGuest } = useSession();

  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const [redeemed, setRedeemed] = useState<AccessCode | null>(null);

  const teacher = copy?.teacherId ? getTeacher(copy.teacherId) : undefined;
  const unlockedCourses = redeemed ? courses.filter((c) => redeemed.courseIds.includes(c.id)) : [];

  const activate = () => {
    const match = redeem(code);
    if (match) {
      setRedeemed(match);
      setError(false);
    } else {
      setError(true);
    }
  };

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title="النسخة الأصلية" subtitle={copy ? "تم التحقق من الرمز" : "تفعيل كود الوصول"} />

      <div className="scroll-area flex-1">
        {/* Thank-you */}
        <div className="bg-gradient-to-b from-brand-500 to-brand-700 px-5 pb-8 pt-6 text-center text-white">
          <span className="pop-in mx-auto mb-3 flex h-[72px] w-[72px] items-center justify-center rounded-full bg-white/15 ring-4 ring-white/20">
            <ShieldCheck className="h-10 w-10" strokeWidth={2.2} />
          </span>
          <h1 className="text-[19px] font-extrabold leading-snug">شكراً لشرائك النسخة الاصلية</h1>
          <p className="mx-auto mt-2 max-w-[280px] text-[12.5px] font-medium leading-relaxed text-white/85">
            شراؤك للنسخة الأصلية يدعم المدرّس ويضمن إلك محتوى صحيح ومحدّث — ويفتح إلك الكورس الإلكتروني الخاص بالملزمة.
          </p>
        </div>

        <div className="-mt-4 space-y-4 px-4 pb-6">
          {/* The scanned copy */}
          {copy && (
            <div className="flex items-center gap-3 rounded-xl2 bg-surface p-3.5 shadow-card">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-surface-sunken p-2 text-ink">
                <QrGlyph seed={copy.serial} className="h-full w-full" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-extrabold text-ink">{copy.title}</p>
                <p className="mt-0.5 truncate text-[11.5px] font-medium text-ink-soft">
                  {teacher ? `${teacher.name} · ` : ""}
                  {copy.editionLabel}
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold tracking-wide text-ink-faint">
                  <Hash className="h-3.5 w-3.5" /> {copy.serial}
                </p>
              </div>
              <Badge tone="green">أصلية ✓</Badge>
            </div>
          )}

          {/* Redeemed → what opened up */}
          {redeemed ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-xl2 border-2 border-success/30 bg-success-50 p-3.5">
                <PartyPopper className="h-6 w-6 shrink-0 text-success" />
                <div className="min-w-0">
                  <p className="text-[14px] font-extrabold text-ink">تم تفعيل الكود 🎉</p>
                  <p className="text-[11.5px] font-medium text-ink-soft">{redeemed.label}</p>
                </div>
              </div>

              <div>
                <h2 className="mb-2 text-[15px] font-extrabold text-ink">
                  {unlockedCourses.length > 1 ? `انفتحت إلك ${unlockedCourses.length} كورسات` : "انفتح إلك الكورس"}
                </h2>
                <div className="space-y-2.5">
                  {unlockedCourses.map((c) => {
                    const bank = bankOfCourse(c.id);
                    return (
                      <div key={c.id} className="overflow-hidden rounded-xl2 bg-surface shadow-card">
                        <Link href={`/course/${c.id}`} className="tap flex items-center gap-3 p-3">
                          <CourseCover course={c} className="h-14 w-14 shrink-0 rounded-2xl" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13.5px] font-extrabold text-ink">{c.title}</p>
                            <p className="mt-0.5 truncate text-[11.5px] font-medium text-ink-soft">
                              {getTeacher(c.teacherId)?.name}
                            </p>
                          </div>
                          <ChevronLeft className="h-5 w-5 shrink-0 text-ink-faint" />
                        </Link>
                        {bank && (
                          <Link
                            href={`/bank/${bank.id}`}
                            className="tap flex items-center gap-2 border-t border-line/5 bg-brand-50 px-3 py-2.5 text-brand"
                          >
                            <FileQuestion className="h-4 w-4 shrink-0" />
                            <span className="flex-1 text-[12px] font-extrabold">بنك الأسئلة الوزارية</span>
                            <ChevronLeft className="h-4 w-4" />
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <Button href="/learn" variant="primary" full>
                <BookOpen className="h-5 w-5" /> روح لكورساتي
              </Button>
            </div>
          ) : isGuest ? (
            /* Guests can see the thank-you, but a code has to land on an account. */
            <div className="rounded-xl2 border-2 border-gold/40 bg-gold-50 p-4">
              <div className="mb-3 flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-fill text-white">
                  <KeyRound className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[14px] font-extrabold text-ink">سجّل دخولك حتى تفعّل الكود</p>
                  <p className="text-[11.5px] font-medium text-ink-soft">حتى يبقى الكورس محفوظ على حسابك</p>
                </div>
              </div>
              <Button href="/onboarding" variant="primary" full>
                تسجيل الدخول
              </Button>
            </div>
          ) : (
            /* The coupon field */
            <div className="rounded-xl2 bg-surface p-4 shadow-card">
              <div className="mb-3 flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand">
                  <Ticket className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[14px] font-extrabold text-ink">أدخل كود الكوبون</p>
                  <p className="text-[11.5px] font-medium text-ink-soft">تلگاه مخدوش داخل الغلاف الأخير للملزمة</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    setError(false);
                  }}
                  onKeyDown={(e) => e.key === "Enter" && activate()}
                  placeholder="مثال: MATH2025"
                  className={`h-11 flex-1 rounded-2xl border-2 bg-surface px-4 text-[14px] font-bold tracking-wide text-ink outline-none ${
                    error ? "border-brand" : "border-line/10 focus:border-brand"
                  }`}
                />
                <button
                  onClick={activate}
                  disabled={!code.trim()}
                  className="tap flex h-11 items-center rounded-2xl bg-brand-500 px-5 text-[14px] font-extrabold text-white disabled:opacity-40"
                >
                  تفعيل
                </button>
              </div>

              {error && <p className="mt-2 text-[12px] font-bold text-brand">الكود غير صحيح، تأكد وحاول مرة أخرى.</p>}

              <Link href="/agents" className="tap mt-3 flex items-center gap-1.5 text-[11.5px] font-medium text-ink-soft">
                <Store className="h-4 w-4 shrink-0 text-brand" /> اشترِ نسخة أصلية من أقرب وكيل
                <span className="font-extrabold text-brand">— شوف الوكلاء</span>
              </Link>
              <p className="mt-1 text-[11px] font-semibold text-gold">
                للتجربة: MATH2025 · PHYS2025 · أو ARAJI2025 للحزمة كاملة
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VerifiedScreen() {
  return (
    <Suspense fallback={<div className="h-full bg-surface-muted" />}>
      <VerifiedBody />
    </Suspense>
  );
}
