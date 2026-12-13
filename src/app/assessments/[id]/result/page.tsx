"use client";

import { useSearchParams } from "next/navigation";
import { Award, Check, CircleAlert, CircleDot, MessageSquare, Target, X } from "lucide-react";
import { useSession } from "@/lib/session";
import { resolveAssessment, useStudyStore } from "@/lib/data/study-store";
import { decodeSelections, formatScore, getStudyAssessment, scoreQuiz, type AnswerResult } from "@/lib/data/study";
import { Button, ProgressBar } from "@/components/ui";
import { SkeletonList, StudyBadge, StudyScreen, StudySignInGate } from "@/components/study/kit";
import { AuthoredText } from "@/components/study/assessment";

/** SubmissionResultScreen — the score, the grader's comment, and (quizzes) the answers. */
export default function SubmissionResultScreen({ params }: { params: { id: string } }) {
  const { isGuest } = useSession();
  const store = useStudyStore();
  const search = useSearchParams();
  const seed = getStudyAssessment(params.id);
  const a = store && seed ? resolveAssessment(store, seed) : undefined;

  const body = (() => {
    if (isGuest) return <StudySignInGate body="واجباتك ودرجاتك تظهر هنا بعد ما تسجّل دخولك وتشترك بكورس." />;
    if (!store) return <SkeletonList count={4} height={110} />;
    // The result opens exactly when graded, not before.
    const fromQuery = decodeSelections(search.get("a"));
    const selections = fromQuery ?? a?.result?.selections;
    if (!a || (a.status !== "graded" && !fromQuery)) {
      return (
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-surface-sunken text-ink-faint">
            <CircleAlert className="h-7 w-7" />
          </div>
          <p className="text-[15px] font-extrabold text-ink">النتيجة ما زالت غير جاهزة.</p>
          <div className="mt-4">
            <Button variant="soft" href={`/assessments/${params.id}`}>
              الواجب
            </Button>
          </div>
        </div>
      );
    }

    const scored = a.kind === "quiz" && selections ? scoreQuiz(a, selections) : null;
    const score = scored?.score ?? a.result?.score ?? 0;
    const max = a.totalMaxScore;
    const passed = a.passScore === null ? null : score >= a.passScore;
    const [fill, headline] =
      passed === true ? ["bg-success-fill", "أحسنت! 🎉"] : passed === false ? ["bg-brand-500", "محتاج مراجعة"] : ["bg-surface-raised", "تم التصحيح"];
    const auto = a.kind === "quiz" ? true : a.result?.isAutoGraded ?? false;
    const comment = a.result?.comment;

    return (
      <div className="p-4 pb-6">
        {/* Score card */}
        <div className="overflow-hidden rounded-xl2 bg-surface shadow-card">
          <div className={`flex items-center gap-3.5 p-4 ${fill}`}>
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[18px] bg-white/15">
              <span className="text-[22px] font-extrabold leading-[1.1] text-white">{formatScore(score)}</span>
              <span className="text-[13px] font-bold leading-[1.1] text-white/70">/{formatScore(max)}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-extrabold leading-[1.3] text-white">{headline}</p>
              <p className="mt-0.5 text-[12px] font-medium leading-[1.4] text-white/85">{auto ? "تصحيح تلقائي" : "صححه المعلم"}</p>
            </div>
          </div>
          <div className="p-3.5">
            <ProgressBar value={max > 0 ? (score / max) * 100 : 0} />
            <div className="mt-2.5 flex flex-wrap gap-2">
              <StudyBadge tone="gray" icon={Award}>
                الدرجة {formatScore(max)}
              </StudyBadge>
              {a.passScore !== null ? (
                <StudyBadge tone={passed ? "green" : "amber"} icon={Target}>
                  درجة النجاح {formatScore(a.passScore)}
                </StudyBadge>
              ) : (
                <StudyBadge tone="gray" icon={CircleDot}>
                  بدون درجة نجاح
                </StudyBadge>
              )}
            </div>
          </div>
        </div>

        {comment && comment.trim() && (
          <div className="mt-4 rounded-xl2 bg-surface p-3.5 shadow-card">
            <div className="flex items-center gap-1.5">
              <MessageSquare className="h-[15px] w-[15px] text-brand" />
              <p className="text-[12.5px] font-bold text-ink-soft">ملاحظة المُصحّح</p>
            </div>
            <p className="mt-1.5 text-[13.5px] font-medium leading-[1.8] text-ink">{comment}</p>
          </div>
        )}

        {/* Quizzes only — a homework result is a score and a comment. */}
        {scored && scored.answers.length > 0 && (
          <>
            <p className="mb-2.5 mt-5 text-[15px] font-extrabold text-ink">مراجعة الإجابات</p>
            <div className="space-y-2.5">
              {scored.answers.map((ans) => (
                <AnswerCard key={ans.questionId} answer={ans} />
              ))}
            </div>
          </>
        )}
      </div>
    );
  })();

  return (
    <StudyScreen title="النتيجة" subtitle={seed?.title}>
      {body}
    </StudyScreen>
  );
}

function AnswerCard({ answer }: { answer: AnswerResult }) {
  const correct = answer.isCorrect;
  return (
    <div className="rounded-xl2 bg-surface p-3.5 shadow-card">
      <div className="flex items-start gap-2.5">
        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${correct ? "bg-success-50 text-success" : "bg-brand-50 text-brand"}`}>
          {correct ? <Check className="h-[13px] w-[13px]" strokeWidth={3} /> : <X className="h-[13px] w-[13px]" strokeWidth={3} />}
        </span>
        <AuthoredText text={answer.questionText} className="flex-1 text-[13px] font-bold leading-[1.6] text-ink" />
        <span className={`shrink-0 text-[12px] font-extrabold leading-[1.2] ${correct ? "text-success" : "text-ink-faint"}`}>
          {formatScore(answer.awardedScore)}/{formatScore(answer.maxScore)}
        </span>
      </div>
      <Line label="إجابتك:" value={answer.selectedOptionText} tone={correct ? "text-success" : "text-brand"} className="mt-2.5" />
      {/* The right answer only where it was got wrong. */}
      {!correct && answer.correctOptionText && <Line label="الصحيح:" value={answer.correctOptionText} tone="text-success" className="mt-1.5" />}
    </div>
  );
}

function Line({ label, value, tone, className }: { label: string; value?: string; tone: string; className: string }) {
  return (
    <div className={`flex items-start gap-1.5 ${className}`}>
      <span className="text-[11.5px] font-medium leading-[1.5] text-ink-faint">{label}</span>
      <AuthoredText text={value || "—"} className={`flex-1 text-[12.5px] font-bold leading-[1.5] ${tone}`} />
    </div>
  );
}
