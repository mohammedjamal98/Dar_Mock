"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CalendarDays, Infinity as InfinityIcon, Info, LibraryBig, Sparkles, Store, Ticket, type LucideIcon } from "lucide-react";
import { formatIQD } from "@/lib/mock";
import { findCourse, subscriptionPlans, type SubscriptionPlan } from "@/lib/data/learning";
import { Badge, Button } from "@/components/ui";
import { FooterBar, LearningScreen } from "@/components/learning/LearningKit";

/**
 * `subscribe_screen.dart` — the plans list. It sells nothing directly: there is
 * no online checkout, so the page explains the scratch card, points at the
 * agents, and its only action is «فعّل كود الوصول».
 */
export default function SubscribePage() {
  return (
    <Suspense fallback={<LearningScreen title="خطط الاشتراك">{null}</LearningScreen>}>
      <SubscribeScreen />
    </Suspense>
  );
}

function SubscribeScreen() {
  const params = useSearchParams();
  const course = findCourse(params.get("course") ?? "");
  const sorted = [...subscriptionPlans].sort((a, b) =>
    a.isFeatured !== b.isFeatured ? (a.isFeatured ? -1 : 1) : a.price - b.price
  );

  return (
    <LearningScreen
      title="خطط الاشتراك"
      subtitle={course?.title}
      footer={
        <FooterBar>
          <Button href={course ? `/redeem?course=${course.id}` : "/redeem"} full>
            <Ticket className="h-[18px] w-[18px]" /> فعّل كود الوصول
          </Button>
        </FooterBar>
      }
    >
      <div className="space-y-3 px-4 pb-6 pt-4">
        <div className="flex items-start gap-2.5 rounded-[18px] border-2 border-gold/35 bg-gold-50 p-3.5">
          <Info className="h-[18px] w-[18px] shrink-0 text-gold" />
          <div className="min-w-0 flex-1">
            <p className="text-[13.5px] font-extrabold leading-[1.4] text-ink">الاشتراك يصير بكود الوصول</p>
            <p className="mt-1 text-[12px] font-medium leading-[1.7] text-ink-soft">
              ما اكو دفع أونلاين هسه. اشترِ نسخة أصلية من أقرب وكيل، وافرك الكود المخدوش داخل الغلاف الأخير وفعّله من هنا.
            </p>
            <Link href="/agents" className="tap mt-2 inline-flex items-center gap-1.5 text-[12.5px] font-extrabold text-brand">
              <Store className="h-[15px] w-[15px]" /> اعثر على أقرب وكيل
            </Link>
          </div>
        </div>
        {sorted.map((p) => (
          <PlanCard key={p.id} plan={p} />
        ))}
      </div>
    </LearningScreen>
  );
}

function PlanCard({ plan }: { plan: SubscriptionPlan }) {
  return (
    <div className={`rounded-[20px] bg-surface p-4 shadow-card ${plan.isFeatured ? "border border-line/5" : ""}`}>
      <div className="flex items-start gap-2">
        <p className="flex-1 text-[15px] font-extrabold leading-[1.35] text-ink">{plan.name || "خطة اشتراك"}</p>
        {plan.isFeatured && (
          <Badge>
            <Sparkles className="h-3 w-3" /> الأفضل
          </Badge>
        )}
      </div>
      <div className="mt-2 flex items-end gap-2">
        <span className="text-[19px] font-extrabold leading-[1.2] text-brand">{formatIQD(plan.price)}</span>
        {plan.compareAtPrice && (
          <span className="mb-0.5 text-[12.5px] font-semibold leading-[1.2] text-ink-faint line-through">
            {formatIQD(plan.compareAtPrice)}
          </span>
        )}
      </div>
      {plan.description && <p className="mt-2 text-[12.5px] font-medium leading-[1.7] text-ink-soft">{plan.description}</p>}
      <div className="mt-3 space-y-1.5">
        {plan.includesAllCourses ? (
          <Feature icon={InfinityIcon} label="وصول لكل الكورسات" emphasis />
        ) : (
          plan.courseCount && <Feature icon={LibraryBig} label={`${plan.courseCount} كورس ضمن الحزمة`} />
        )}
        {plan.durationDays > 0 && <Feature icon={CalendarDays} label={`لمدة ${plan.durationDays} يوم`} />}
      </div>
    </div>
  );
}

function Feature({ icon: IconCmp, label, emphasis = false }: { icon: LucideIcon; label: string; emphasis?: boolean }) {
  return (
    <div className={`flex items-center gap-2 text-[12.5px] leading-[1.4] ${emphasis ? "font-extrabold text-success" : "font-medium text-ink-soft"}`}>
      <IconCmp className="h-[15px] w-[15px] shrink-0" />
      <span>{label}</span>
    </div>
  );
}
