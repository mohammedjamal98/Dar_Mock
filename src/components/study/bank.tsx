"use client";

import Link from "next/link";
import { Calendar, ChevronLeft, FileText, Gift, ListChecks, Lock } from "lucide-react";
import { useEntitlement } from "@/lib/entitlement";
import { getCourse } from "@/lib/mock";
import { examSessionLabel, type BankPaper } from "@/lib/data/study";
import { StudyBadge } from "./kit";

/**
 * Whether the paper opens for this learner. The real app reads `isAccessible`
 * off the DTO; the mock derives it from the same entitlement the course pages
 * use, so redeeming a code also opens the course's papers.
 */
export function usePaperAccess() {
  const { isEntitled } = useEntitlement();
  return (p: BankPaper) =>
    p.isFreePreview ||
    p.linkedCourseIds.some((id) => {
      const c = getCourse(id);
      return !!c && isEntitled(c);
    });
}

/** QuestionBankCard (`_PaperCard`). */
export function QuestionBankCard({ paper, accessible, showSubtitle = true }: { paper: BankPaper; accessible: boolean; showSubtitle?: boolean }) {
  const subtitle = [paper.subjectName, paper.stageName].filter(Boolean).join(" · ");
  return (
    <Link href={`/bank/${paper.slug}`} className="tap flex items-start gap-3 rounded-xl2 bg-surface p-3 shadow-card">
      <div className="relative h-[52px] w-[52px] shrink-0">
        <div className={`flex h-[52px] w-[52px] items-center justify-center rounded-2xl ${accessible ? "bg-brand-50 text-brand" : "bg-surface-sunken text-ink-faint"}`}>
          <FileText className="h-6 w-6" />
        </div>
        {!accessible && (
          <span className="absolute bottom-0 end-0 flex h-5 w-5 items-center justify-center rounded-full border-2 border-surface bg-gold-fill text-white">
            <Lock className="h-2.5 w-2.5" />
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-[13.5px] font-extrabold leading-[1.35] text-ink">{paper.title || "بنك أسئلة"}</p>
        {showSubtitle && subtitle && <p className="mt-0.5 truncate text-[11.5px] font-medium leading-[1.3] text-ink-soft">{subtitle}</p>}
        <div className="mt-2 flex flex-wrap gap-1.5">
          <StudyBadge tone={accessible ? "brand" : "gray"} icon={ListChecks}>
            {paper.questions.length} سؤال
          </StudyBadge>
          <StudyBadge tone="gray" icon={Calendar}>
            {paper.year} · {examSessionLabel[paper.session]}
          </StudyBadge>
          {paper.isFreePreview ? (
            <StudyBadge tone="green" icon={Gift}>
              مجاني للجميع
            </StudyBadge>
          ) : (
            !accessible && (
              <StudyBadge tone="amber" icon={Lock}>
                مقفل
              </StudyBadge>
            )
          )}
          {paper.hasPaperDocument && (
            <StudyBadge tone="gray" icon={FileText}>
              الورقة الأصلية
            </StudyBadge>
          )}
        </div>
      </div>
      <ChevronLeft className="mt-4 h-5 w-5 shrink-0 text-ink-faint" />
    </Link>
  );
}
