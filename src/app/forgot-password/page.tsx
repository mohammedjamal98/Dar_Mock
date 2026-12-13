"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, AtSign, CircleCheckBig, Headphones, Mail, MailCheck, type LucideIcon } from "lucide-react";
import { useSession } from "@/lib/session";
import { AppButton, AuthTextField, FieldLabel, OnboardingHero, useQueryParam, useToast } from "@/components/account/kit";

type Phase = "form" | "linkSent" | "adminSent";

/** ForgotPasswordScreen — password mode only. Email reset is behind `App.Auth.AllowEmailPasswordReset`. */
export default function ForgotPasswordScreen() {
  const router = useRouter();
  const prefill = useQueryParam("prefill");
  const { settings } = useSession();
  const allowEmailReset = settings.allowEmailPasswordReset;
  const { show, node } = useToast();

  const [identifier, setIdentifier] = useState("");
  const [phase, setPhase] = useState<Phase>("form");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (prefill) setIdentifier(prefill);
  }, [prefill]);

  const guardEmpty = () => {
    if (identifier.trim()) return true;
    show("أدخل رقم هاتفك أو بريدك الإلكتروني وسنرسل لك رابط إعادة التعيين.", true);
    return false;
  };

  const run = (next: Phase) => {
    if (!guardEmpty()) return;
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      setPhase(next);
    }, 700);
  };

  const backToLogin = (
    <AppButton variant="ghost" icon={ArrowLeft} onClick={() => router.back()}>
      العودة لتسجيل الدخول
    </AppButton>
  );

  return (
    <div className="relative flex h-full flex-col bg-surface">
      <div className="scroll-area">
        <OnboardingHero
          title="نسيت كلمة المرور؟"
          subtitle="أدخل رقم هاتفك أو بريدك الإلكتروني وسنرسل لك رابط إعادة التعيين."
          onBack={() => router.back()}
        />

        <div className="p-6">
          {phase === "form" && (
            <div>
              <FieldLabel>الهاتف أو البريد الإلكتروني</FieldLabel>
              <AuthTextField
                icon={AtSign}
                placeholder="أدخل رقم هاتفك أو بريدك الإلكتروني"
                value={identifier}
                onChange={setIdentifier}
                inputMode="email"
                onSubmit={() => run(allowEmailReset ? "linkSent" : "adminSent")}
              />
              <div className="mt-6 flex flex-col gap-2">
                {allowEmailReset && (
                  <AppButton icon={Mail} loading={busy} onClick={() => run("linkSent")}>
                    {busy ? "جارٍ الإرسال..." : "إرسال رابط إعادة التعيين"}
                  </AppButton>
                )}
                <AppButton
                  icon={Headphones}
                  variant={allowEmailReset ? "ghost" : "primary"}
                  loading={busy && !allowEmailReset}
                  disabled={busy}
                  onClick={() => run("adminSent")}
                >
                  اطلب إعادة التعيين من الدعم
                </AppButton>
              </div>
              <div className="mt-4">{backToLogin}</div>
            </div>
          )}

          {phase === "linkSent" && (
            <div className="flex flex-col">
              <Notice icon={MailCheck} text="إذا كان هناك حساب مطابق، فقد تم إرسال رابط إعادة التعيين." />
              <p className="mt-4 text-[13px] font-medium leading-normal text-ink-soft">لا يوجد بريد إلكتروني؟</p>
              <div className="mt-2">
                <AppButton icon={Headphones} variant="soft" loading={busy} onClick={() => run("adminSent")}>
                  اطلب إعادة التعيين من الدعم
                </AppButton>
              </div>
              <div className="mt-4">{backToLogin}</div>
            </div>
          )}

          {phase === "adminSent" && (
            <div className="flex flex-col">
              <Notice icon={CircleCheckBig} text="تم إرسال طلبك إلى الدعم." />
              <div className="mt-4">{backToLogin}</div>
            </div>
          )}
        </div>
      </div>
      {node}
    </div>
  );
}

function Notice({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-[14px] border border-success/35 bg-success-50 p-3.5">
      <Icon className="h-[18px] w-[18px] shrink-0 text-success" />
      <p className="flex-1 text-[13px] font-medium leading-normal text-ink">{text}</p>
    </div>
  );
}
