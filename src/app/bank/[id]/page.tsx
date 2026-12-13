"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Award,
  BadgeCheck,
  BookOpen,
  Calendar,
  ChevronLeft,
  FileQuestion,
  FileText,
  Gift,
  GraduationCap,
  KeyRound,
  ListChecks,
  Lock,
  ScanLine,
  type LucideIcon,
} from "lucide-react";
import { getCourse, getQuestionBank } from "@/lib/mock";
import { bankPapers, docHref, examSessionLabel, getBankPaper, type BankPaper, type BankQuestion } from "@/lib/data/study";
import { Button, EmptyState } from "@/components/ui";
import { StudyBadge, StudyScreen } from "@/components/study/kit";
import { AuthoredText, TangentFigure } from "@/components/study/assessment";
import { usePaperAccess } from "@/components/study/bank";

/** Older links pass a course's bank id (`qb-…`); open that course's newest paper. */
function findPaper(id: string): BankPaper | undefined {
  const direct = getBankPaper(id);
  if (direct) return direct;
  const legacy = getQuestionBank(id);
  return legacy ? bankPapers.find((p) => p.linkedCourseIds.includes(legacy.courseId)) : undefined;
}

/** QuestionBankDetailScreen — one ministry paper: summary, then questions/files or the lock. */
export default function QuestionBankDetailScreen({ params }: { params: { id: string } }) {
  const paper = findPaper(params.id);
  const access = usePaperAccess();
  const [tab, setTab] = useState<0 | 1>(0);

  if (!paper) {
    return (
      <StudyScreen title="بنك الأسئلة الوزارية">
        <EmptyState icon={<FileQuestion className="h-7 w-7" />} title="حدث خطأ ما" />
      </StudyScreen>
    );
  }

  const accessible = access(paper);
  const hasQuestions = paper.questions.length > 0;
  const hasDocuments = paper.hasPaperDocument || paper.hasAnswerKeyDocument;
  const showTabs = hasQuestions && hasDocuments;
  const documents = tab === 1 || !hasQuestions;

  return (
    <StudyScreen title="بنك الأسئلة الوزارية" subtitle={paper.title}>
      {/* Summary — identical either way, because all of it is public. */}
      <div className="bg-surface px-4 pb-4 pt-3.5">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand">
            <ListChecks className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[16px] font-extrabold leading-[1.35] text-ink">{paper.title}</p>
            {paper.description && <p className="mt-1 text-[13px] font-medium leading-[1.7] text-ink-soft">{paper.description}</p>}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <StudyBadge tone={accessible ? "brand" : "gray"} icon={ListChecks}>
            {paper.questions.length} سؤال
          </StudyBadge>
          <StudyBadge tone="gray" icon={Calendar}>
            {paper.year} · {examSessionLabel[paper.session]}
          </StudyBadge>
          {paper.subjectName && <StudyBadge tone="gray">{paper.subjectName}</StudyBadge>}
          {paper.stageName && (
            <StudyBadge tone="gray" icon={GraduationCap}>
              {paper.stageName}
            </StudyBadge>
          )}
          {paper.isFreePreview && (
            <StudyBadge tone="green" icon={Gift}>
              مجاني للجميع
            </StudyBadge>
          )}
        </div>
      </div>

      {!accessible ? (
        <Locked paper={paper} />
      ) : !hasQuestions && !hasDocuments ? (
        <EmptyState icon={<FileQuestion className="h-7 w-7" />} title="ما في محتوى بعد" body="هذا البنك مفتوح إلك، بس أسئلته وملفاته لسه ما انضافت." />
      ) : (
        <>
          {showTabs && (
            <div className="mx-4 mt-3.5 flex rounded-2xl bg-surface-sunken p-1">
              <TabButton active={tab === 0} icon={ListChecks} label="الأسئلة" onClick={() => setTab(0)} />
              <TabButton active={tab === 1} icon={FileText} label="الملفات" onClick={() => setTab(1)} />
            </div>
          )}
          <div className="px-4 pt-3">
            {documents ? (
              <div className="space-y-2.5">
                {paper.hasPaperDocument && (
                  <DocumentRow icon={FileText} label="الورقة الأصلية" href={docHref(`paper-${paper.slug}`, "الورقة الأصلية", paper.title)} />
                )}
                {paper.hasAnswerKeyDocument && (
                  <DocumentRow icon={KeyRound} label="نموذج الإجابة الوزاري" href={docHref(`key-${paper.slug}`, "نموذج الإجابة الوزاري", paper.title)} />
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                {paper.questions.map((q, i) => (
                  <QuestionCard key={i} q={q} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
      <div className="h-6 shrink-0" />
    </StudyScreen>
  );
}

function Locked({ paper }: { paper: BankPaper }) {
  const inside = (Icon: LucideIcon, label: string) => (
    <div className="mb-1.5 flex items-start gap-2">
      <Icon className="mt-0.5 h-[15px] w-[15px] shrink-0 text-gold" />
      <span className="flex-1 text-[12.5px] font-semibold leading-[1.5] text-ink-soft">{label}</span>
    </div>
  );
  return (
    <div className="px-4 pt-4">
      <div className="rounded-xl2 border-2 border-gold/40 bg-gold-50 p-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold-fill text-white">
          <Lock className="h-[26px] w-[26px]" />
        </div>
        <p className="mt-3 text-center text-[15px] font-extrabold text-ink">بنك الأسئلة مقفل</p>
        <p className="mt-1 text-center text-[12.5px] font-medium leading-[1.7] text-ink-soft">
          {paper.denyReason?.trim() || "يفتح مع الكورس — امسح رمز نسختك الأصلية وفعّل الكود المخدوش داخل الملزمة."}
        </p>
        <p className="mb-2 mt-4 text-[12.5px] font-extrabold text-ink">شنو داخل البنك</p>
        {inside(ListChecks, `${paper.questions.length} سؤال مع نموذج الإجابة الوزاري`)}
        {paper.hasPaperDocument && inside(FileText, "ملف الورقة الوزارية الأصلية")}
        {paper.hasAnswerKeyDocument && inside(KeyRound, "ملف نموذج الإجابة")}
        {paper.linkedCourseIds.length > 0 && (
          <>
            <p className="mb-2 mt-3.5 text-[12.5px] font-extrabold text-ink">يفتح مع هذه الكورسات</p>
            <div className="flex flex-wrap gap-1.5">
              {/* Named, not linked — as in the app. */}
              {paper.linkedCourseIds.map((id) => {
                const c = getCourse(id);
                return c ? (
                  <StudyBadge key={id} tone={c.access === "free" ? "green" : "gray"} icon={BookOpen}>
                    {c.title}
                  </StudyBadge>
                ) : null;
              })}
            </div>
          </>
        )}
        <div className="mt-4">
          <Button full href="/scan">
            <ScanLine className="h-[18px] w-[18px]" /> امسح رمز النسخة الأصلية
          </Button>
        </div>
      </div>
    </div>
  );
}

function TabButton({ active, icon: Icon, label, onClick }: { active: boolean; icon: LucideIcon; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`tap flex flex-1 items-center justify-center gap-1.5 rounded-xl py-[9px] text-[13px] font-extrabold leading-[1.2] ${
        active ? "bg-surface text-brand shadow-card" : "text-ink-soft"
      }`}
    >
      <Icon className="h-[15px] w-[15px]" />
      {label}
    </button>
  );
}

function DocumentRow({ icon: Icon, label, href }: { icon: LucideIcon; label: string; href: string }) {
  return (
    <Link href={href} className="tap flex items-center gap-3 rounded-xl2 bg-surface p-3.5 shadow-card">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-brand-50 text-brand">
        <Icon className="h-[22px] w-[22px]" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[13.5px] font-extrabold leading-[1.3] text-ink">{label}</p>
        <p className="text-[11.5px] font-medium leading-[1.3] text-ink-soft">اضغط للعرض</p>
      </div>
      <ChevronLeft className="h-5 w-5 text-ink-faint" />
    </Link>
  );
}

/** QuestionBankQuestionCard — number, marks, the question, figures, then the model answer. */
function QuestionCard({ q }: { q: BankQuestion }) {
  return (
    <div className="overflow-hidden rounded-xl2 bg-surface shadow-card">
      <div className="flex items-start gap-3 p-3.5">
        <span className="flex h-[30px] min-w-[30px] shrink-0 items-center justify-center rounded-full bg-brand-50 px-2 text-[12px] font-extrabold text-brand">
          {q.number.trim() || "—"}
        </span>
        <div className="min-w-0 flex-1">
          {q.marks !== undefined && (
            <div className="mb-2">
              <StudyBadge tone="amber" icon={Award}>
                {q.marks} درجة
              </StudyBadge>
            </div>
          )}
          <AuthoredText text={q.text} className="text-[13.5px] font-medium leading-[1.8] text-ink" />
          {q.diagrams?.map((d) => (
            <Link key={d} href={docHref(d, "شكل السؤال")} className="tap mt-2.5 block h-[180px] overflow-hidden rounded-xl border border-line/5 bg-surface-muted">
              <TangentFigure />
            </Link>
          ))}
        </div>
      </div>
      {q.modelAnswer?.trim() && (
        <div className="border-t border-line/5 bg-success-50 px-3.5 pb-3.5 pt-3">
          <div className="flex items-center gap-1.5">
            <BadgeCheck className="h-3.5 w-3.5 text-success" />
            <span className="text-[11.5px] font-extrabold leading-[1.3] text-success">نموذج الإجابة الوزاري</span>
          </div>
          <AuthoredText text={q.modelAnswer} className="mt-1.5 text-[13px] font-medium leading-[1.8] text-ink" />
        </div>
      )}
    </div>
  );
}
