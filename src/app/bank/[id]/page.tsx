"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  FileText,
  ListChecks,
  Download,
  X,
  Eye,
  EyeOff,
  Award,
  KeyRound,
  Lock,
  ChevronLeft,
  ScanLine,
} from "lucide-react";
import { getQuestionBank, getCourse, getTeacher, bankYears, type BankPdf } from "@/lib/mock";
import { useEntitlement } from "@/lib/entitlement";
import Header from "@/components/Header";
import { Chip, Badge, Button } from "@/components/ui";

/** Stand-in for the real document — page sheets the learner can flip through. */
function PdfViewer({ pdf, onClose }: { pdf: BankPdf; onClose: () => void }) {
  return (
    <div className="fade-in absolute inset-0 z-40 flex flex-col bg-black/70 backdrop-blur-sm">
      <div className="flex items-center gap-2 px-3 py-3 text-white">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-extrabold">{pdf.title}</p>
          <p className="text-[11px] font-medium text-white/60">
            {pdf.pages} صفحة · {pdf.sizeLabel}
          </p>
        </div>
        <button aria-label="تحميل" className="tap flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
          <Download className="h-5 w-5" />
        </button>
        <button aria-label="إغلاق" onClick={onClose} className="tap flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="scroll-area flex-1 space-y-3 px-4 pb-5">
        {Array.from({ length: Math.min(pdf.pages, 4) }, (_, i) => (
          <div key={i} className="rounded-xl bg-white p-5 shadow-card">
            <p className="mb-3 text-center text-[11px] font-bold text-slate-500">
              {pdf.title} — صفحة {i + 1}
            </p>
            <div className="space-y-2">
              {Array.from({ length: 9 }, (_, r) => (
                <span key={r} className="block h-2.5 rounded-full bg-slate-400/25" style={{ width: `${95 - ((r * 13) % 45)}%` }} />
              ))}
            </div>
          </div>
        ))}
        <p className="pb-2 text-center text-[11.5px] font-semibold text-white/60">
          نموذج عرض فقط — الملف الحقيقي {pdf.pages} صفحة.
        </p>
      </div>
    </div>
  );
}

