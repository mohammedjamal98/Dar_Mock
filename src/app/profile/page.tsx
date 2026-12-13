"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Bell,
  ChartNoAxesColumn,
  Check,
  CreditCard,
  Delete,
  GraduationCap,
  Globe,
  Headset,
  Heart,
  Info,
  LogIn,
  LogOut,
  MapPin,
  MessageCircle,
  MonitorSmartphone,
  Moon,
  Package,
  Pencil,
  Store,
  Sun,
} from "lucide-react";
import { useSession, modeLabels, type AppMode, type DemoSettings } from "@/lib/session";
import { useEntitlement } from "@/lib/entitlement";
import { useTheme } from "@/lib/theme";
import { getStageOption, whatsAppHref } from "@/lib/data/account";
import CartButton from "@/components/CartButton";
import {
  AppButton,
  ConfirmDialog,
  CountBadge,
  MenuCard,
  MenuRow,
  StagePickerSheet,
  useFlash,
  useToast,
} from "@/components/account/kit";

/** ProfileScreen — the account tab. */
export default function ProfileScreen() {
  const { isGuest, mode, profile, account, assessments, settings, setSetting, signOut, updateAccount } = useSession();
  const { myCourses } = useEntitlement();
  const { resolved, toggle } = useTheme();
  const { show, node } = useToast();
  useFlash(show);

  const [stageSheet, setStageSheet] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [english, setEnglish] = useState(false);

  const loggedIn = !isGuest;
  const dark = resolved === "dark";
  const stageName = getStageOption(account?.educationalStageId)?.name ?? null;
  const chatUnread = mode === "active" ? 1 : 0;

  const logout = (message = "تم تسجيل الخروج") => {
    signOut();
    show(message);
  };

  return (
    <div className="pb-6">
      {/* Header */}
      <div className="bg-gradient-to-b from-brand-500 to-brand-700 px-4 pb-7 pt-2">
        <div className="flex items-center gap-3">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-white/25 bg-gradient-to-br from-brand-500 to-brand-700 text-[24px] font-extrabold text-white">
            {loggedIn ? profile?.initial ?? "؟" : "؟"}
          </span>
          <div className="min-w-0 flex-1 text-white">
            {loggedIn ? (
              <>
                <p className="truncate text-[18px] font-extrabold">{profile?.name || "الحساب"}</p>
                {profile?.phone && <p className="mt-0.5 truncate text-[12.5px] font-medium text-white/80">{profile.phone}</p>}
                {stageName && (
                  <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold leading-tight">
                    <GraduationCap className="h-3 w-3" /> {stageName}
                  </span>
                )}
              </>
            ) : (
              <>
                <p className="text-[18px] font-extrabold">زائر</p>
                <p className="mt-1 text-[12.5px] font-medium leading-[1.4] text-white/85">سجّل دخولك حتى تحفظ طلباتك وتتابع إشعاراتك.</p>
              </>
            )}
          </div>
          <CartButton light />
          {loggedIn && (
            <Link
              href="/profile/edit"
              aria-label="تعديل الملف الشخصي"
              className="tap ms-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white"
            >
              <Pencil className="h-4 w-4" />
            </Link>
          )}
        </div>

        {!loggedIn && (
          <div className="mt-4">
            <AppButton variant="ghost" icon={LogIn} href="/login">
              تسجيل الدخول
            </AppButton>
          </div>
        )}
      </div>

      {/* Stats — shifted up over the header without moving the layout */}
      {loggedIn && (
        <div className="relative -top-5 px-4">
          <div className="flex rounded-xl2 bg-surface px-3 py-3 shadow-card">
            <Stat
              icon={<BookOpen className="h-[19px] w-[19px] text-brand" />}
              value={mode === "active" ? myCourses.length : 0}
              label="كورسات نشطة"
            />
            <Stat
              icon={<Award className="h-[19px] w-[19px] text-success" />}
              value={assessments.filter((a) => a.status === "graded").length}
              label="واجبات مُصححة"
            />
          </div>
        </div>
      )}

      <div className={`flex flex-col gap-3 px-4 ${loggedIn ? "" : "mt-4"}`}>
        {loggedIn && (
          <MenuCard>
            <MenuRow icon={Package} label="سجل الطلبات" href="/orders" />
            <MenuRow icon={MapPin} label="عناوين الشحن" href="/addresses" />
            <MenuRow icon={CreditCard} label="اشتراكاتي" href="/subscriptions" />
            <MenuRow icon={MonitorSmartphone} label="أجهزتي" href="/devices" />
            <MenuRow
              icon={GraduationCap}
              label="المرحلة الدراسية"
              trailingText={stageName ?? "غير محددة"}
              onClick={() => setStageSheet(true)}
            />
          </MenuCard>
        )}

        <MenuCard>
          <MenuRow icon={Heart} label="المفضلة" href="/wishlist" />
          {loggedIn && <MenuRow icon={Bell} label="الإشعارات" href="/notifications" />}
          <MenuRow icon={dark ? Moon : Sun} label="المظهر" trailingText={dark ? "داكن" : "فاتح"} onClick={toggle} />
          <MenuRow
            icon={Globe}
            label="اللغة"
            trailingText={english ? "English" : "العربية"}
            onClick={() => setEnglish((e) => !e)}
          />
          <MenuRow icon={Store} label="وكلاء الأعرجي" href="/agents" />
          {settings.supportChatEnabled ? (
            <MenuRow
              icon={MessageCircle}
              label="الدعم الفني"
              trailing={chatUnread > 0 ? <CountBadge count={chatUnread} /> : undefined}
              href="/chat"
            />
          ) : (
            <MenuRow icon={MessageCircle} label="تواصل عبر واتساب" onClick={() => window.open(whatsAppHref, "_blank")} />
          )}
          <MenuRow
            icon={ChartNoAxesColumn}
            label="تحسين التطبيق"
            trailingText={settings.analyticsConsent ? "مُفعّل" : "مُتوقف"}
            onClick={() => setSetting("analyticsConsent", !settings.analyticsConsent)}
          />
          <MenuRow icon={Info} label="عن التطبيق" href="/about" />
          <MenuRow icon={Headset} label="اتصل بنا" href="/contact" />
        </MenuCard>

        <MenuCard>
          {loggedIn ? (
            <MenuRow icon={LogOut} label="تسجيل الخروج" danger onClick={() => logout()} />
          ) : (
            <MenuRow icon={LogIn} label="تسجيل الدخول" danger href="/login" />
          )}
        </MenuCard>

        {loggedIn && (
          <MenuCard>
            <MenuRow icon={Delete} label="حذف الحساب" danger onClick={() => setConfirmDelete(true)} />
          </MenuCard>
        )}

        <DemoPanel />
      </div>

      {stageSheet && account && (
        <StagePickerSheet
          selectedId={account.educationalStageId}
          onPick={(id) => {
            setStageSheet(false);
            updateAccount({ educationalStageId: id });
            show("تم تحديث مرحلتك الدراسية");
          }}
          onClose={() => setStageSheet(false)}
        />
      )}

      {confirmDelete && (
        <ConfirmDialog
          title="حذف الحساب"
          body="هل أنت متأكد أنك تريد حذف هذا الحساب؟"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            setConfirmDelete(false);
            logout("تم حذف الحساب");
          }}
        />
      )}
      {node}
    </div>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <div className="flex flex-1 flex-col items-center">
      {icon}
      <span className="mt-1 text-[18px] font-extrabold leading-tight text-ink">{value}</span>
      <span className="mt-0.5 text-center text-[10.5px] font-semibold leading-[1.3] text-ink-faint">{label}</span>
    </div>
  );
}

