"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays, Check, ChevronDown, ChevronLeft, GraduationCap, MapPin, Phone } from "lucide-react";
import { useSession } from "@/lib/session";
import { getStageOption, localIraqiPhone, type Gender } from "@/lib/data/account";
import SignInGate from "@/components/SignInGate";
import { AppButton, AppScreen, StagePickerSheet, Switch, flash, useToast } from "@/components/account/kit";

const inputCls =
  "h-10 w-full rounded-lg border border-line/15 bg-surface px-3 text-[14px] font-medium text-ink outline-none focus:border-brand placeholder:text-[13.5px] placeholder:text-ink-faint";

/** EditProfileScreen — name, email, gender, date of birth, stage, push; phone and governorate read-only. */
export default function EditProfileScreen() {
  const router = useRouter();
  const { account, updateAccount, signedIn } = useSession();
  const { show, node } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState<Gender>(null);
  const [dob, setDob] = useState("");
  const [push, setPush] = useState(true);
  const [stageId, setStageId] = useState<string | null>(null);
  const [stageSheet, setStageSheet] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!account) return;
    setName(account.fullName);
    setEmail(account.email);
    setGender(account.gender);
    setDob(account.dateOfBirth);
    setPush(account.pushNotificationsEnabled);
    setStageId(account.educationalStageId);
    // Seed once per account load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account?.phone, signedIn]);

  if (!account) {
    return (
      <AppScreen title="تعديل الملف الشخصي">
        <SignInGate />
      </AppScreen>
    );
  }

  const submit = () => {
    if (!name.trim()) return show("اكتب اسمك الكامل", true);
    if (email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return show("صيغة البريد الإلكتروني غير صحيحة", true);
    setSaving(true);
    setTimeout(() => {
      updateAccount({
        fullName: name.trim(),
        email: email.trim(),
        gender,
        dateOfBirth: dob,
        pushNotificationsEnabled: push,
        educationalStageId: stageId,
      });
      flash("تم حفظ التعديلات");
      router.back();
    }, 600);
  };

  const stageName = getStageOption(stageId)?.name ?? "";
  const today = new Date().toISOString().slice(0, 10);
  const genders: { value: Gender; label: string }[] = [
    ...(account.gender === null ? [{ value: null as Gender, label: "غير محدد" }] : []),
    { value: "male", label: "ذكر" },
    { value: "female", label: "أنثى" },
  ];

  return (
    <AppScreen
      title="تعديل الملف الشخصي"
      footer={
        <div className="border-t border-line/5 bg-surface px-4 pb-3 pt-2.5">
          <AppButton icon={Check} loading={saving} onClick={submit}>
            حفظ
          </AppButton>
        </div>
      }
    >
      <div className="flex flex-col px-4 pb-6 pt-3.5">
        <Label>الاسم الكامل</Label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: أحمد علي" className={`${inputCls} mt-1.5`} />

        <Label className="mt-3.5">البريد الإلكتروني (اختياري)</Label>
        <input
          value={email}
          dir={email ? "ltr" : undefined}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@example.com"
          inputMode="email"
          className={`${inputCls} mt-1.5 text-start`}
        />

        <Label className="mt-4">الجنس</Label>
        <div className="mt-2 flex gap-2">
          {genders.map((g) => (
            <button
              key={g.label}
              onClick={() => setGender(g.value)}
              className={`tap rounded-full px-3 py-1.5 text-[12.5px] font-bold ${
                gender === g.value ? "bg-brand-500 text-white" : "bg-surface-muted text-ink-soft"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        <Label className="mt-4">تاريخ الميلاد</Label>
        <label className="relative mt-1.5 flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-line/15 bg-surface px-3">
          <CalendarDays className="h-4 w-4 text-ink-soft" />
          <span className={`flex-1 text-[14px] ${dob ? "font-medium text-ink" : "text-[13.5px] font-medium text-ink-faint"}`}>
            {dob ? dob.replace(/-/g, "/") : "اختر تاريخ ميلادك"}
          </span>
          <input
            type="date"
            value={dob}
            max={today}
            onChange={(e) => e.target.value && setDob(e.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
            aria-label="تاريخ الميلاد"
          />
        </label>

        <Label className="mt-4">المرحلة الدراسية</Label>
        <button
          onClick={() => setStageSheet(true)}
          className="tap mt-1.5 flex items-center gap-2.5 rounded-xl border border-line/15 bg-surface px-3.5 py-[13px] text-start"
        >
          <GraduationCap className="h-[18px] w-[18px] text-brand" />
          <span className={`flex-1 text-[13.5px] ${stageName ? "font-bold text-ink" : "font-medium text-ink-faint"}`}>
            {stageName || "غير محددة"}
          </span>
          <ChevronDown className="h-[18px] w-[18px] text-ink-faint" />
        </button>

        <button onClick={() => setPush((p) => !p)} className="tap mt-[18px] flex items-center gap-3 text-start">
          <span className="flex-1">
            <span className="block text-[14px] font-bold text-ink">إشعارات التطبيق</span>
            <span className="mt-0.5 block text-[11.5px] font-medium leading-normal text-ink-soft">
              تنبيهات الدروس والواجبات والطلبات.
            </span>
          </span>
          <Switch checked={push} large />
        </button>

        {/* Read-only */}
        <div className="mt-[18px] rounded-xl2 bg-surface px-3.5 py-3 shadow-card">
          <ReadOnlyRow icon={<Phone className="h-4 w-4" />} label="رقم الهاتف" value={localIraqiPhone(account.phone)} />
          <div className="my-2.5 h-px bg-line/5" />
          <ReadOnlyRow icon={<MapPin className="h-4 w-4" />} label="المحافظة" value={account.provinceName} />
          <p className="mt-2 text-[11.5px] font-medium leading-normal text-ink-faint">
            المحافظة تُحدد عند إنشاء الحساب ولا يمكن تغييرها من هنا. راجع الدعم الفني إذا تحتاج تعديلها.
          </p>
        </div>

        <Link href="/addresses" className="tap mt-3 flex items-center gap-3 rounded-xl2 bg-surface px-3.5 py-3 shadow-card">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand">
            <MapPin className="h-[18px] w-[18px]" />
          </span>
          <span className="flex-1">
            <span className="block text-[14px] font-bold text-ink">عناوين الشحن</span>
            <span className="mt-0.5 block text-[11.5px] font-medium leading-normal text-ink-soft">
              أضف عناوين التوصيل وعدّلها واختر العنوان الافتراضي.
            </span>
          </span>
          <ChevronLeft className="ms-2 h-[18px] w-[18px] text-ink-faint" />
        </Link>
      </div>

      {stageSheet && (
        <StagePickerSheet
          selectedId={stageId}
          onPick={(id) => {
            setStageId(id);
            setStageSheet(false);
          }}
          onClose={() => setStageSheet(false)}
        />
      )}
      {node}
    </AppScreen>
  );
}

function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`text-[13.5px] font-semibold text-ink ${className}`}>{children}</p>;
}

function ReadOnlyRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center">
      <span className="text-ink-faint">{icon}</span>
      <span className="ms-2 text-[12.5px] font-semibold text-ink-soft">{label}</span>
      <span dir="auto" className="ms-3 flex-1 truncate text-end text-[13px] font-bold text-ink">
        {value || "—"}
      </span>
    </div>
  );
}
