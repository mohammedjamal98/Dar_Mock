"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Award, Camera, Check, Hourglass, Images, ListChecks, Loader2, Target, X } from "lucide-react";
import { useSession } from "@/lib/session";
import { resolveAssessment, setAssessment, useStudyStore } from "@/lib/data/study-store";
import { encodeSelections, formatScore, getStudyAssessment, type StudyAssessment } from "@/lib/data/study";
import { Button, EmptyState, ProgressBar } from "@/components/ui";
import { SkeletonList, StudyBadge, StudyScreen, StudySignInGate } from "@/components/study/kit";
import { AssessmentAttachment, AssessmentStatusBadge, AuthoredText, FauxPhoto } from "@/components/study/assessment";

const MAX_PHOTOS = 10;

/**
 * AssessmentTakeScreen — two flows behind one screen. Homework photographs
 * written work and waits for a person; a quiz picks options and is scored
 * inside the submit request. A graded assessment does not open here at all.
 */
export default function AssessmentTakeScreen({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { isGuest } = useSession();
  const store = useStudyStore();
  const seed = getStudyAssessment(params.id);
  const a = store && seed ? resolveAssessment(store, seed) : undefined;

  // Opening the paper creates the draft — it now shows in the list.
  useEffect(() => {
    if (store && seed && store.mode !== "active" && !store.assessments[seed.id]) setAssessment(seed.id, { status: "draft" });
  }, [store, seed]);

  // Graded on arrival → straight to the result.
  useEffect(() => {
    if (a?.status === "graded") router.replace(`/assessments/${a.id}/result`);
  }, [a?.status, a?.id, router]);

  if (isGuest) {
    return (
      <StudyScreen title="الواجب">
        <StudySignInGate body="واجباتك ودرجاتك تظهر هنا بعد ما تسجّل دخولك وتشترك بكورس." />
      </StudyScreen>
    );
  }
  if (!seed) {
    return (
      <StudyScreen title="الواجب">
        <EmptyState icon={<ListChecks className="h-7 w-7" />} title="حدث خطأ ما" body="هذا الواجب غير موجود." />
      </StudyScreen>
    );
  }
  if (!a || a.status === "graded") {
    return (
      <StudyScreen title={seed.title}>
        <SkeletonList count={3} height={120} />
      </StudyScreen>
    );
  }
  return <Taking key={a.id} a={a} />;
}

function Taking({ a }: { a: StudyAssessment }) {
  const router = useRouter();
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [photos, setPhotos] = useState<number[]>(() => Array.from({ length: a.photoCount }, (_, i) => i + 1));
  const [busy, setBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [askSource, setAskSource] = useState(false);

  const isQuiz = a.kind === "quiz";
  const editable = a.status === "draft";
  const questions = a.questions;
  const answered = Object.keys(selections).length;
  const canSubmit = editable && !submitting && !busy && (isQuiz ? questions.length > 0 && answered >= questions.length : photos.length > 0);

  const addPhoto = () => {
    setAskSource(false);
    setBusy(true);
    setTimeout(() => {
      setPhotos((p) => {
        const next = [...p, (p[p.length - 1] ?? 0) + 1];
        setAssessment(a.id, { photoCount: next.length });
        return next;
      });
      setBusy(false);
    }, 600);
  };
  const removePhoto = (n: number) =>
    setPhotos((p) => {
      const next = p.filter((x) => x !== n);
      setAssessment(a.id, { photoCount: next.length });
      return next;
    });

  const submit = () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setTimeout(() => {
      if (isQuiz) {
        // Scored inside the submit call — replace, so Back skips the frozen paper.
        setAssessment(a.id, { status: "graded", selections });
        router.replace(`/assessments/${a.id}/result?a=${encodeURIComponent(encodeSelections(selections))}`);
      } else {
        setAssessment(a.id, { status: "submitted", photoCount: photos.length });
        setSubmitting(false);
      }
    }, 700);
  };

  // The pinned CTA exists only while the work is still a draft.
  const footer = editable ? (
    <Button full onClick={submit} disabled={!canSubmit}>
      {submitting ? <Loader2 className="h-[18px] w-[18px] animate-spin" /> : <Check className="h-[18px] w-[18px]" />}
      {isQuiz ? "سلّم الاختبار" : photos.length === 0 ? "تسليم الواجب" : `تسليم الواجب (${photos.length} صورة)`}
    </Button>
  ) : undefined;

  return (
    <StudyScreen
      title={isQuiz ? "اختبار" : "واجب"}
      subtitle={a.title}
      footer={footer}
      overlay={askSource && <SourceDialog onPick={addPhoto} onClose={() => setAskSource(false)} />}
    >
      <div className="space-y-4 p-4 pb-6">
        {/* Header card */}
        <div className="rounded-xl2 bg-surface p-4 shadow-card">
          <p className="text-[17px] font-extrabold leading-[1.4] text-ink">{a.title}</p>
          {a.description && <p className="mt-1.5 text-[13px] font-medium leading-[1.7] text-ink-soft">{a.description}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <StudyBadge tone="gray" icon={Award}>
              الدرجة {formatScore(a.totalMaxScore)}
            </StudyBadge>
            {a.passScore !== null && (
              <StudyBadge tone="amber" icon={Target}>
                درجة النجاح {formatScore(a.passScore)}
              </StudyBadge>
            )}
            <AssessmentStatusBadge status={a.status} />
          </div>
        </div>

        {a.status === "submitted" && (
          <div className="flex items-center gap-3 rounded-xl2 bg-brand-50 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] bg-brand-500 text-white">
              <Hourglass className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-extrabold leading-[1.3] text-ink">تم التسليم</p>
              <p className="mt-0.5 text-[12px] font-medium leading-[1.5] text-ink-soft">معلمك راح يصحح واجبك ويوصلك إشعار بالنتيجة.</p>
            </div>
          </div>
        )}

        {isQuiz ? (
          questions.length === 0 ? (
            <EmptyState icon={<ListChecks className="h-7 w-7" />} title="ما بيها أسئلة" />
          ) : (
            <div>
              <div className="flex items-center">
                <p className="flex-1 text-[15px] font-extrabold text-ink">الأسئلة</p>
                {editable && (
                  <p className="text-[12px] font-bold text-ink-faint">
                    {answered} من {questions.length}
                  </p>
                )}
              </div>
              {editable ? <ProgressBar value={(answered / questions.length) * 100} className="mb-3 mt-1" /> : <div className="h-3" />}
              <div className="space-y-2.5">
                {questions.map((q, i) => (
                  <div key={q.id} className="rounded-xl2 bg-surface p-3.5 shadow-card">
                    <div className="flex items-start gap-2.5">
                      <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-brand-50 text-[12px] font-extrabold text-brand">{i + 1}</span>
                      <AuthoredText text={q.text} className="flex-1 text-[13.5px] font-bold leading-[1.6] text-ink" />
                    </div>
                    <AssessmentAttachment question={q} />
                    <div className="mt-3 space-y-2">
                      {q.options.map((o) => {
                        const selected = selections[q.id] === o.id;
                        return (
                          <button
                            key={o.id}
                            disabled={!editable || submitting}
                            onClick={() => setSelections((s) => ({ ...s, [q.id]: o.id }))}
                            className={`tap flex w-full items-center gap-2.5 rounded-[14px] px-3 py-[11px] text-start ${
                              selected ? "border-[1.6px] border-brand bg-brand-50" : "border border-line/10 bg-surface-muted"
                            }`}
                          >
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.6px] ${
                                selected ? "border-brand-500 bg-brand-500 text-white" : "border-ink-faint"
                              }`}
                            >
                              {selected && <Check className="h-3 w-3" strokeWidth={3} />}
                            </span>
                            <AuthoredText
                              text={o.text}
                              className={`flex-1 text-[13px] leading-[1.5] ${selected ? "font-extrabold text-ink" : "font-medium text-ink-soft"}`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        ) : (
          <>
            {questions.length > 0 && <AssessmentPaper a={a} />}
            <div>
              <p className="mb-2.5 text-[15px] font-extrabold text-ink">إجاباتك</p>
              <div className="rounded-xl2 bg-surface p-3.5 shadow-card">
                <p className="text-[12.5px] font-medium leading-[1.6] text-ink-soft">
                  {editable ? "صوّر إجاباتك المكتوبة بخط اليد وأرفقها هنا." : "هذي الصور اللي سلّمتها."}
                </p>
                <div className="mt-3">
                  {photos.length === 0 && !editable ? (
                    <p className="text-[12.5px] font-medium text-ink-faint">ما أرفقت أي صورة.</p>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      {photos.map((n) => (
                        <div key={n} className="relative aspect-square">
                          <FauxPhoto seed={n} />
                          {editable && !busy && (
                            <button
                              onClick={() => removePhoto(n)}
                              aria-label="حذف"
                              className="tap absolute -end-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-surface-raised text-white shadow-card"
                            >
                              <X className="h-[13px] w-[13px]" />
                            </button>
                          )}
                        </div>
                      ))}
                      {editable && photos.length < MAX_PHOTOS && (
                        <button
                          disabled={busy}
                          onClick={() => setAskSource(true)}
                          className="tap flex aspect-square flex-col items-center justify-center rounded-[14px] border-2 border-line/10 text-ink-faint"
                        >
                          {busy ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                          ) : (
                            <>
                              <Camera className="h-[22px] w-[22px]" />
                              <span className="mt-1 text-[10.5px] font-bold leading-tight">إضافة صورة</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  )}
                </div>
                {editable && <p className="mt-2.5 text-[11px] font-medium leading-[1.5] text-ink-faint">لحد ١٠ صور. نصغّر الصور تلقائياً قبل الرفع.</p>}
              </div>
            </div>
          </>
        )}
      </div>
    </StudyScreen>
  );
}

/** AssessmentPaper — the homework's questions, numbered, with marks and attachments. */
function AssessmentPaper({ a }: { a: StudyAssessment }) {
  return (
    <div>
      <p className="mb-2.5 text-[15px] font-extrabold text-ink">الأسئلة</p>
      <div className="rounded-xl2 bg-surface p-3.5 shadow-card">
        {a.questions.map((q, i) => (
          <div key={q.id}>
            {i > 0 && <div className="my-3 h-px bg-line/5" />}
            <div className="flex items-start gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-[11.5px] font-extrabold text-ink-soft">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <AuthoredText text={q.text || "سؤال بدون نص"} className="text-[13.5px] font-semibold leading-[1.6] text-ink" />
                {q.maxScore > 0 && <p className="mt-1 text-[11px] font-medium leading-[1.3] text-ink-faint">الدرجة {formatScore(q.maxScore)}</p>}
                <AssessmentAttachment question={q} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** "إضافة صورة" — camera or gallery. */
function SourceDialog({ onPick, onClose }: { onPick: () => void; onClose: () => void }) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center">
      <button aria-label="إغلاق" onClick={onClose} className="fade-in absolute inset-0 bg-black/45" />
      <div className="pop-in relative w-[300px] rounded-xl2 bg-surface p-4 shadow-card">
        <p className="mb-3 text-[15px] font-extrabold text-ink">إضافة صورة</p>
        <div className="space-y-2">
          <Button full onClick={onPick}>
            <Camera className="h-[18px] w-[18px]" /> التقط صورة
          </Button>
          <Button full variant="ghost" onClick={onPick}>
            <Images className="h-[18px] w-[18px]" /> اختر من المعرض
          </Button>
        </div>
      </div>
    </div>
  );
}
