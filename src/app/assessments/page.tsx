import Link from "next/link";
import { Clock, CheckCircle2, Hourglass, ChevronLeft, ClipboardList } from "lucide-react";
import { assessments, getCourse, type Assessment } from "@/lib/mock";
import Header from "@/components/Header";
import { Badge } from "@/components/ui";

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
