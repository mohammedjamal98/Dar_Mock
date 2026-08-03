"use client";

import { useState } from "react";
import { notFound } from "next/navigation";
import { Camera, X, CheckCircle2, Hourglass, Award, Clock, ImageIcon } from "lucide-react";
import { getAssessment, getCourse } from "@/lib/mock";
import Header from "@/components/Header";
import { Button, Badge } from "@/components/ui";

export default function AssessmentDetail({ params }: { params: { id: string } }) {
  const assessment = getAssessment(params.id);
  const [photos, setPhotos] = useState<number[]>(
    assessment?.submission ? Array.from({ length: assessment.submission.photos }, (_, i) => i) : []
  );
  const [submitted, setSubmitted] = useState(assessment?.status !== "open");
  if (!assessment) return notFound();

  const course = getCourse(assessment.courseId);
  const graded = assessment.status === "graded" && assessment.grade;

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title="الواجب" subtitle={course?.title} />

      <div className="scroll-area flex-1">
        <div className="space-y-5 p-4">
          {/* Title */}
          <div className="rounded-xl2 bg-white p-4 shadow-card">
            <h1 className="text-[17px] font-extrabold leading-snug text-ink">{assessment.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge tone="gray"><Award className="h-3.5 w-3.5" /> الدرجة {assessment.maxScore}</Badge>
              <Badge tone={assessment.status === "open" ? "amber" : "blue"}>
                <Clock className="h-3.5 w-3.5" /> {assessment.dueLabel}
              </Badge>
            </div>
          </div>

          {/* Grade result */}
          {graded && assessment.grade && (
            <div className="overflow-hidden rounded-xl2 bg-white shadow-card">
              <div className="flex items-center gap-4 bg-gradient-to-l from-emerald-500 to-emerald-600 p-4 text-white">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
                  <span className="text-[22px] font-extrabold">
                    {assessment.grade.score}
                    <span className="text-[13px] font-bold text-white/70">/{assessment.maxScore}</span>
                  </span>
                </div>
                <div>
                  <p className="text-[15px] font-extrabold">أحسنت! 🎉</p>
                  <p className="text-[12px] font-medium text-white/85">صُحّح في {assessment.grade.gradedAt}</p>
                </div>
              </div>
              <div className="p-4">
                <p className="mb-1 text-[12.5px] font-bold text-ink-soft">ملاحظة المُصحّح</p>
                <p className="text-[13.5px] font-medium leading-relaxed text-ink">{assessment.grade.comment}</p>
              </div>
            </div>
          )}

          {/* Questions */}
          <div>
            <h2 className="mb-2 text-[15px] font-extrabold text-ink">الأسئلة</h2>
            <div className="space-y-2.5">
              {assessment.questions.map((q, i) => (
                <div key={i} className="flex gap-3 rounded-xl2 bg-white p-3.5 shadow-card">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[12px] font-extrabold text-brand">
                    {i + 1}
                  </span>
                  <p className="text-[13.5px] font-medium leading-relaxed text-ink">{q}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Answers / submission */}
          <div>
            <h2 className="mb-2 text-[15px] font-extrabold text-ink">إجاباتك</h2>

            {submitted ? (
              <div className="rounded-xl2 bg-white p-4 shadow-card">
                <div className="mb-3 flex items-center gap-2">
                  {graded ? (
                    <Badge tone="green"><CheckCircle2 className="h-3.5 w-3.5" /> تم التصحيح</Badge>
                  ) : (
                    <Badge tone="blue"><Hourglass className="h-3.5 w-3.5" /> بانتظار التصحيح</Badge>
                  )}
                  <span className="text-[12px] font-medium text-ink-faint">
                    {assessment.submission?.submittedAt ?? "تم التسليم الآن"}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {photos.map((p) => (
                    <div key={p} className="flex aspect-square items-center justify-center rounded-xl bg-surface-sunken text-ink-faint">
                      <ImageIcon className="h-6 w-6" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-xl2 bg-white p-4 shadow-card">
                <p className="mb-3 text-[12.5px] font-medium text-ink-soft">
                  صوّر إجاباتك المكتوبة بخط اليد وأرفقها هنا.
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {photos.map((p) => (
                    <div key={p} className="relative flex aspect-square items-center justify-center rounded-xl bg-surface-sunken text-ink-faint">
                      <ImageIcon className="h-6 w-6" />
                      <button
                        onClick={() => setPhotos((prev) => prev.filter((x) => x !== p))}
                        className="tap absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => setPhotos((prev) => [...prev, (prev[prev.length - 1] ?? -1) + 1])}
                    className="tap flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-black/15 text-ink-faint"
                  >
                    <Camera className="h-6 w-6" />
                    <span className="text-[10.5px] font-bold">إضافة صورة</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      {!submitted && (
        <div className="shrink-0 border-t border-black/5 bg-white p-3">
          <Button onClick={() => setSubmitted(true)} variant="primary" full disabled={photos.length === 0}>
            تسليم الواجب {photos.length > 0 && `(${photos.length} صورة)`}
          </Button>
        </div>
      )}
    </div>
  );
}
