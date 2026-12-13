"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, MapPin, User } from "lucide-react";
import { useSession } from "@/lib/session";
import { provinces, type Province } from "@/lib/data/provinces";
import { DEMO_BAD_CODE, DEMO_LIMIT_CODE, isDemoMember } from "@/lib/data/account";
import {
  AppButton,
  AuthTextField,
  FieldLabel,
  ListPicker,
  OnboardingHero,
  OtpInput,
  PickerField,
  ResendLine,
  flash,
  useCooldown,
  useQueryParam,
  useToast,
} from "@/components/account/kit";

/**
 * OtpScreen — code entry, then (for a number with no account yet) the sign-up
 * step: name + governorate. Demo: the seeded number 0770 123 4567 is an
 * existing member; any other number is new. Code 111111 is refused, 999999
 * hits the device limit.
 */
export default function OtpScreen() {
  const router = useRouter();
  const phone = useQueryParam("phone") ?? "";
  const { signIn } = useSession();
  const { show, node } = useToast();

  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useCooldown(60);
  const [busy, setBusy] = useState(false);
  const [collectingDetails, setCollectingDetails] = useState(false);
  const [name, setName] = useState("");
  const [province, setProvince] = useState<Province | null>(null);
  const [picking, setPicking] = useState(false);

  const verify = () => {
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      if (code === DEMO_BAD_CODE) return show("رمز التحقق غير صحيح.", true);
      if (code === DEMO_LIMIT_CODE) return router.push(`/device-limit?phone=${encodeURIComponent(phone)}`);
      if (isDemoMember(phone)) {
        signIn();
        flash("تم تسجيل الدخول بنجاح");
        router.push("/");
        return;
      }
      // The code is good but there is no account yet — this is a sign-up.
      show("تم تأكيد رقمك ✓");
      setCollectingDetails(true);
    }, 600);
  };

  const resend = () => {
    setCooldown(60);
    show("تم إرسال الرمز");
  };

  const saveDetails = () => {
    if (!name.trim() || !province) return show("أكمل اسمك ومحافظتك للمتابعة", true);
    setBusy(true);
    setTimeout(() => {
      signIn({ isNew: true, phone, fullName: name, provinceName: province.name });
      flash("تم إنشاء حسابك 🎉");
      router.push("/");
    }, 600);
  };

  return (
    <div className="relative flex h-full flex-col bg-surface">
      <div className="scroll-area">
        <OnboardingHero
          title={collectingDetails ? "أكمل حسابك" : "تأكيد الرمز"}
          subtitle={collectingDetails ? "بقت خطوة وحدة بس" : `تم إرسال الرمز إلى ${phone}`}
          // Going back mid-sign-up would strand a nameless account.
          onBack={collectingDetails ? undefined : () => router.back()}
        />

        <div className="px-6 pb-6 pt-7">
          {collectingDetails ? (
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
                <FieldLabel>المحافظة</FieldLabel>
                <PickerField icon={MapPin} value={province?.name ?? null} placeholder="اختر المحافظة" onClick={() => setPicking(true)} />
              </div>

              <div className="mt-6">
                <AppButton loading={busy} onClick={saveDetails}>
                  إنهاء
                </AppButton>
              </div>
            </div>
          ) : (
            <div className="flex flex-col">
              <OtpInput value={code} onChange={setCode} />
              <div className="mt-7">
                <AppButton loading={busy} disabled={code.length < 6} onClick={verify}>
                  تأكيد
                </AppButton>
              </div>
              <div className="mt-4">
                <ResendLine cooldown={cooldown} onResend={resend} />
              </div>
            </div>
          )}
        </div>
      </div>

      {picking && (
        <ListPicker
          title="المحافظة"
          items={provinces}
          label={(p) => p.name}
          selected={province}
          onPick={(p) => {
            setProvince(p);
            setPicking(false);
          }}
          onClose={() => setPicking(false)}
        />
      )}
      {node}
    </div>
  );
}
