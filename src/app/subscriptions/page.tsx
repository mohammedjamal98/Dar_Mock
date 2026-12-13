"use client";

import { Ban, BadgeCheck, BookOpen, CalendarDays, CircleAlert, Clock, Hourglass, Infinity as InfinityIcon, Layers, Receipt, Ticket } from "lucide-react";
import { useEntitlement } from "@/lib/entitlement";
import { useSession } from "@/lib/session";
import type { MySubscription } from "@/lib/data/learning";
import { Badge, Button, EmptyState } from "@/components/ui";
import { LearnSignInGate, LearningScreen } from "@/components/learning/LearningKit";

/** Days left at which a live subscription starts asking to be renewed. */
const RENEWAL_PROMPT_DAYS = 7;

/** `my_subscriptions_screen.dart` — live first, then most recently ended. */
export default function MySubscriptionsPage() {
  const { signedIn } = useSession();
  const { subscriptions } = useEntitlement();

  if (!signedIn)
    return (
      <LearningScreen title="اشتراكاتي">
        <LearnSignInGate title="سجّل دخولك حتى تشوف اشتراكاتك" body="اشتراكاتك محفوظة على حسابك." />
      </LearningScreen>
    );

  const sorted = [...subscriptions].sort((a, b) => {
    const aa = a.status === "active";
    const bb = b.status === "active";
    if (aa !== bb) return aa ? -1 : 1;
    return (b.endsAt ?? "").localeCompare(a.endsAt ?? "");
  });

  return (
    <LearningScreen title="اشتراكاتي">
      {sorted.length === 0 ? (
        <div>
          <EmptyState icon={<Receipt className="h-7 w-7" />} title="ما عندك اشتراكات" body="فعّل كود الوصول من نسختك الأصلية حتى تفتح الكورسات." />
          <div className="space-y-2.5 px-10 pb-8">
            <Button href="/redeem" full>
              <Ticket className="h-[18px] w-[18px]" /> فعّل كود الوصول
            </Button>
            <Button href="/subscribe" variant="ghost" full>
              شوف الخطط
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3 px-4 pb-8 pt-4">
          {sorted.map((s) => (
            <SubscriptionCard key={s.id} s={s} />
          ))}
        </div>
      )}
    </LearningScreen>
  );
}

function SubscriptionCard({ s }: { s: MySubscription }) {
  const active = s.status === "active";
  const soon = active && s.daysRemaining <= RENEWAL_PROMPT_DAYS;
  const IconCmp = s.scope === "all" ? InfinityIcon : s.scope === "course" ? BookOpen : Layers;
  return (
    <div className="rounded-[20px] bg-surface p-4 shadow-card">
      <div className="flex items-start gap-3">
        <div
          className={`flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl ${
            active ? "bg-success-50 text-success" : "bg-surface-sunken text-ink-faint"
          }`}
        >
          <IconCmp className="h-[19px] w-[19px]" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-extrabold leading-[1.35] text-ink">{s.title || "اشتراك"}</p>
          <p className="mt-0.5 text-[11.5px] font-medium leading-[1.35] text-ink-soft">
            {s.scope === "all" ? "كل الكورسات" : s.scope === "course" ? "كورس واحد" : "حزمة كورسات"}
          </p>
        </div>
        {active ? (
          <Badge tone="green">
            <BadgeCheck className="h-3 w-3" /> فعّال
          </Badge>
        ) : s.status === "cancelled" ? (
          <Badge tone="gray">
            <Ban className="h-3 w-3" /> ملغى
          </Badge>
        ) : (
          <Badge tone="gray">
            <Hourglass className="h-3 w-3" /> منتهي
          </Badge>
        )}
      </div>
      <div className="mt-3 flex items-center gap-1.5">
        <CalendarDays className="h-3.5 w-3.5 text-ink-faint" />
        <span className="text-[11.5px] font-semibold leading-[1.4] text-ink-soft">
          {s.endsAt ? `${s.startsAt} — ${s.endsAt}` : s.startsAt}
        </span>
      </div>
      {(soon || !active) && (
        <div className={`mt-3 rounded-2xl p-3 ${soon ? "bg-gold-50" : "bg-surface-muted"}`}>
          <div className="flex items-center gap-2">
            {soon ? <Clock className="h-4 w-4 text-gold" /> : <CircleAlert className="h-4 w-4 text-ink-soft" />}
            <span className={`flex-1 text-[12px] font-bold leading-[1.4] ${soon ? "text-gold" : "text-ink-soft"}`}>
              {soon ? (s.daysRemaining <= 0 ? "ينتهي اليوم" : `ينتهي خلال ${s.daysRemaining} يوم`) : "انتهى اشتراكك"}
            </span>
          </div>
          <div className="mt-2.5">
            <Button href="/redeem" variant="soft" full>
              <Ticket className="h-[18px] w-[18px]" /> فعّل كود ثاني
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
