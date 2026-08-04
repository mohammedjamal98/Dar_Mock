"use client";

import Link from "next/link";
import { Bell, Search, Flame, Megaphone, PlayCircle, Tag, LogIn, Sparkles, User as UserIcon } from "lucide-react";
import { categories, products, courses, stages, subjects, teachers } from "@/lib/mock";
import { useSession } from "@/lib/session";
import Icon from "@/components/Icon";
import CartButton from "@/components/CartButton";
import HeroSlider from "@/components/HeroSlider";
import { Avatar, SectionHeader } from "@/components/ui";
import { CourseCard } from "@/components/CourseCard";
import { ProductCard } from "@/components/ProductCard";
import { TeacherCard } from "@/components/TeacherCard";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function HomeScreen() {
  const { isGuest, isNew, profile, streakDays, continueLesson: cont, unreadCount: unread } = useSession();
  const featuredProducts = products.filter((p) => p.featured);
  const featuredCourses = courses.filter((c) => c.featured);
  const featuredTeachers = teachers.filter((t) => t.featured);
  // The rail leads with the grades that actually sit exams.
  const railStages = stages.filter((s) => s.level !== "primary");

  return (
    <div className="pb-6">
      {/* Top bar */}
      <div className="sticky top-0 z-20 bg-surface-muted/95 px-4 pb-2 pt-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <Link href={isGuest ? "/onboarding" : "/profile"} className="tap">
            {profile ? (
              <Avatar initial={profile.initial} className="h-11 w-11 text-[17px] ring-2 ring-surface" />
            ) : (
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-sunken text-ink-faint ring-2 ring-surface">
                <UserIcon className="h-6 w-6" />
              </span>
            )}
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-medium text-ink-soft">{isGuest ? "أهلاً بك 👋" : "مساء الخير 👋"}</p>
            <p className="truncate text-[15px] font-extrabold text-ink">{profile?.name ?? "زائر"}</p>
          </div>
          <ThemeToggle />
          <CartButton />
          <Link href="/notifications" className="tap relative flex h-10 w-10 items-center justify-center rounded-full bg-surface text-ink shadow-card">
            <Bell className="h-[19px] w-[19px]" />
            {unread > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-extrabold text-white ring-2 ring-surface">
                {unread}
              </span>
            )}
          </Link>
        </div>

        <Link href="/store" className="tap mt-3 flex items-center gap-2 rounded-2xl bg-surface px-4 py-3 text-ink-faint shadow-card">
          <Search className="h-[18px] w-[18px]" />
          <span className="text-[13.5px] font-medium">ابحث عن منتج، ملزمة أو كورس...</span>
        </Link>
      </div>

      <div className="space-y-6 px-4 pt-4">
        {/* Hero slider */}
        <HeroSlider />

        {/* Guest prompt · first-login welcome · streak */}
        {isGuest ? (
          <Link
            href="/onboarding"
            className="tap flex items-center gap-3 rounded-xl2 bg-gradient-to-l from-brand-500 to-brand-700 p-4 text-white shadow-card"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15">
              <LogIn className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <p className="text-[14.5px] font-extrabold">سجّل دخولك وابدأ التعلّم</p>
              <p className="text-[12px] font-medium text-white/80">حتى تتابع كورساتك وتقدمك وطلباتك من أي جهاز.</p>
            </div>
          </Link>
        ) : isNew ? (
          <Link
            href="/courses"
            className="tap flex items-center gap-3 rounded-xl2 bg-gradient-to-l from-brand-500 to-brand-700 p-4 text-white shadow-card"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15">
              <Sparkles className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <p className="text-[14.5px] font-extrabold">أهلاً {profile?.name.split(" ")[0]}! ابدأ رحلتك 🎉</p>
              <p className="text-[12px] font-medium text-white/80">اختر أول كورس إلك وخلّي السلسلة تبدأ من اليوم.</p>
            </div>
          </Link>
        ) : (
          <div className="flex items-center gap-3 rounded-xl2 bg-gradient-to-l from-brand-500 to-brand-700 p-4 text-white shadow-card">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15">
              <Flame className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <p className="text-[14.5px] font-extrabold">سلسلة مذاكرة {streakDays} أيام 🔥</p>
              <p className="text-[12px] font-medium text-white/80">حافظ على تقدمك، لا تكسر السلسلة اليوم!</p>
            </div>
          </div>
        )}

        {/* Educational stages */}
        <section>
          <SectionHeader title="المراحل الدراسية" actionLabel="كل المراحل" href="/stages" />
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
            {railStages.map((s) => (
              <Link key={s.id} href="/stages" className="tap w-[80px] shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.image}
                  alt={s.name}
                  className="h-20 w-20 rounded-2xl object-cover shadow-card"
                />
                <span className="mt-1.5 block text-center text-[10.5px] font-bold text-ink-soft">{s.name}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Subjects */}
        <section>
          <SectionHeader title="المواد الدراسية" actionLabel="الكورسات" href="/courses" />
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
            {subjects.map((s) => (
              <Link key={s.id} href="/courses" className="tap w-[68px] shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.image}
                  alt={s.name}
                  className="h-[68px] w-[68px] rounded-2xl object-cover shadow-card"
                />
                <span className="mt-1.5 block text-center text-[10.5px] font-bold text-ink-soft">{s.name}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Store categories */}
        <section>
          <SectionHeader title="تسوّق حسب التصنيف" actionLabel="المتجر" href="/store" />
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 no-scrollbar">
            {categories.map((c) => (
              <Link key={c.id} href="/store" className="tap flex w-[74px] shrink-0 flex-col items-center gap-2">
                <div className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${c.gradient} shadow-card`}>
                  <Icon name={c.icon} className="h-7 w-7 text-white" strokeWidth={1.9} />
                </div>
                <span className="text-center text-[11px] font-bold text-ink-soft">{c.name}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Continue learning */}
        {cont && (
          <section>
            <SectionHeader title="أكمل من حيث توقفت" actionLabel="تعلّم" href="/learn" />
            <Link href={`/lesson/${cont.lesson.id}`} className="tap flex items-center gap-3 overflow-hidden rounded-xl2 bg-surface-raised p-3 text-white shadow-card">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                <PlayCircle className="h-8 w-8" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-semibold text-white/60">{cont.course.title}</p>
                <p className="truncate text-[14.5px] font-extrabold">{cont.lesson.title}</p>
                <p className="mt-0.5 text-[11px] font-medium text-white/60">متابعة عند {cont.lesson.progressPct}%</p>
              </div>
            </Link>
          </section>
        )}

        {/* Store deals */}
        <section>
          <SectionHeader title="عروض المتجر" actionLabel="عرض الكل" href="/store" />
          <Link href="/store" className="tap mb-3 flex items-center gap-3 rounded-xl2 border border-brand/15 bg-brand-50 p-3.5">
            <Tag className="h-5 w-5 shrink-0 text-brand" />
            <p className="text-[13px] font-extrabold text-ink">خصومات بداية السنة — لحد 30% على الملازم 🎒</p>
          </Link>
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>

        {/* Teachers */}
        <section>
          <SectionHeader title="نخبة المدرسين" actionLabel="عرض الكل" href="/teachers" />
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
            {featuredTeachers.map((t) => (
              <TeacherCard key={t.id} teacher={t} />
            ))}
          </div>
        </section>

        {/* Featured courses */}
        <section>
          <SectionHeader title="كورسات مميزة" actionLabel="عرض الكل" href="/courses" />
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
            {featuredCourses.map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        </section>

        {/* Announcement */}
        <Link href="/notifications" className="tap flex items-start gap-3 rounded-xl2 border border-line/5 bg-surface p-4 shadow-card">
          <Megaphone className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <div>
            <p className="text-[13.5px] font-extrabold text-ink">درس جديد أُضيف 🎉</p>
            <p className="mt-0.5 text-[12px] font-medium text-ink-soft">تمت إضافة درس «تطبيقات المشتقة» إلى كورس التفاضل والتكامل.</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
