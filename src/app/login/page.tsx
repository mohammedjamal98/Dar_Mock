"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, ShieldCheck, UserPlus } from "lucide-react";
import { useSession } from "@/lib/session";
import {
  DEMO_BAD_PASSWORD,
  DEMO_LIMIT_PASSWORD,
  localIraqiPhone,
  normalizeIraqiPhone,
} from "@/lib/data/account";
import {
  AppButton,
  AuthPhoneField,
  FieldLabel,
  OnboardingHero,
  PasswordField,
  flash,
  useToast,
} from "@/components/account/kit";

/**
 * LoginScreen — which form shows is the backend's `App.Auth.LoginMode`
 * (phone + one-time code, or phone + password; never both). The mock reads it
 * from the demo settings on the profile tab.
 */
export default function LoginScreen() {
  const router = useRouter();
  const { settings, signIn } = useSession();
  const { show, node } = useToast();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const isPassword = settings.loginMode === "password";
  // Registration is offered only in password mode (self-registration on).
  const allowRegistration = isPassword;

  const full = () => normalizeIraqiPhone(phone);
  const phoneLooksValid = (p: string) => p.length >= 8;

  const submitOtp = () => {
    const p = full();
    if (!phoneLooksValid(p)) return show("أدخل رقم هاتفك لاستلام رمز التحقق", true);
    setBusy(true);
    setTimeout(() => router.push(`/otp?phone=${encodeURIComponent(p)}`), 600);
  };

  const submitPassword = () => {
    const p = full();
    if (!phoneLooksValid(p)) return show("أدخل رقم هاتفك لاستلام رمز التحقق", true);
    if (!password) return show("أدخل كلمة المرور", true);
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      if (password === DEMO_BAD_PASSWORD) return show("رقم الهاتف أو كلمة المرور غير صحيحة.", true);
      if (password === DEMO_LIMIT_PASSWORD) return router.push(`/device-limit?phone=${encodeURIComponent(p)}`);
      signIn();
      flash("تم تسجيل الدخول بنجاح");
      router.push("/");
    }, 600);
  };

  const local = localIraqiPhone(phone);
  const forgotHref = local ? `/forgot-password?prefill=${encodeURIComponent(local)}` : "/forgot-password";

  return (
    <div className="relative flex h-full flex-col bg-surface">
      <div className="scroll-area">
        <OnboardingHero title="دار الأعرجي" subtitle="متجرك التعليمي — ملازم وكورسات بمكان واحد" onBack={() => router.back()} />

        <div className="p-6">
          <h2 className="text-[19px] font-extrabold text-ink">تسجيل الدخول</h2>
          <p className="mt-1 text-[13.5px] font-medium leading-normal text-ink-soft">
            {isPassword ? "سجّل دخولك برقم هاتفك وكلمة المرور" : "أدخل رقم هاتفك لاستلام رمز التحقق"}
          </p>

          <div className="mt-6">
            <FieldLabel>رقم الهاتف</FieldLabel>
            <AuthPhoneField value={phone} onChange={setPhone} onSubmit={isPassword ? undefined : submitOtp} />
          </div>

          {isPassword && (
            <>
              <div className="mt-4">
                <FieldLabel>كلمة المرور</FieldLabel>
                <PasswordField value={password} onChange={setPassword} onSubmit={submitPassword} />
              </div>
              <div className="mt-2.5 flex justify-end">
                <Link href={forgotHref} className="tap py-0.5 text-[12.5px] font-bold text-brand-500">
                  نسيت كلمة المرور؟
                </Link>
              </div>
            </>
          )}

          <div className="mt-6 flex flex-col gap-2">
            <AppButton loading={busy} onClick={isPassword ? submitPassword : submitOtp}>
              {isPassword ? "تسجيل الدخول" : "إرسال الرمز"}
            </AppButton>
            {allowRegistration && (
              <AppButton variant="soft" icon={UserPlus} href="/register">
                إنشاء حساب
              </AppButton>
            )}
            <AppButton variant="ghost" icon={Compass} onClick={() => router.back()}>
              تصفّح كضيف
            </AppButton>
          </div>

          <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] font-medium text-ink-faint">
            <ShieldCheck className="h-3.5 w-3.5 text-success" />
            بياناتك محمية ولن نشاركها
          </p>
        </div>
      </div>
      {node}
    </div>
  );
}
