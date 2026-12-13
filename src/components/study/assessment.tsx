"use client";

import Link from "next/link";
import { ChevronLeft, CircleCheckBig, Clock, FileText, Hourglass, PencilLine } from "lucide-react";
import { StudyBadge } from "./kit";
import { docHref, formatScore, type AssessmentQuestion, type SubmissionStatus } from "@/lib/data/study";

/**
 * AssessmentStatusBadge — the one place a status becomes a colour, an icon and
 * a word. null = never opened ("مطلوب").
 */
export function AssessmentStatusBadge({
  status,
  score,
  maxScore,
}: {
  status: SubmissionStatus | null;
  score?: number;
  maxScore?: number;
}) {
  if (status === null)
    return (
      <StudyBadge tone="amber" icon={Clock}>
        مطلوب
      </StudyBadge>
    );
  if (status === "draft")
    return (
      <StudyBadge tone="amber" icon={PencilLine}>
        لم يُسلَّم
      </StudyBadge>
    );
  if (status === "submitted")
    return (
      <StudyBadge tone="brand" icon={Hourglass}>
        بانتظار التصحيح
      </StudyBadge>
    );
  return (
    <StudyBadge tone="green" icon={CircleCheckBig}>
      {score === undefined ? "تم التصحيح" : `${formatScore(score)}/${formatScore(maxScore ?? 0)}`}
    </StudyBadge>
  );
}

/**
 * AppAuthoredText, approximated: formulas arrive inline in the text. KaTeX is
 * not needed for the mock — `plaintext` bidi keeps a Latin formula readable
 * inside an Arabic sentence.
 */
export function AuthoredText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`block ${className}`} style={{ unicodeBidi: "plaintext" }}>
      {text}
    </span>
  );
}

/** AssessmentAttachment — an inline image worksheet, or a "فتح ورقة العمل" row for a PDF. */
export function AssessmentAttachment({ question }: { question: AssessmentQuestion }) {
  const a = question.attachment;
  if (!a) return null;
  const href = docHref(a.docId, "ورقة العمل");
  if (a.kind === "image") {
    return (
      <Link href={href} className="tap mt-2 block h-[200px] w-full overflow-hidden rounded-xl bg-surface-muted">
        <SineFigure />
      </Link>
    );
  }
  return (
    <Link href={href} className="tap mt-2 flex items-center gap-2 rounded-xl bg-surface-muted px-3 py-2.5">
      <FileText className="h-[18px] w-[18px] text-brand" />
      <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold text-ink">فتح ورقة العمل</span>
      <ChevronLeft className="h-4 w-4 text-ink-faint" />
    </Link>
  );
}

/** A drawn worksheet figure (stands in for the presigned image). */
export function SineFigure() {
  return (
    <svg viewBox="0 0 320 200" className="h-full w-full">
      <line x1="20" y1="100" x2="300" y2="100" className="stroke-ink-faint" strokeWidth="1.2" />
      <line x1="40" y1="20" x2="40" y2="180" className="stroke-ink-faint" strokeWidth="1.2" />
      <path d="M40 100 C 75 30, 110 30, 145 100 S 215 170, 250 100" fill="none" className="stroke-brand-500" strokeWidth="2.5" />
      <text x="255" y="92" className="fill-ink-soft" fontSize="12">y = sin(x)</text>
      <text x="140" y="118" className="fill-ink-faint" fontSize="11">π</text>
      <text x="245" y="118" className="fill-ink-faint" fontSize="11">2π</text>
    </svg>
  );
}

/** A photographed page of handwritten work (the uploaded submission photo). */
export function FauxPhoto({ seed }: { seed: number }) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[14px] bg-[#f3eee2]">
      <div className="absolute inset-2 space-y-[7px] pt-1" style={{ transform: `rotate(${(seed % 3) - 1}deg)` }}>
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="h-[2px] rounded-full bg-[#2b3a67]/45" style={{ width: `${55 + ((seed * 13 + i * 17) % 40)}%`, marginInlineStart: i % 3 === 0 ? 0 : 6 }} />
        ))}
      </div>
    </div>
  );
}

/** The figure printed beside a bank question (stands in for a diagram image). */
export function TangentFigure() {
  return (
    <svg viewBox="0 0 320 180" className="h-full w-full">
      <line x1="20" y1="160" x2="300" y2="160" className="stroke-ink-faint" strokeWidth="1.2" />
      <line x1="160" y1="10" x2="160" y2="170" className="stroke-ink-faint" strokeWidth="1.2" />
      <path d="M90 20 Q 160 300 230 20" fill="none" className="stroke-brand-500" strokeWidth="2.5" />
      <line x1="170" y1="170" x2="290" y2="20" className="stroke-gold" strokeWidth="2" />
      <circle cx="215" cy="77" r="4" className="fill-ink" />
      <text x="222" y="80" className="fill-ink-soft" fontSize="11">(3، 9)</text>
      <text x="236" y="30" className="fill-ink-soft" fontSize="11">y = x²</text>
    </svg>
  );
}
