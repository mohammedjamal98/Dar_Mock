"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, GraduationCap, MapPin, User } from "lucide-react";
import { useSession } from "@/lib/session";
import { provinces, type Province } from "@/lib/data/provinces";
import { getStageOption, isDemoMember, normalizeIraqiPhone } from "@/lib/data/account";
import {
  AppButton,
  AuthPhoneField,
  AuthTextField,
  FieldLabel,
  ListPicker,
  OnboardingHero,
  OtpInput,
  PasswordField,
  PickerField,
  ResendLine,
  StagePickerSheet,
  flash,
  useCooldown,
  useToast,
} from "@/components/account/kit";

type Step = 0 | 1 | 2;
const stepLabels = ["الهاتف", "التحقق", "معلوماتك"];

/** RegisterScreen — password mode only: phone → code → details (name, password, governorate, stage). */
export default function RegisterScreen() {
  const router = useRouter();
  const { signIn } = useSession();
  const { show, node } = useToast();

  const [step, setStep] = useState<Step>(0);
  const [phone, setPhone] = useState("");
  const [verifiedPhone, setVerifiedPhone] = useState("");
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useCooldown(0);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [province, setProvince] = useState<Province | null>(null);
  const [stageId, setStageId] = useState<string | null>(null);
  const [picker, setPicker] = useState<"province" | "stage" | null>(null);

  const requestCode = () => {
    const p = normalizeIraqiPhone(phone);
    if (p.length < 8) return show("أدخل رقم هاتفك لاستلام رمز التحقق", true);
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      // A number that already has an account cannot register a second one.
      if (isDemoMember(p)) return show("هذا الرقم مسجّل مسبقاً — سجّل دخولك بدل إنشاء حساب جديد.", true);
      setVerifiedPhone(p);
      setStep(1);
      setCooldown(60);
      show("تم إرسال الرمز");
    }, 600);
  };

  const verify = () => {
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      if (code === "111111") return show("رمز التحقق غير صحيح.", true);
      show("تم تأكيد رقمك ✓");
      setStep(2);
    }, 600);
  };

  const submit = () => {
    if (!name.trim() || !province) return show("أكمل اسمك ومحافظتك للمتابعة", true);
    if (password.length < 4) return show("4 خانات على الأقل — أحرف إنكليزية أو أرقام أو رموز", true);
    setBusy(true);
    setTimeout(() => {
      signIn({ isNew: true, phone: verifiedPhone, fullName: name, provinceName: province.name, stageId });
      flash("تم إنشاء حسابك 🎉");
      router.push("/");
    }, 600);
  };

  const onBack = () => {
    if (step === 0) return router.back();
    if (step === 1) {
      setCode("");
      setCooldown(0);
      return setStep(0);
    }
    setStep(1);
  };

  const heroTitle = ["إنشاء حساب", "تأكيد الرمز", "أكمل حسابك"][step];
  const heroSubtitle = ["سجّل حسابك وابدأ التعلّم", `تم إرسال الرمز إلى ${verifiedPhone}`, "بقت خطوة وحدة بس"][step];

  return (
    <div className="relative flex h-full flex-col bg-surface">
      <div className="scroll-area">
        <OnboardingHero title={heroTitle} subtitle={heroSubtitle} onBack={onBack} />

        <div className="px-6 pb-6 pt-5">
          {/* Step indicator */}
          <div className="flex gap-1.5">
            {stepLabels.map((_, i) => (
              <div key={i} className={`h-[5px] flex-1 rounded-full ${i <= step ? "bg-brand-500" : "bg-line/10"}`} />
            ))}
          </div>
          <div className="mt-2 flex">
            {stepLabels.map((l, i) => (
              <span
                key={l}
                className={`flex-1 text-[11px] ${i === 0 ? "text-start" : i === 2 ? "text-end" : "text-center"} ${
                  i === step ? "font-extrabold text-brand" : "font-medium text-ink-faint"
                }`}
              >
                {l}
              </span>
            ))}
          </div>

          <div className="mt-6">
            {step === 0 && (
              <div>
                <FieldLabel>رقم الهاتف</FieldLabel>
                <AuthPhoneField value={phone} onChange={setPhone} onSubmit={requestCode} />
                <p className="mt-1.5 text-[11px] font-medium leading-normal text-ink-faint">أدخل رقم هاتفك لاستلام رمز التحقق</p>
                <div className="mt-6 flex flex-col gap-2">
                  <AppButton loading={busy} onClick={requestCode}>
                    إرسال الرمز
                  </AppButton>
                  <AppButton variant="ghost" onClick={() => router.back()}>
                    عندي حساب — سجّل دخول
                  </AppButton>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="flex flex-col">
                <OtpInput value={code} onChange={setCode} />
                <div className="mt-7">
                  <AppButton loading={busy} disabled={code.length < 6} onClick={verify}>
                    تأكيد
                  </AppButton>
                </div>
                <div className="mt-4">
                  <ResendLine
                    cooldown={cooldown}
                    onResend={() => {
                      setCooldown(60);
                      show("تم إرسال الرمز");
                    }}
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <div className="flex items-center gap-2 rounded-xl bg-success-50 px-3 py-2.5">
                  <Check className="h-4 w-4 shrink-0 text-success" />
                  <p className="text-[12px] font-semibold leading-[1.4] text-success">حساب جديد — عرّفنا بنفسك</p>
                </div>

                <div className="mt-5">
                  <FieldLabel>الاسم الكامل</FieldLabel>
                  <AuthTextField icon={User} placeholder="مثال: أحمد علي" value={name} onChange={setName} />
                </div>

                <div className="mt-4">
                  <FieldLabel>كلمة المرور</FieldLabel>
                  <PasswordField value={password} onChange={setPassword} />
                  <p className="mt-1 text-[11px] font-medium leading-normal text-ink-faint">
                    4 خانات على الأقل — أحرف إنكليزية أو أرقام أو رموز
                  </p>
                </div>

                <div className="mt-4">
                  <FieldLabel>المحافظة</FieldLabel>
                  <PickerField icon={MapPin} value={province?.name ?? null} placeholder="اختر المحافظة" onClick={() => setPicker("province")} />
                </div>

                <div className="mt-4">
                  <FieldLabel>المرحلة الدراسية</FieldLabel>
                  <PickerField
                    icon={GraduationCap}
                    value={getStageOption(stageId)?.name ?? null}
                    placeholder="اختر مرحلتك الدراسية"
                    onClick={() => setPicker("stage")}
                  />
                  <p className="mt-1 text-[11px] font-medium leading-normal text-ink-faint">نعرض لك الكورسات والملازم المناسبة لمرحلتك.</p>
                </div>

                <div className="mt-6">
                  <AppButton loading={busy} onClick={submit}>
                    إنشاء حساب
                  </AppButton>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {picker === "province" && (
        <ListPicker
          title="المحافظة"
          items={provinces}
          label={(p) => p.name}
          selected={province}
          onPick={(p) => {
            setProvince(p);
            setPicker(null);
          }}
          onClose={() => setPicker(null)}
        />
      )}
      {picker === "stage" && (
        <StagePickerSheet
          selectedId={stageId}
          onPick={(id) => {
            setStageId(id);
            setPicker(null);
          }}
          onClose={() => setPicker(null)}
        />
      )}
      {node}
    </div>
  );
}