const modeHints: Record<AppMode, string> = {
  guest: "تصفّح بدون حساب — الأقسام الشخصية مقفلة",
  new: "حساب جديد بدون أي بيانات سابقة",
  active: "مستخدم عنده كورسات وطلبات وتقدّم",
};

/**
 * Mock-only — not in the app. Switches the demo user state and the
 * backend-decided settings the app reads from ABP (`AppSettings`).
 */
function DemoPanel() {
  const { mode, setMode, settings, setSetting } = useSession();
  const toggles: { key: keyof DemoSettings; label: string; on: boolean; flip: () => void }[] = [
    {
      key: "loginMode",
      label: settings.loginMode === "otp" ? "الدخول: رمز تحقق (OTP)" : "الدخول: كلمة مرور",
      on: settings.loginMode === "password",
      flip: () => setSetting("loginMode", settings.loginMode === "otp" ? "password" : "otp"),
    },
    {
      key: "supportChatEnabled",
      label: "دردشة الدعم مفعّلة (وإلا واتساب)",
      on: settings.supportChatEnabled,
      flip: () => setSetting("supportChatEnabled", !settings.supportChatEnabled),
    },
    {
      key: "allowEmailPasswordReset",
      label: "استعادة كلمة المرور بالبريد",
      on: settings.allowEmailPasswordReset,
      flip: () => setSetting("allowEmailPasswordReset", !settings.allowEmailPasswordReset),
    },
  ];

  return (
    <div className="mt-3 overflow-hidden rounded-xl2 border border-dashed border-line/15 bg-surface">
      <div className="flex items-center gap-2 px-4 pb-1 pt-3.5">
        <MonitorSmartphone className="h-4 w-4 text-brand" />
        <p className="flex-1 text-[13px] font-extrabold text-ink">حالة العرض</p>
        <span className="rounded-full bg-surface-sunken px-2 py-0.5 text-[10.5px] font-bold text-ink-faint">
          تجريبي — ليس في التطبيق
        </span>
      </div>
      <div className="p-2 pt-1">
        {(Object.keys(modeLabels) as AppMode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`tap flex w-full items-center gap-3 rounded-2xl p-3 text-start ${mode === m ? "bg-brand-50" : ""}`}
          >
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                mode === m ? "border-brand-500 bg-brand-500 text-white" : "border-line/20"
              }`}
            >
              {mode === m && <Check className="h-3 w-3" strokeWidth={3} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block text-[13px] font-extrabold ${mode === m ? "text-brand" : "text-ink"}`}>
                {modeLabels[m]}
              </span>
              <span className="block text-[11px] font-medium text-ink-soft">{modeHints[m]}</span>
            </span>
          </button>
        ))}
        <div className="mx-3 my-1 h-px bg-line/5" />
        {toggles.map((t) => (
          <button key={t.key} onClick={t.flip} className="tap flex w-full items-center gap-3 rounded-2xl p-3 text-start">
            <span className="flex-1 text-[12.5px] font-bold text-ink">{t.label}</span>
            <span
              className={`flex h-5 w-9 items-center rounded-full p-0.5 ${
                t.on ? "justify-end bg-brand-500" : "justify-start bg-line/10"
              }`}
            >
              <span className="h-4 w-4 rounded-full bg-surface shadow-card" />
            </span>
          </button>
        ))}
        <p className="px-3 pb-2 text-[10.5px] font-medium leading-relaxed text-ink-faint">
          رقم العضو: 0770 123 4567 — أي رقم آخر حساب جديد. الرمز 111111 خطأ و999999 حد الأجهزة. كلمة المرور wrong خطأ
          وlimit حد الأجهزة.
        </p>
      </div>
    </div>
  );
}
