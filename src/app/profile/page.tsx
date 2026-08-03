import Link from "next/link";
import {
  GraduationCap,
  CreditCard,
  Bell,
  Globe,
  MessageCircle,
  Info,
  LogOut,
  ChevronLeft,
  Flame,
  BookOpen,
  Award,
  Pencil,
  Package,
  Store,
} from "lucide-react";
import { user, enrolledCourses, assessments } from "@/lib/mock";
import { Avatar } from "@/components/ui";

function Row({ href, icon, label, danger = false }: { href: string; icon: React.ReactNode; label: string; danger?: boolean }) {
  return (
    <Link href={href} className="tap flex items-center gap-3 px-4 py-3.5">
      <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${danger ? "bg-red-50 text-red-500" : "bg-surface-muted text-ink-soft"}`}>
        {icon}
      </span>
      <span className={`flex-1 text-[14px] font-bold ${danger ? "text-red-500" : "text-ink"}`}>{label}</span>
      {!danger && <ChevronLeft className="h-5 w-5 text-ink-faint" />}
    </Link>
  );
}

export default function ProfileScreen() {
  const enrolled = enrolledCourses().length;
  const gradedCount = assessments.filter((a) => a.status === "graded").length;

  return (
    <div className="pb-8">
      {/* Header card */}
      <div className="bg-gradient-to-b from-brand to-brand-dark px-4 pb-8 pt-5 text-white">
        <div className="flex items-center gap-3">
          <Avatar initial={user.initial} className="h-16 w-16 text-[26px] ring-4 ring-white/25" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[18px] font-extrabold">{user.name}</p>
            <p className="text-[12.5px] font-medium text-white/80">{user.phone}</p>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold">
              <GraduationCap className="h-3.5 w-3.5" /> {user.stageLabel}
            </span>
          </div>
          <button className="tap flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
            <Pencil className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="-mt-5 px-4">
        <div className="grid grid-cols-3 gap-2.5 rounded-xl2 bg-white p-3 shadow-card">
          {[
            { icon: <Flame className="h-5 w-5 text-amber-500" />, n: user.streakDays, l: "أيام متتالية" },
            { icon: <BookOpen className="h-5 w-5 text-brand" />, n: enrolled, l: "كورسات" },
            { icon: <Award className="h-5 w-5 text-emerald-500" />, n: gradedCount, l: "واجبات مُصححة" },
          ].map((s, i) => (
            <div key={i} className="flex flex-col items-center gap-1 py-1">
              {s.icon}
              <span className="text-[18px] font-extrabold text-ink">{s.n}</span>
              <span className="text-[10.5px] font-semibold text-ink-faint">{s.l}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Menu */}
      <div className="mt-4 space-y-3 px-4">
        <div className="overflow-hidden rounded-xl2 bg-white shadow-card">
          <Row href="/orders" icon={<Package className="h-5 w-5" />} label="طلباتي" />
          <div className="mx-4 border-t border-black/5" />
          <Row href="/learn" icon={<BookOpen className="h-5 w-5" />} label="كورساتي وتعلّمي" />
          <div className="mx-4 border-t border-black/5" />
          <Row href="/subscribe" icon={<CreditCard className="h-5 w-5" />} label="اشتراكاتي والفواتير" />
          <div className="mx-4 border-t border-black/5" />
          <Row href="/profile" icon={<GraduationCap className="h-5 w-5" />} label="المرحلة الدراسية" />
        </div>

        <div className="overflow-hidden rounded-xl2 bg-white shadow-card">
          <Row href="/notifications" icon={<Bell className="h-5 w-5" />} label="الإشعارات" />
          <div className="mx-4 border-t border-black/5" />
          <Row href="/profile" icon={<Globe className="h-5 w-5" />} label="اللغة — العربية" />
          <div className="mx-4 border-t border-black/5" />
          <Row href="/agents" icon={<Store className="h-5 w-5" />} label="وكلاء الأعرجي" />
          <div className="mx-4 border-t border-black/5" />
          <Row href="/chat" icon={<MessageCircle className="h-5 w-5" />} label="الدعم الفني" />
          <div className="mx-4 border-t border-black/5" />
          <Row href="/profile" icon={<Info className="h-5 w-5" />} label="عن التطبيق" />
        </div>

        <div className="overflow-hidden rounded-xl2 bg-white shadow-card">
          <Row href="/onboarding" icon={<LogOut className="h-5 w-5" />} label="تسجيل الخروج" danger />
        </div>

        <p className="pt-1 text-center text-[11px] font-semibold text-ink-faint">
          دار الأعرجي — نموذج تجريبي · الإصدار 0.1
        </p>
      </div>
    </div>
  );
}
