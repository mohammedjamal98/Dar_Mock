"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, ChevronRight, Phone, ShieldCheck, Check, Compass } from "lucide-react";
import { useSession } from "@/lib/session";
import { Button } from "@/components/ui";

const stages = [
  "السادس الإعدادي — علمي",
  "السادس الإعدادي — أدبي",
  "الخامس الإعدادي",
  "الثالث المتوسط",
];

export default function Onboarding() {
  const router = useRouter();
  const { setMode } = useSession();
  const [step, setStep] = useState<"phone" | "otp" | "stage">("phone");
  const [stage, setStage] = useState(stages[0]);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState<string[]>(["", "", "", ""]);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const setDigit = (i: number, v: string) => {
    const d = v.replace(/\D/g, "").slice(-1);
    setOtp((prev) => {
      const next = [...prev];
      next[i] = d;
      return next;
    });
    if (d && i < 3) inputs.current[i + 1]?.focus();
  };

  const otpFilled = otp.every((d) => d !== "");

  return (
    <div className="flex h-full flex-col bg-surface">
      {/* Brand hero */}
      <div className="relative flex flex-col items-center justify-center gap-3 overflow-hidden bg-gradient-to-b from-brand-500 to-brand-700 px-6 pb-10 pt-14 text-white">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
        <div className="absolute -left-12 bottom-0 h-32 w-32 rounded-full bg-white/10" />
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/15 backdrop-blur">
          <GraduationCap className="h-11 w-11" />
        </div>
        <h1 className="text-[24px] font-extrabold">دار الأعرجي</h1>
        <p className="text-[13px] font-medium text-white/85">منصّة التعلّم الإلكتروني</p>
      </div>

      <div className="flex flex-1 flex-col p-6">
        {step === "phone" ? (
          <>
            <h2 className="text-[19px] font-extrabold text-ink">تسجيل الدخول</h2>
            <p className="mt-1 text-[13.5px] font-medium text-ink-soft">
              أدخل رقم هاتفك وراح نرسل لك رمز تحقق عبر الرسائل.
            </p>

            <div className="mt-6">
              <label className="mb-1.5 block text-[12.5px] font-bold text-ink-soft">رقم الهاتف</label>
              <div className="flex items-center gap-2 rounded-2xl border-2 border-surface-sunken bg-surface-muted px-4 py-3.5 focus-within:border-brand">
                <Phone className="h-5 w-5 text-ink-faint" />
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  inputMode="numeric"
                  placeholder="07XX XXX XXXX"
                  dir="ltr"
                  className="w-full bg-transparent text-right text-[15px] font-bold tracking-wide text-ink outline-none placeholder:text-ink-faint"
                />
              </div>
            </div>

            <div className="flex-1" />

            <Button onClick={() => setStep("otp")} variant="primary" full disabled={phone.length < 10}>
              إرسال رمز التحقق
            </Button>

            <button
              onClick={() => {
                setMode("guest");
                router.push("/");
              }}
              className="tap mt-2.5 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-[14px] font-extrabold text-ink-soft"
            >
              <Compass className="h-5 w-5" /> تصفّح كضيف
            </button>

            <p className="mt-2 flex items-center justify-center gap-1.5 text-[11px] font-medium text-ink-faint">
              <ShieldCheck className="h-4 w-4 text-success" /> بياناتك محمية ولن نشاركها
            </p>
          </>
        ) : step === "otp" ? (
          <>
            <button onClick={() => setStep("phone")} className="tap mb-2 flex h-9 w-9 items-center justify-center rounded-full text-ink">
              <ChevronRight className="h-6 w-6" />
            </button>
            <h2 className="text-[19px] font-extrabold text-ink">رمز التحقق</h2>
            <p className="mt-1 text-[13.5px] font-medium text-ink-soft">
              أدخل الرمز المرسل إلى <span dir="ltr" className="font-bold text-ink">{phone || "07XXXXXXXXX"}</span>
            </p>

            <div dir="ltr" className="mt-6 flex justify-center gap-3">
              {otp.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    inputs.current[i] = el;
                  }}
                  value={d}
                  onChange={(e) => setDigit(i, e.target.value)}
                  onKeyDown={(e) => e.key === "Backspace" && !otp[i] && i > 0 && inputs.current[i - 1]?.focus()}
                  inputMode="numeric"
                  maxLength={1}
                  className="h-16 w-14 rounded-2xl border-2 border-surface-sunken bg-surface-muted text-center text-[24px] font-extrabold text-ink outline-none focus:border-brand"
                />
              ))}
            </div>

            <button className="mx-auto mt-5 text-[12.5px] font-bold text-brand tap">لم يصلك الرمز؟ إعادة الإرسال</button>

            <div className="flex-1" />

            <Button onClick={() => setStep("stage")} variant="primary" full disabled={!otpFilled}>
              تأكيد ودخول
            </Button>
          </>
        ) : (
          <>
            <h2 className="text-[19px] font-extrabold text-ink">أهلاً بك 🎉</h2>
            <p className="mt-1 text-[13.5px] font-medium text-ink-soft">
              اختر مرحلتك الدراسية حتى نعرض لك الكورسات والملازم المناسبة.
            </p>

            <div className="mt-6 space-y-2.5">
              {stages.map((s) => (
                <button
                  key={s}
                  onClick={() => setStage(s)}
                  className={`tap flex w-full items-center gap-3 rounded-2xl border-2 bg-surface-muted p-3.5 text-right ${
                    stage === s ? "border-brand bg-brand-50" : "border-transparent"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      stage === s ? "border-brand bg-brand-500 text-white" : "border-line/20"
                    }`}
                  >
                    {stage === s && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span className="text-[13.5px] font-extrabold text-ink">{s}</span>
                </button>
              ))}
            </div>

            <div className="flex-1" />

            <Button
              onClick={() => {
                setMode("new");
                router.push("/");
              }}
              variant="primary"
              full
            >
              يلا نبدأ
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
