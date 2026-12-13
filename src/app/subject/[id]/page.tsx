"use client";

import Link from "next/link";
import { BookMarked, BookOpen, BookX } from "lucide-react";
import { getSubject } from "@/lib/mock";
import { copy, subjectCourses, subjectDescription, subjectProducts } from "@/lib/data/store";
import Header from "@/components/Header";
import StoreCartButton from "@/components/StoreCartButton";
import { ProductCard } from "@/components/ProductCard";
import { CourseCard } from "@/components/CourseCard";
import { EmptyState } from "@/components/ui";

function SectionTitle({ title, actionLabel, href }: { title: string; actionLabel: string; href: string }) {
  return (
    <div className="mb-3 flex items-center">
      <h2 className="flex-1 text-[16px] font-extrabold text-ink">{title}</h2>
      <Link href={href} className="tap text-[12.5px] font-bold text-brand">
        {actionLabel}
      </Link>
    </div>
  );
}

/**
 * The app's `SubjectDetailScreen` — a brand header card, then the subject's
 * booklets and its courses (every grade: a subject spans them all, so the
 * learner's own stage default is not applied here).
 */
export default function SubjectDetail({ params }: { params: { id: string } }) {
  const subject = getSubject(params.id);
  const name = subject?.name ?? "—";
  const products = subject ? subjectProducts(subject) : [];
  const courses = subject ? subjectCourses(subject).slice(0, 6) : [];
  const description = subject ? subjectDescription(subject) : undefined;

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title={name} right={<StoreCartButton />} />
      <div className="scroll-area flex-1">
        <div className="px-4 pb-5 pt-3">
          <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-brand-500 to-brand-700 shadow-card">
            <span className="absolute -end-11 -top-14 h-40 w-40 rounded-full bg-white/[0.08]" />
            <span className="absolute -bottom-10 end-[70px] h-20 w-20 rounded-full bg-white/[0.06]" />
            <div className="relative flex items-center p-4">
              <div className="h-20 w-20 shrink-0 rounded-[22px] bg-white/[0.18] p-[3px]">
                <div className="h-full w-full overflow-hidden rounded-[19px]">
                  {subject?.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={subject.image} alt={name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <BookOpen className="h-[34px] w-[34px] text-white" />
                    </div>
                  )}
                </div>
              </div>
              <div className="ms-3.5 min-w-0 flex-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.18] px-[9px] py-[3px] text-[10.5px] font-bold text-white">
                  <BookMarked className="h-[11px] w-[11px]" />
                  {copy.subjectEyebrow}
                </span>
                <h2 className="mt-2 line-clamp-2 text-[21px] font-extrabold leading-[1.2] text-white">{name}</h2>
                {description && (
                  <p className="mt-1 line-clamp-3 text-[12.5px] font-medium leading-[1.5] text-white/85">{description}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {products.length === 0 && courses.length === 0 ? (
          <div className="px-4">
            <EmptyState icon={<BookX className="h-7 w-7" />} title={copy.subjectEmpty} body={copy.subjectEmptyBody} />
          </div>
        ) : (
          <div className="px-4 pb-6">
            {products.length > 0 && (
              <section>
                <SectionTitle
                  title={copy.subjectProductsHeading}
                  actionLabel={copy.subjectViewAllProducts}
                  href={`/products?subject=${params.id}&title=${encodeURIComponent(name)}`}
                />
                <div className="grid grid-cols-2 gap-3">
                  {products.map((p) => (
                    <ProductCard key={p.id} product={p} wide />
                  ))}
                </div>
              </section>
            )}
            {courses.length > 0 && (
              <section className={products.length > 0 ? "mt-6" : ""}>
                <SectionTitle
                  title={copy.subjectCoursesHeading}
                  actionLabel={copy.subjectViewAllCourses}
                  href={`/courses?subject=${params.id}&allStages=1`}
                />
                <div className="grid grid-cols-2 gap-3">
                  {courses.map((c) => (
                    <CourseCard key={c.id} course={c} wide />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
