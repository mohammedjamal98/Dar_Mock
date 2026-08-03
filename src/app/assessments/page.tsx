"use client";

import Link from "next/link";
import { Clock, CheckCircle2, Hourglass, ChevronLeft, ClipboardList } from "lucide-react";
import { getCourse, type Assessment } from "@/lib/mock";
import { useSession } from "@/lib/session";
import Header from "@/components/Header";
import SignInGate from "@/components/SignInGate";
import { Badge, EmptyState, Button } from "@/components/ui";

function statusMeta(a: Assessment) {
  switch (a.status) {
    case "open":
      return { badge: <Badge tone="amber"><Clock className="h-3.5 w-3.5" /> مطلوب</Badge>, icon: <Clock className="h-5 w-5 text-amber-500" /> };
    case "submitted":
      return { badge: <Badge tone="blue"><Hourglass className="h-3.5 w-3.5" /> بانتظار التصحيح</Badge>, icon: <Hourglass className="h-5 w-5 text-indigo-500" /> };
    case "graded":
      return {
        badge: <Badge tone="green"><CheckCircle2 className="h-3.5 w-3.5" /> {a.grade!.score}/{a.maxScore}</Badge>,
        icon: <CheckCircle2 className="h-5 w-5 text-emerald-500" />,
      };
  }
}

export default function AssessmentsScreen() {
  const { isGuest, assessments } = useSession();

  if (isGuest) {
    return (
      <div className="flex h-full flex-col bg-surface-muted">
        <Header title="الواجبات والاختبارات" />
        <SignInGate body="واجباتك ودرجاتك تظهر هنا بعد ما تسجّل دخولك وتشترك بكورس." />
      </div>
    );
  }

  if (assessments.length === 0) {
    return (
      <div className="flex h-full flex-col bg-surface-muted">
        <Header title="الواجبات والاختبارات" />
        <div className="scroll-area flex-1">
          <EmptyState
            icon={<ClipboardList className="h-7 w-7" />}
            title="ما عندك واجبات"
            body="بعد ما تبدأ أول كورس، واجباتك واختباراتك راح تظهر هنا."
          />
          <div className="mx-auto w-fit">
            <Button href="/courses" variant="primary">
              تصفّح الكورسات
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header
        title="الواجبات والاختبارات"
        subtitle={`${assessments.filter((a) => a.status === "open").length} مطلوبة · ${assessments.filter((a) => a.status === "graded").length} مُصححة`}
      />
      <div className="scroll-area flex-1">
        <div className="space-y-3 p-4">
          {assessments.map((a) => {
            const course = getCourse(a.courseId);
            const meta = statusMeta(a);
            return (
              <Link key={a.id} href={`/assessments/${a.id}`} className="tap flex items-center gap-3 rounded-xl2 bg-white p-4 shadow-card">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surface-muted">{meta.icon}</div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-extrabold text-ink">{a.title}</p>
                  <p className="mt-0.5 truncate text-[11.5px] font-medium text-ink-soft">{course?.title}</p>
                  <div className="mt-2">{meta.badge}</div>
                </div>
                <ChevronLeft className="h-5 w-5 shrink-0 text-ink-faint" />
              </Link>
            );
          })}

          <div className="mt-2 flex items-center gap-3 rounded-xl2 border border-dashed border-black/10 p-4 text-ink-faint">
            <ClipboardList className="h-5 w-5" />
            <p className="text-[12.5px] font-medium">تظهر هنا كل واجباتك واختباراتك من جميع الكورسات.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
