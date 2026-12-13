"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, TriangleAlert } from "lucide-react";
import { useSession } from "@/lib/session";
import { DEVICE_LIMIT_MESSAGE, isDemoMember } from "@/lib/data/account";
import { AppButton, AppScreen, OtpInput, ResendLine, flash, useCooldown, useQueryParam, useToast } from "@/components/account/kit";

/**
 * DeviceLimitScreen — the sign-in was refused by the device policy. Sending a
 * code and confirming it ends every other session and completes the sign-in.
 */
export default function DeviceLimitScreen() {
  const router = useRouter();
  const phone = useQueryParam("phone") ?? "+9647701234567";
  const { signIn } = useSession();
  const { show, node } = useToast();

  const [phase, setPhase] = useState<"idle" | "sending" | "awaiting" | "verifying">("idle");
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useCooldown(0);

  const sendCode = () => {
    setPhase("sending");
    setTimeout(() => {
      setPhase("awaiting");
      setCooldown(60);
      show("تم إرسال الرمز");
    }, 600);
  };

  const confirm = () => {
    setPhase("verifying");
    setTimeout(() => {
      if (code === "111111") {
        setPhase("awaiting");
        return show("رمز التحقق غير صحيح.", true);
      }
      // Cleared → the login resumes and lands back on the first route.
      signIn({ isNew: !isDemoMember(phone), phone });
      flash("تم تسجيل الخروج من 2 جهاز");
      router.push("/");
    }, 700);
  };

  const awaiting = phase === "awaiting" || phase === "verifying";

  return (
    <AppScreen title="تعذّر تسجيل الدخول">
      <div className="flex flex-col px-4 pb-8 pt-4">
        <div className="flex items-start gap-2.5 rounded-xl2 bg-gold-50 p-3.5 shadow-card">
          <TriangleAlert className="h-[18px] w-[18px] shrink-0 text-gold" />
          <div className="flex-1">
            <p className="text-[14px] font-extrabold text-ink">حسابك مسجَّل دخوله على جهاز آخر</p>
            <p className="mt-1.5 text-[13px] font-medium leading-normal text-ink-soft">{DEVICE_LIMIT_MESSAGE}</p>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-[15px] font-extrabold text-ink">لم يعد لديك ذلك الجهاز؟</p>
          <p className="mt-1.5 text-[13px] font-medium leading-[1.6] text-ink-soft">
            سنرسل رمز تحقق إلى <span dir="ltr">{phone}</span>. بعد إدخاله سيتم تسجيل الخروج من جميع الأجهزة الأخرى وتسجيل دخولك على هذا الجهاز مباشرةً.
          </p>
        </div>

        <div className="mt-5">
          {awaiting ? (
            <div className="flex flex-col">
              <OtpInput value={code} onChange={setCode} />
              <div className="mt-6">
                <AppButton loading={phase === "verifying"} disabled={code.length < 6} onClick={confirm}>
                  تسجيل الخروج من الأجهزة الأخرى
                </AppButton>
              </div>
              <div className="mt-3.5">
                <ResendLine cooldown={cooldown} onResend={sendCode} />
              </div>
            </div>
          ) : (
            <AppButton icon={MessageSquare} loading={phase === "sending"} onClick={sendCode}>
              إرسال رمز التحقق
            </AppButton>
          )}
        </div>
      </div>
      {node}
    </AppScreen>
  );
}
