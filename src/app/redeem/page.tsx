"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarClock, CircleAlert, KeyRound, PartyPopper, Receipt, ShieldCheck, Store, Ticket, type LucideIcon } from "lucide-react";
import { useEntitlement, type Redemption } from "@/lib/entitlement";
import { useSession } from "@/lib/session";
import { findCourse } from "@/lib/data/learning";
import { Button } from "@/components/ui";
import { LearnSignInGate, LearningScreen, TextField } from "@/components/learning/LearningKit";

/**
 * `redeem_card_screen.dart` — the one control that grants access. Opened from a
 * course (`?course=<id>`) the card is narrowed to that course; opened bare it
 * grants everything the card covers. Demo codes: MATH2025 · PHYS2025 ·
 * CHEM2025 · BIO2025 · ARAJI2025 (bundle).
 */
export default function RedeemPage() {
  return (
    <Suspense fallback={<LearningScreen title="تفعيل كود الوصول">{null}</LearningScreen>}>
      <RedeemScreen />
    </Suspense>
  );
}

function RedeemScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const course = findCourse(params.get("course") ?? "");
  const { signedIn } = useSession();
  const { redeemCard } = useEntitlement();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [usage, setUsage] = useState<Redemption | null>(null);

  const submit = () => {
    if (busy) return;
    setBusy(true);
    setTimeout(() => {
      const res = redeemCard(code, course?.id);
      setBusy(false);
      if (res.ok) setUsage(res.usage);
      else setError(res.message);
    }, 600);
  };

  if (usage)
    return (
      <LearningScreen title="تفعيل كود الوصول" subtitle={course?.title}>
        <div className="flex flex-col px-4 py-8">
          <div className="pop-in mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-success-50 text-success">
            <PartyPopper className="h-[46px] w-[46px]" />
          </div>
          <p className="mt-5 text-center text-[20px] font-extrabold leading-[1.4] text-ink">تم تفعيل الكود 🎉</p>
          <p className="mt-2 text-center text-[13.5px] font-medium leading-[1.75] text-ink-soft">
            {course
              ? `صار عندك وصول لـ «${course.title}»، ومدة الوصول مبيّنة بالأسفل.`
              : "اشتراكك فعّال الآن، وانفتحت إلك الكورسات اللي يشملها هذا الكرت."}
          </p>
          <div className="mt-5 space-y-2.5 rounded-[20px] bg-surface p-4 shadow-card">
            <ReceiptRow icon={Ticket} label="الكود" value={usage.code} />
            <ReceiptRow icon={CalendarClock} label="الوصول لغاية" value={usage.expiresAt ?? "بدون تاريخ انتهاء"} emphasis />
          </div>
          <div className="mt-5 space-y-2.5">
            <Button href="/subscriptions" full>
              <Receipt className="h-[18px] w-[18px]" /> اشتراكاتي
            </Button>
            <Button variant="ghost" full onClick={() => router.back()}>
              تم
            </Button>
          </div>
        </div>
      </LearningScreen>
    );

  return (
    <LearningScreen title="تفعيل كود الوصول" subtitle={course?.title}>
      <div className="bg-gradient-to-br from-brand-500 to-brand-700 px-5 pb-8 pt-6 text-center text-white">
        <div className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full border-4 border-white/20 bg-white/15">
          <ShieldCheck className="h-[38px] w-[38px]" />
        </div>
        <p className="mt-3 text-[19px] font-extrabold leading-[1.4]">شكراً لشرائك النسخة الاصلية</p>
        <p className="mx-auto mt-2 max-w-[280px] text-[12.5px] font-medium leading-[1.75] text-white/85">
          شراؤك للنسخة الأصلية يدعم المدرّس ويضمن إلك محتوى صحيح ومحدّث — ويفتح إلك الكورس الإلكتروني الخاص بالملزمة.
        </p>
      </div>

      <div className="-mt-4 px-4 pb-6">
        {!signedIn ? (
          <div className="rounded-[20px] bg-surface py-2 shadow-card">
            <LearnSignInGate
              inline
              title="سجّل دخولك حتى تفعّل الكود"
              body="الكود لازم ينحفظ على حسابك، حتى يبقى الوصول إلك على أي جهاز."
            />
          </div>
        ) : (
          <div className="rounded-[20px] bg-surface p-4 shadow-card">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand">
                <Ticket className="h-[19px] w-[19px]" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-extrabold leading-[1.35] text-ink">أدخل كود الوصول</p>
                <p className="text-[11.5px] font-medium leading-[1.4] text-ink-soft">تلگاه مخدوش داخل الغلاف الأخير للملزمة</p>
              </div>
            </div>
            <div className="mt-3.5 flex">
              <TextField
                value={code}
                onChange={(v) => {
                  setCode(v);
                  setError(null);
                }}
                onSubmit={submit}
                placeholder="مثال: ABCD-1234-EFGH"
                icon={KeyRound}
                ltr
              />
            </div>
            {error && (
              <div className="mt-2.5 flex items-start gap-2 rounded-[14px] border border-brand/35 bg-brand-50 p-3">
                <CircleAlert className="h-[17px] w-[17px] shrink-0 text-brand" />
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-semibold leading-[1.55] text-ink">{error}</p>
                  <Link href="/agents" className="tap mt-2 inline-flex items-center gap-1.5 text-[12.5px] font-extrabold text-brand">
                    <Store className="h-[15px] w-[15px]" /> اعثر على أقرب وكيل
                  </Link>
                </div>
              </div>
            )}
            <div className="mt-3">
              <Button full onClick={submit} disabled={busy}>
                {busy ? (
                  <span className="h-[18px] w-[18px] animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : (
                  <KeyRound className="h-[18px] w-[18px]" />
                )}
                فعّل الكود
              </Button>
            </div>
          </div>
        )}
      </div>
    </LearningScreen>
  );
}

function ReceiptRow({ icon: IconCmp, label, value, emphasis = false }: { icon: LucideIcon; label: string; value: string; emphasis?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <IconCmp className={`h-4 w-4 ${emphasis ? "text-success" : "text-ink-faint"}`} />
      <span className="flex-1 text-[12.5px] font-medium text-ink-soft">{label}</span>
      <span className={emphasis ? "text-[13px] font-extrabold text-success" : "text-[13px] font-bold text-ink"} dir="ltr">
        {value}
      </span>
    </div>
  );
}
