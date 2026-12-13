"use client";

import { BookOpen, CirclePlay, Facebook, Instagram, Send, Users } from "lucide-react";
import { getTeacherBySlug, productsOfTeacher } from "@/lib/mock";
import { copy, teacherProductCount, teacherSocials } from "@/lib/data/store";
import EntityProductsScreen from "@/components/EntityProductsScreen";
import { Badge } from "@/components/ui";

/** The app's `TeacherDetailScreen` — cover + hanging portrait, counts, socials, bio, then the products grid. */
export default function TeacherDetail({ params }: { params: { slug: string } }) {
  const teacher = getTeacherBySlug(params.slug);
  if (!teacher) {
    return <EntityProductsScreen title={copy.teachers} header={null} products={[]} />;
  }
  const s = teacherSocials(teacher);
  const socials = [
    { icon: Instagram, url: s.instagram },
    { icon: Send, url: s.telegram },
    { icon: CirclePlay, url: s.youTube },
    { icon: Facebook, url: s.facebook },
  ].filter((x) => !!x.url);
  const productCount = teacherProductCount(teacher);

  const header = (
    <div>
      <div className="relative">
        <div className="aspect-[16/5] w-full bg-gradient-to-l from-brand-500 to-brand-700">
          {teacher.cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={teacher.cover} alt="" className="h-full w-full object-cover" />
          )}
        </div>
        <div className="h-12" />
        <div className="absolute inset-x-4 bottom-0 flex items-end gap-3">
          <div className="h-[88px] w-[88px] shrink-0 rounded-full bg-surface-muted p-1 shadow-card">
            {teacher.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={teacher.image} alt={teacher.name} className="h-full w-full rounded-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-[30px] font-extrabold text-white">
                {teacher.name.charAt(0)}
              </div>
            )}
          </div>
          <h2 className="line-clamp-2 min-w-0 flex-1 pb-1 text-[17px] font-extrabold leading-[1.3] text-ink">{teacher.name}</h2>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 px-4">
        <Badge tone="brand">
          <BookOpen className="h-3 w-3" />
          {productCount} {copy.products}
        </Badge>
        <Badge tone="gray">
          <Users className="h-3 w-3" />
          {teacher.students}
        </Badge>
      </div>
      {socials.length > 0 && (
        <div className="mt-3 flex gap-2 px-4">
          {socials.map(({ icon: I, url }) => (
            <a
              key={url}
              href={url}
              target="_blank"
              rel="noreferrer"
              className="tap flex h-10 w-10 items-center justify-center rounded-[14px] bg-surface-muted text-ink-soft"
            >
              <I className="h-[19px] w-[19px]" />
            </a>
          ))}
        </div>
      )}
      {teacher.bio && <p className="mt-4 px-4 text-[13.5px] font-medium leading-[1.65] text-ink-soft">{teacher.bio}</p>}
      <div className="h-3" />
    </div>
  );

  return <EntityProductsScreen title={teacher.name} header={header} products={productsOfTeacher(teacher.id)} />;
}
