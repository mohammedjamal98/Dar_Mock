"use client";

import Link from "next/link";
import { FileText, ListChecks, Lock, ChevronLeft, ScanLine } from "lucide-react";
import { questionBanks, getCourse, getTeacher } from "@/lib/mock";
import { useEntitlement } from "@/lib/entitlement";
import Header from "@/components/Header";
import { Badge, Button } from "@/components/ui";
import { CourseCover } from "@/components/CourseCard";

export default function QuestionBanksScreen() {
  const { isEntitled } = useEntitlement();

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title="بنك الأسئلة الوزارية" subtitle="أسئلة الوزارة وملفاتها لكل كورس" />

      <div className="scroll-area flex-1">
        <div className="space-y-3 px-4 pb-6 pt-4">
          <div className="flex items-start gap-3 rounded-xl2 border border-brand/15 bg-brand-50 p-3.5">
            <ScanLine className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
            <p className="text-[12.5px] font-semibold leading-relaxed text-ink">
              بنك الأسئلة يجي مع الكورس — امسح رمز نسختك الأصلية وفعّل الكود حتى ينفتح إلك.
            </p>
          </div>

          {questionBanks.map((bank) => {
            const course = getCourse(bank.courseId);
            if (!course) return null;
            const locked = !isEntitled(course);
            return (
              <Link
                key={bank.id}
                href={`/bank/${bank.id}`}
                className="tap flex items-center gap-3 rounded-xl2 bg-surface p-3 shadow-card"
              >
                <div className="relative shrink-0">
                  <CourseCover course={course} className="h-14 w-14 rounded-2xl" />
                  {locked && (
                    <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/45 text-white">
                      <Lock className="h-5 w-5" />
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-extrabold text-ink">{course.title}</p>
                  <p className="mt-0.5 truncate text-[11.5px] font-medium text-ink-soft">
                    {getTeacher(course.teacherId)?.name}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <Badge tone={locked ? "gray" : "brand"}>
                      <ListChecks className="h-3.5 w-3.5" /> {bank.questions.length} سؤال
                    </Badge>
                    <Badge tone="gray">
                      <FileText className="h-3.5 w-3.5" /> {bank.pdfs.length} PDF
                    </Badge>
                  </div>
                </div>
                <ChevronLeft className="h-5 w-5 shrink-0 text-ink-faint" />
              </Link>
            );
          })}

          <div className="pt-1">
            <Button href="/scan" variant="soft" full>
              <ScanLine className="h-5 w-5" /> امسح رمز النسخة الأصلية
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
