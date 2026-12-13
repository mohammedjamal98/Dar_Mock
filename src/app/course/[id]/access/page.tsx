"use client";

import { notFound, useRouter } from "next/navigation";
import { BadgeCheck, CalendarClock, CalendarDays, Gift, LockKeyhole, Tag, Ticket, type LucideIcon } from "lucide-react";
import { formatIQD, type Course } from "@/lib/mock";
import { useEntitlement } from "@/lib/entitlement";
import { useSession } from "@/lib/session";
import { courseDurationDays, findCourse } from "@/lib/data/learning";
import { Button } from "@/components/ui";
import { LearnSignInGate, LearningScreen } from "@/components/learning/LearningKit";

/**
 * `course_access_screen.dart` — where «فعّل بكود الوصول» on a locked course lands.
 * There is no online checkout for courses: every path out of here is the scratch
 * card (`/redeem`) or the plans list, which itself only explains the card.
 */
export default function CourseAccessPage({ params }: { params: { id: string } }) {
  const course = findCourse(params.id);
  if (!course) notFound();
  return <CourseAccess course={course} />;
}

function CourseAccess({ course }: { course: Course }) {
  const router = useRouter();
  const { signedIn } = useSession();
  const { isAccessible, subscriptions } = useEntitlement();
  const free = course.access === "free";
  const durationDays = courseDurationDays(course);
  const redeemHref = `/redeem?course=${course.id}`;
  const plansHref = `/subscribe?course=${course.id}`;

  const priceCard = !free && course.priceIQD > 0 && (
    <div className="rounded-[20px] bg-surface p-4 shadow-card">
      <div className="flex items-center gap-2">
        <Tag className="h-4 w-4 text-ink-faint" />
        <span className="flex-1 text-[12.5px] font-medium text-ink-soft">سعر الكورس</span>
        <span className="text-[16px] font-extrabold text-brand">{formatIQD(course.priceIQD)}</span>
      </div>
      {durationDays > 0 && (
        <div className="mt-2 flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-ink-faint" />
          <span className="flex-1 text-[12.5px] font-medium text-ink-soft">الاشتراك يدوم {durationDays} يوم بعد التفعيل</span>
        </div>
      )}
    </div>
  );

  if (!signedIn)
    return (
      <LearningScreen title="الوصول للكورس" subtitle={course.title}>
        <div className="space-y-4 px-4 pb-8 pt-4">
          {priceCard}
          <div className="rounded-[20px] bg-surface py-2 shadow-card">
            <LearnSignInGate
              inline
              title="سجّل دخولك حتى تفتح الكورس"
              body="بعد تسجيل الدخول تگدر تفعّل كود الوصول ويبقى الكورس محفوظ على حسابك."
            />
          </div>
        </div>
      </LearningScreen>
    );

  const granted = isAccessible(course);
  const sub = subscriptions.find((s) => s.status === "active" && s.courseIds.includes(course.id));
  const days = sub?.daysRemaining;

  return (
    <LearningScreen title="الوصول للكورس" subtitle={course.title}>
      <div className="flex flex-col px-4 pb-8 pt-4">
        {granted ? (
          <>
            <StatusHeader
              icon={free ? Gift : BadgeCheck}
              tone="success"
              title={free ? "هذا الكورس مجاني" : "الكورس مفتوح إلك"}
              body={free ? "مفتوح للجميع بدون اشتراك." : sub ? "عن طريق كود الوصول اللي فعّلته." : "عندك وصول كامل لدروس هذا الكورس."}
            />
            {days !== undefined && (
              <div
                className={`mt-4 flex items-center gap-2.5 rounded-[18px] p-3.5 ${
                  days <= 7 ? "border-2 border-gold/40 bg-gold-50" : "border border-line/5 bg-surface"
                }`}
              >
                <CalendarClock className={`h-[18px] w-[18px] ${days <= 7 ? "text-gold" : "text-ink-soft"}`} />
                <div className="min-w-0 flex-1">
                  <p className={`text-[13.5px] font-extrabold leading-[1.4] ${days <= 7 ? "text-gold" : "text-ink"}`}>
                    {days <= 0 ? "وصولك ينتهي اليوم" : `وصولك ينتهي خلال ${days} يوم`}
                  </p>
                  {sub?.endsAt && <p className="text-[11.5px] font-medium leading-[1.4] text-ink-soft">لغاية {sub.endsAt}</p>}
                </div>
              </div>
            )}
            <div className="mt-5 space-y-2.5">
              {!free && (
                <Button href={redeemHref} variant="soft" full>
                  <Ticket className="h-[18px] w-[18px]" /> فعّل كود ثاني
                </Button>
              )}
              <Button variant="ghost" full onClick={() => router.back()}>
                العودة إلى الكورس
              </Button>
            </div>
          </>
        ) : (
          <>
            <StatusHeader
              icon={LockKeyhole}
              tone="gold"
              title="هذا الكورس مقفل"
              body="تحتاج اشتراك أو كود وصول حتى تفتح دروس هذا الكورس."
            />
            {priceCard && <div className="mt-4">{priceCard}</div>}
            <div className="mt-5 space-y-2.5">
              <Button href={redeemHref} full>
                <Ticket className="h-[18px] w-[18px]" /> فعّل كود الوصول
              </Button>
              <Button href={plansHref} variant="ghost" full>
                شوف الخطط
              </Button>
            </div>
          </>
        )}
      </div>
    </LearningScreen>
  );
}

function StatusHeader({ icon: IconCmp, tone, title, body }: { icon: LucideIcon; tone: "success" | "gold"; title: string; body: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div
        className={`flex h-[76px] w-[76px] items-center justify-center rounded-full ${
          tone === "success" ? "bg-success-50 text-success" : "bg-gold-50 text-gold"
        }`}
      >
        <IconCmp className="h-9 w-9" />
      </div>
      <p className="mt-3.5 text-[18px] font-extrabold leading-[1.4] text-ink">{title}</p>
      <p className="mt-1.5 text-[13px] font-medium leading-[1.75] text-ink-soft">{body}</p>
    </div>
  );
}
