"use client";

import { notFound } from "next/navigation";
import { Users, BookMarked, GraduationCap } from "lucide-react";
import {
  getTeacherBySlug,
  getSubject,
  productsOfTeacher,
  courses,
  teachersOfSubject,
} from "@/lib/mock";
import Header from "@/components/Header";
import CartButton from "@/components/CartButton";
import { Avatar, Rating, SectionHeader, Badge } from "@/components/ui";
import { ProductCard } from "@/components/ProductCard";
import { CourseCard } from "@/components/CourseCard";
import { TeacherCard } from "@/components/TeacherCard";

export default function TeacherProfile({ params }: { params: { slug: string } }) {
  const teacher = getTeacherBySlug(params.slug);
  if (!teacher) return notFound();

  const subject = getSubject(teacher.subjectId);
  const booklets = productsOfTeacher(teacher.id);
  const taught = courses.filter((c) => c.teacherId === teacher.id);
  const peers = teachersOfSubject(teacher.subjectId).filter((t) => t.id !== teacher.id);

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title={teacher.name} right={<CartButton />} />

      <div className="scroll-area flex-1 pb-6">
        {/* Cover banner (16:5 artwork straight from the print team) */}
        {teacher.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={teacher.cover} alt={teacher.name} className="aspect-[16/5] w-full object-cover" />
        ) : (
          <div className="aspect-[16/5] w-full bg-gradient-to-l from-brand-500 to-brand-700" />
        )}

        <div className="space-y-6 px-4">
          {/* Identity card, pulled up over the cover */}
          <div className="-mt-8 flex items-end gap-3">
            <Avatar
              initial={teacher.initial}
              src={teacher.image}
              alt={teacher.name}
              className="h-20 w-20 text-[28px] ring-4 ring-surface-muted"
            />
            <div className="min-w-0 flex-1 pb-1">
              <h1 className="truncate text-[17px] font-extrabold text-ink">{teacher.name}</h1>
              <p className="truncate text-[12.5px] font-medium text-ink-soft">{teacher.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {subject && <Badge tone="brand">{subject.name}</Badge>}
            <Badge tone="amber">
              <Rating value={teacher.rating} />
            </Badge>
            <Badge tone="gray">
              <Users className="h-3.5 w-3.5" />
              {teacher.students.toLocaleString("en-US")} طالب
            </Badge>
          </div>

          <p className="text-[13.5px] font-medium leading-relaxed text-ink-soft">{teacher.bio}</p>

          {booklets.length > 0 && (
            <section>
              <SectionHeader title="ملازم الأستاذ" actionLabel="المتجر" href="/store" />
              <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
                {booklets.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}

          {taught.length > 0 && (
            <section>
              <SectionHeader title="كورساته" actionLabel="كل الكورسات" href="/courses" />
              <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
                {taught.map((c) => (
                  <CourseCard key={c.id} course={c} />
                ))}
              </div>
            </section>
          )}

          {booklets.length === 0 && taught.length === 0 && (
            <div className="flex items-center gap-3 rounded-xl2 border border-line/5 bg-surface p-4 shadow-card">
              <BookMarked className="h-5 w-5 shrink-0 text-brand" />
              <p className="text-[12.5px] font-medium text-ink-soft">
                إصدارات الأستاذ راح تنزل قريباً على المتجر — تابعنا.
              </p>
            </div>
          )}

          {peers.length > 0 && (
            <section>
              <SectionHeader title={`مدرسو ${subject?.name ?? "المادة"}`} actionLabel="كل المدرسين" href="/teachers" />
              <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
                {peers.map((t) => (
                  <TeacherCard key={t.id} teacher={t} />
                ))}
              </div>
            </section>
          )}

          <div className="flex items-start gap-3 rounded-xl2 bg-brand-50 p-4">
            <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
            <p className="text-[12.5px] font-medium text-ink-soft">
              المدرسون بدار الأعرجي كتالوج فقط — ما يسجّلون دخول بالتطبيق، الطالب يوصلهم عبر الملازم والكورسات.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
