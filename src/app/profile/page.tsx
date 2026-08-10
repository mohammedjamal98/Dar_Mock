"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  CreditCard,
  Bell,
  Globe,
  MessageCircle,
  Info,
  LogOut,
  LogIn,
  ChevronLeft,
  Flame,
  BookOpen,
  Award,
  Pencil,
  Package,
  Store,
  Check,
  MonitorSmartphone,
  FileQuestion,
  ScanLine,
} from "lucide-react";
import { useSession, modeLabels, type AppMode } from "@/lib/session";
import { useEntitlement } from "@/lib/entitlement";
import CartButton from "@/components/CartButton";
import { Avatar, Button } from "@/components/ui";
import { ThemeSwitcher } from "@/components/ThemeToggle";

function Row({ href, icon, label, danger = false }: { href: string; icon: React.ReactNode; label: string; danger?: boolean }) {
  return (
    <Link href={href} className="tap flex items-center gap-3 px-4 py-3.5">
      <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${danger ? "bg-brand-50 text-brand" : "bg-surface-muted text-ink-soft"}`}>
        {icon}
      </span>
      <span className={`flex-1 text-[14px] font-bold ${danger ? "text-brand" : "text-ink"}`}>{label}</span>
      {!danger && <ChevronLeft className="h-5 w-5 text-ink-faint" />}
    </Link>
  );
}

const modeHints: Record<AppMode, string> = {
  guest: "تصفّح بدون حساب — الأقسام الشخصية مقفلة",
  new: "حساب جديد بدون أي بيانات سابقة",
  active: "مستخدم عنده كورسات وطلبات وتقدّم",
};

/** Demo-only switcher between the three states the mock covers. */
function ModeSwitcher() {
  const { mode, setMode } = useSession();
  return (
    <div className="overflow-hidden rounded-xl2 bg-surface shadow-card">
      <div className="flex items-center gap-2 px-4 pb-1 pt-3.5">
        <MonitorSmartphone className="h-4 w-4 text-brand" />
        <p className="flex-1 text-[13px] font-extrabold text-ink">حالة العرض</p>
        <span className="rounded-full bg-surface-sunken px-2 py-0.5 text-[10.5px] font-bold text-ink-faint">تجريبي</span>
      </div>
      <p className="px-4 pb-2 text-[11.5px] font-medium text-ink-faint">بدّل بين حالات المستخدم لعرض النموذج.</p>
      <div className="p-2 pt-0">
        {(Object.keys(modeLabels) as AppMode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`tap flex w-full items-center gap-3 rounded-2xl p-3 text-right ${mode === m ? "bg-brand-50" : ""}`}
          >
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                mode === m ? "border-brand bg-brand-500 text-white" : "border-line/20"
              }`}
            >
              {mode === m && <Check className="h-3 w-3" strokeWidth={3} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block text-[13px] font-extrabold ${mode === m ? "text-brand" : "text-ink"}`}>{modeLabels[m]}</span>
              <span className="block text-[11px] font-medium text-ink-soft">{modeHints[m]}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { isGuest, isNew, profile, streakDays, assessments, setMode } = useSession();
  const { myCourses } = useEntitlement();

  const gradedCount = assessments.filter((a) => a.status === "graded").length;

  const signOut = () => {
    setMode("guest");
    router.push("/");
  };

  return (
    <div className="pb-8">
      {/* Header card */}
      <div className="bg-gradient-to-b from-brand-500 to-brand-700 px-4 pb-8 pt-5 text-white">
        {profile ? (
          <div className="flex items-center gap-3">
            <Avatar initial={profile.initial} className="h-16 w-16 text-[26px] ring-4 ring-white/25" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[18px] font-extrabold">{profile.name}</p>
              <p className="text-[12.5px] font-medium text-white/80">{profile.phone}</p>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold">
                <GraduationCap className="h-3.5 w-3.5" /> {profile.stageLabel}
              </span>
            </div>
            <CartButton light />
            <button className="tap flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
              <Pencil className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/15 text-[26px] font-extrabold">
              ؟
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[18px] font-extrabold">زائر</p>
              <p className="mt-0.5 text-[12.5px] font-medium text-white/80">سجّل دخولك حتى تحفظ كورساتك وتقدمك</p>
            </div>
            <CartButton light />
          </div>
        )}

        {isGuest && (
          <div className="mt-4">
            <Button href="/onboarding" variant="ghost" full>
              <LogIn className="h-5 w-5" /> تسجيل الدخول
            </Button>
          </div>
        )}

        {isNew && (
          <p className="mt-3 rounded-2xl bg-white/15 px-3 py-2 text-[11.5px] font-semibold">
            أهلاً بك 🎉 — {profile?.joinedLabel}. ابدأ بأول كورس حتى تمتلئ هذي الشاشة.
          </p>
        )}
      </div>

      {/* Stats */}
      {!isGuest && (
        <div className="-mt-5 px-4">
          <div className="grid grid-cols-3 gap-2.5 rounded-xl2 bg-surface p-3 shadow-card">
            {[
              { icon: <Flame className="h-5 w-5 text-gold" />, n: streakDays, l: "أيام متتالية" },
              { icon: <BookOpen className="h-5 w-5 text-brand" />, n: myCourses.length, l: "كورسات" },
              { icon: <Award className="h-5 w-5 text-success" />, n: gradedCount, l: "واجبات مُصححة" },
            ].map((s, i) => (
              <div key={i} className="flex flex-col items-center gap-1 py-1">
                {s.icon}
                <span className="text-[18px] font-extrabold text-ink">{s.n}</span>
                <span className="text-[10.5px] font-semibold text-ink-faint">{s.l}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Menu */}
      <div className={`space-y-3 px-4 ${isGuest ? "mt-4" : "mt-4"}`}>
        {!isGuest && (
          <div className="overflow-hidden rounded-xl2 bg-surface shadow-card">
            <Row href="/orders" icon={<Package className="h-5 w-5" />} label="طلباتي" />
            <div className="mx-4 border-t border-line/5" />
            <Row href="/learn" icon={<BookOpen className="h-5 w-5" />} label="كورساتي وتعلّمي" />
            <div className="mx-4 border-t border-line/5" />
            <Row href="/bank" icon={<FileQuestion className="h-5 w-5" />} label="بنك الأسئلة الوزارية" />
            <div className="mx-4 border-t border-line/5" />
            <Row href="/scan" icon={<ScanLine className="h-5 w-5" />} label="مسح رمز النسخة الأصلية" />
            <div className="mx-4 border-t border-line/5" />
            <Row href="/subscribe" icon={<CreditCard className="h-5 w-5" />} label="اشتراكاتي والفواتير" />
            <div className="mx-4 border-t border-line/5" />
            <Row href="/profile" icon={<GraduationCap className="h-5 w-5" />} label="المرحلة الدراسية" />
          </div>
        )}

        <div className="overflow-hidden rounded-xl2 bg-surface shadow-card">
          {!isGuest && (
            <>
              <Row href="/notifications" icon={<Bell className="h-5 w-5" />} label="الإشعارات" />
              <div className="mx-4 border-t border-line/5" />
            </>
          )}
          <Row href="/profile" icon={<Globe className="h-5 w-5" />} label="اللغة — العربية" />
          <div className="mx-4 border-t border-line/5" />
          <Row href="/agents" icon={<Store className="h-5 w-5" />} label="وكلاء الأعرجي" />
          <div className="mx-4 border-t border-line/5" />
          <Row href="/chat" icon={<MessageCircle className="h-5 w-5" />} label="الدعم الفني" />
          <div className="mx-4 border-t border-line/5" />
          <Row href="/profile" icon={<Info className="h-5 w-5" />} label="عن التطبيق" />
        </div>

        <ThemeSwitcher />

        <ModeSwitcher />

        <div className="overflow-hidden rounded-xl2 bg-surface shadow-card">
          {isGuest ? (
            <Row href="/onboarding" icon={<LogIn className="h-5 w-5" />} label="تسجيل الدخول" />
          ) : (
            <button onClick={signOut} className="tap flex w-full items-center gap-3 px-4 py-3.5 text-right">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand">
                <LogOut className="h-5 w-5" />
              </span>
              <span className="flex-1 text-[14px] font-bold text-brand">تسجيل الخروج</span>
            </button>
          )}
        </div>

        <p className="pt-1 text-center text-[11px] font-semibold text-ink-faint">
          دار الأعرجي — نموذج تجريبي · الإصدار 0.1
        </p>
      </div>
    </div>
  );
}
