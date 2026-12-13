"use client";

import Link from "next/link";
import { ChevronLeft, ListChecks, Lock, LogIn, NotebookPen, UserPlus, X, type LucideIcon } from "lucide-react";
import Header from "@/components/Header";
import { Badge, Button } from "@/components/ui";
import type { LessonAssessmentRow, SubmissionStatus } from "@/lib/data/learning";

/**
 * Slice-D building blocks — ports of the Flutter kit pieces the learning screens
 * lean on that the shared `ui.tsx` does not carry (AppScreen, the sign-in gate
 * routed to /login, the shadcn text field, the assessment row).
 */

/** `AppScreen` — header, scrolling body, optional pinned footer. */
export function LearningScreen({
  title,
  subtitle,
  header,
  footer,
  children,
}: {
  title?: string;
  subtitle?: string;
  /** Replaces the default header (the lesson player's header + video). */
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <>
      {header ?? <Header title={title} subtitle={subtitle} />}
      <div className="scroll-area">{children}</div>
      {footer}
    </>
  );
}

/** The pinned bottom bar: `surface` with a top hairline, 12px all round. */
export function FooterBar({ children }: { children: React.ReactNode }) {
  return <div className="shrink-0 border-t border-line/5 bg-surface p-3">{children}</div>;
}

/** `SignInGate` — the Flutter one pushes `LoginScreen`, so this goes to /login. */
export function LearnSignInGate({
  title = "سجّل دخولك للمتابعة",
  body = "سوّي حساب أو سجّل دخولك حتى تتابع كورساتك وطلباتك وتقدمك.",
  inline = false,
}: {
  title?: string;
  body?: string;
  inline?: boolean;
}) {
  return (
    <div className={`flex flex-col items-center px-8 text-center ${inline ? "py-8" : "flex-1 justify-center py-12"}`}>
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand">
        <UserPlus className="h-[30px] w-[30px]" strokeWidth={1.9} />
      </div>
      <p className="text-[16px] font-extrabold text-ink">{title}</p>
      <p className="mt-1.5 text-[13px] font-medium leading-[1.65] text-ink-soft">{body}</p>
      <div className="mt-5 w-[240px]">
        <Button href="/login" full>
          <LogIn className="h-[18px] w-[18px]" /> تسجيل الدخول
        </Button>
      </div>
    </div>
  );
}

/** shadcn `TextField` with a leading icon and the clear affordance. */
export function TextField({
  value,
  onChange,
  onSubmit,
  placeholder,
  icon: IconCmp,
  clearable = true,
  ltr = false,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit?: () => void;
  placeholder: string;
  icon: LucideIcon;
  clearable?: boolean;
  /** Codes are Latin — type them left-to-right. */
  ltr?: boolean;
}) {
  return (
    <div className="relative min-w-0 flex-1">
      <IconCmp className="pointer-events-none absolute start-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-faint" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onSubmit?.()}
        placeholder={placeholder}
        dir={ltr && value ? "ltr" : undefined}
        className={`h-11 w-full rounded-2xl border border-line/10 bg-surface ps-10 text-[14px] font-bold text-ink outline-none placeholder:text-[13px] placeholder:font-medium placeholder:text-ink-faint focus:border-brand-500/60 ${
          clearable ? "pe-9" : "pe-3"
        } ${ltr && value ? "text-right" : ""}`}
      />
      {clearable && value && (
        <button
          aria-label="مسح"
          onClick={() => onChange("")}
          className="tap absolute end-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-ink-faint"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

/** `AssessmentStatusBadge`. */
export function AssessmentStatusBadge({ status, score, maxScore }: { status: SubmissionStatus; score?: number; maxScore: number }) {
  if (status === null) return <Badge tone="amber">مطلوب</Badge>;
  if (status === "draft") return <Badge tone="amber">لم يُسلَّم</Badge>;
  if (status === "submitted") return <Badge tone="brand">بانتظار التصحيح</Badge>;
  return <Badge tone="green">{score !== undefined ? `${score} / ${maxScore}` : "تم التصحيح"}</Badge>;
}

const actionLabel = (s: SubmissionStatus) =>
  s === null ? "ابدأ" : s === "draft" ? "أكمل" : s === "submitted" ? "بانتظار التصحيح" : "شوف النتيجة";

/** `LessonAssessmentRow` — opens the take screen in slice E. */
export function AssessmentRowCard({ row }: { row: LessonAssessmentRow }) {
  const quiz = row.kind === "quiz";
  const IconCmp = quiz ? ListChecks : NotebookPen;
  const meta = [quiz ? "اختبار" : "واجب", quiz && row.questionCount > 0 ? `${row.questionCount} سؤال` : null, row.maxScore > 0 ? `الدرجة ${row.maxScore}` : null]
    .filter(Boolean)
    .join(" · ");
  const body = (
    <div className="flex items-center gap-3 rounded-[20px] bg-surface p-3 shadow-card">
      <div className="relative h-[42px] w-[42px] shrink-0">
        <div
          className={`flex h-[42px] w-[42px] items-center justify-center rounded-[14px] ${
            row.locked ? "bg-surface-sunken text-ink-faint" : quiz ? "bg-brand-50 text-brand" : "bg-gold-50 text-gold"
          }`}
        >
          <IconCmp className="h-5 w-5" />
        </div>
        {row.locked && (
          <span className="absolute bottom-0 end-0 flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-surface bg-gold-fill text-white">
            <Lock className="h-[9px] w-[9px]" />
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-extrabold leading-[1.3] text-ink">{row.title}</p>
        <p className="mt-0.5 truncate text-[11.5px] font-medium leading-[1.3] text-ink-soft">{meta}</p>
        <div className="mt-1.5 flex items-center gap-2">
          <AssessmentStatusBadge status={row.status} score={row.score} maxScore={row.maxScore} />
          {row.locked ? (
            <span className="inline-flex min-w-0 items-start gap-1 text-[11.5px] font-medium leading-[1.3] text-ink-faint">
              <Lock className="mt-px h-3 w-3 shrink-0" />
              <span className="line-clamp-2">أكمل المحتوى المطلوب قبل هذا التقييم لفتحه</span>
            </span>
          ) : (
            <span className="truncate text-[11.5px] font-bold text-brand">{actionLabel(row.status)}</span>
          )}
        </div>
      </div>
      {!row.locked && <ChevronLeft className="h-[18px] w-[18px] shrink-0 text-ink-faint" />}
    </div>
  );
  if (row.locked) return body;
  return (
    <Link href={`/assessments/${row.id}`} className="tap block">
      {body}
    </Link>
  );
}

/** Bottom sheet scaffold inside the phone frame (`.sheet-in`). */
export function Sheet({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fade-in absolute inset-0 z-50 flex flex-col justify-end bg-black/40" onClick={onClose}>
      <div className="sheet-in rounded-t-[28px] bg-surface px-4 pb-6 pt-3" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-line/10" />
        {children}
      </div>
    </div>
  );
}