export default function QuestionBankScreen({ params }: { params: { id: string } }) {
  const bank = getQuestionBank(params.id);
  const { isEntitled } = useEntitlement();
  const [tab, setTab] = useState<"questions" | "pdfs">("questions");
  const [year, setYear] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [openPdf, setOpenPdf] = useState<BankPdf | null>(null);

  const course = bank ? getCourse(bank.courseId) : undefined;
  const years = useMemo(() => (bank ? bankYears(bank) : []), [bank]);
  const shown = useMemo(
    () => (bank ? bank.questions.filter((q) => !year || q.year === year) : []),
    [bank, year]
  );

  if (!bank || !course) return notFound();

  const entitled = isEntitled(course);
  const teacher = getTeacher(course.teacherId);

  const toggleAnswer = (id: string) =>
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="relative flex h-full flex-col bg-surface-muted">
      <Header title="بنك الأسئلة الوزارية" subtitle={course.title} />

      <div className="scroll-area flex-1">
        {/* Summary */}
        <div className="bg-surface px-4 pb-4 pt-3 shadow-card">
          <div className="flex items-start gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand">
              <ListChecks className="h-6 w-6" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] font-medium leading-relaxed text-ink-soft">{bank.description}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge tone="brand">{bank.questions.length} سؤال</Badge>
                <Badge tone="gray">
                  <FileText className="h-3.5 w-3.5" /> {bank.pdfs.length} ملف PDF
                </Badge>
                {teacher && <Badge tone="gray">{teacher.name}</Badge>}
              </div>
            </div>
          </div>
        </div>

        {!entitled ? (
          /* Locked — the bank ships with the course, so it unlocks with the same code. */
          <div className="px-4 pt-4">
            <div className="rounded-xl2 border-2 border-gold/40 bg-gold-50 p-5 text-center">
              <span className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-gold-fill text-white">
                <Lock className="h-7 w-7" />
              </span>
              <p className="text-[15px] font-extrabold text-ink">بنك الأسئلة مقفل</p>
              <p className="mx-auto mt-1 max-w-[260px] text-[12.5px] font-medium leading-relaxed text-ink-soft">
                يفتح مع كورس «{course.title}» — امسح رمز نسختك الأصلية وفعّل الكود المخدوش داخل الملزمة.
              </p>
              <div className="mt-4 space-y-2">
                <Button href="/scan" variant="primary" full>
                  <ScanLine className="h-5 w-5" /> امسح رمز النسخة الأصلية
                </Button>
                <Button href={`/course/${course.id}`} variant="ghost" full>
                  <KeyRound className="h-5 w-5" /> عندي الكود — فعّله من صفحة الكورس
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div className="sticky top-0 z-20 bg-surface-muted/95 px-4 pb-2 pt-3 backdrop-blur">
              <div className="flex gap-1 rounded-2xl bg-surface-sunken p-1">
                {(
                  [
                    { id: "questions", label: "الأسئلة", icon: ListChecks },
                    { id: "pdfs", label: "ملفات PDF", icon: FileText },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={`tap flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-[13px] font-extrabold ${
                      tab === t.id ? "bg-surface text-brand shadow-card" : "text-ink-soft"
                    }`}
                  >
                    <t.icon className="h-4 w-4" /> {t.label}
                  </button>
                ))}
              </div>

              {tab === "questions" && (
                <div className="-mx-4 mt-2.5 flex gap-2 overflow-x-auto px-4 no-scrollbar">
                  <Chip as="button" active={year === null} onClick={() => setYear(null)}>
                    كل السنوات
                  </Chip>
                  {years.map((y) => (
                    <Chip key={y} as="button" active={year === y} onClick={() => setYear(year === y ? null : y)}>
                      {y}
                    </Chip>
                  ))}
                </div>
              )}
            </div>

            {tab === "questions" ? (
              <div className="space-y-2.5 px-4 pb-6 pt-2">
                {shown.map((q, i) => {
                  const open = revealed.has(q.id);
                  return (
                    <div key={q.id} className="overflow-hidden rounded-xl2 bg-surface shadow-card">
                      <div className="flex gap-3 p-3.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[12px] font-extrabold text-brand">
                          {i + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                            <Badge tone="gray">
                              {q.session} {q.year}
                            </Badge>
                            <Badge tone="amber">
                              <Award className="h-3.5 w-3.5" /> {q.marks} درجات
                            </Badge>
                          </div>
                          <p className="text-[13.5px] font-medium leading-relaxed text-ink">{q.text}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => toggleAnswer(q.id)}
                        className="tap flex w-full items-center gap-2 border-t border-line/5 px-3.5 py-2.5 text-brand"
                      >
                        {open ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        <span className="text-[12px] font-extrabold">{open ? "إخفاء الإجابة" : "أظهر نموذج الإجابة"}</span>
                      </button>

                      {open && (
                        <div className="fade-in border-t border-line/5 bg-success-50 px-3.5 py-3">
                          <p className="mb-1 text-[11.5px] font-extrabold text-success">نموذج الإجابة الوزاري</p>
                          <p className="text-[13px] font-medium leading-relaxed text-ink">{q.answer}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2.5 px-4 pb-6 pt-2">
                {bank.pdfs.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setOpenPdf(p)}
                    className="tap flex w-full items-center gap-3 rounded-xl2 bg-surface p-3.5 text-right shadow-card"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand">
                      <FileText className="h-6 w-6" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-extrabold text-ink">{p.title}</span>
                      <span className="mt-0.5 block text-[11.5px] font-medium text-ink-soft">
                        {p.year} · {p.pages} صفحة · {p.sizeLabel}
                      </span>
                    </span>
                    <ChevronLeft className="h-5 w-5 shrink-0 text-ink-faint" />
                  </button>
                ))}
                <Link
                  href={`/course/${course.id}`}
                  className="tap flex items-center gap-2 rounded-xl2 border border-dashed border-line/15 p-3.5 text-ink-soft"
                >
                  <ChevronLeft className="h-4 w-4 shrink-0 text-brand" />
                  <span className="text-[12.5px] font-bold">ارجع لدروس الكورس</span>
                </Link>
              </div>
            )}
          </>
        )}
      </div>

      {openPdf && <PdfViewer pdf={openPdf} onClose={() => setOpenPdf(null)} />}
    </div>
  );
}
