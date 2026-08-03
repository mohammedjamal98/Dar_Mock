"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, CheckCircle2, ShieldCheck, Sparkles, Wallet, CreditCard, Store, Smartphone } from "lucide-react";
import { plans, getCourse, formatIQD } from "@/lib/mock";
import { useEntitlement } from "@/lib/entitlement";
import Header from "@/components/Header";
import { Button, Badge } from "@/components/ui";

const methods = [
  { id: "zain", name: "زين كاش", icon: Smartphone },
  { id: "asia", name: "آسيا حوالة", icon: Wallet },
  { id: "card", name: "ماستر / فيزا", icon: CreditCard },
  { id: "agent", name: "الدفع لدى أقرب وكيل", icon: Store },
];

function SubscribeInner() {
  const params = useSearchParams();
  const { unlock } = useEntitlement();
  const courseId = params.get("course");
  const course = courseId ? getCourse(courseId) : undefined;

  const [planId, setPlanId] = useState(course ? "p-course" : "p-monthly");
  const [method, setMethod] = useState("zain");
  const [done, setDone] = useState(false);

  const plan = plans.find((p) => p.id === planId)!;
  const price = plan.scope === "course" && course ? course.priceIQD : plan.priceIQD;

  if (done) {
    return (
      <div className="flex h-full flex-col bg-white">
        <Header title="تم الاشتراك" />
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 text-emerald-500">
            <CheckCircle2 className="h-14 w-14" strokeWidth={2.2} />
          </div>
          <h1 className="text-[22px] font-extrabold text-ink">تم الدفع بنجاح! 🎉</h1>
          <p className="mt-2 text-[14px] font-medium text-ink-soft">
            اشتراكك فعّال الآن. صار عندك وصول لكل الدروس.
          </p>
          <div className="mt-8 w-full space-y-2.5">
            <Button href={course ? `/course/${course.id}` : "/"} variant="primary" full>
              ابدأ التعلّم
            </Button>
            <Button href="/" variant="ghost" full>
              الرئيسية
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title="الاشتراك" subtitle={course?.title} />

      <div className="scroll-area flex-1">
        <div className="space-y-5 p-4">
          {/* Plans */}
          <div>
            <h2 className="mb-2 text-[15px] font-extrabold text-ink">اختر خطة الاشتراك</h2>
            <div className="space-y-2.5">
              {plans.map((p) => {
                const active = planId === p.id;
                const pPrice = p.scope === "course" && course ? course.priceIQD : p.priceIQD;
                return (
                  <button
                    key={p.id}
                    onClick={() => setPlanId(p.id)}
                    className={`tap w-full rounded-xl2 border-2 bg-white p-4 text-right transition ${
                      active ? "border-brand shadow-card" : "border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                          active ? "border-brand bg-brand text-white" : "border-black/20"
                        }`}
                      >
                        {active && <Check className="h-3 w-3" strokeWidth={3} />}
                      </span>
                      <span className="flex-1 text-[14.5px] font-extrabold text-ink">{p.name}</span>
                      {p.highlighted && <Badge tone="brand"><Sparkles className="h-3 w-3" /> الأفضل</Badge>}
                    </div>
                    <div className="mt-2 flex items-baseline gap-1 ps-8">
                      <span className="text-[18px] font-extrabold text-brand">{formatIQD(pPrice)}</span>
                      <span className="text-[12px] font-semibold text-ink-faint">/ {p.period}</span>
                    </div>
                    <ul className="mt-2 space-y-1 ps-8">
                      {p.features.map((f) => (
                        <li key={f} className="flex items-center gap-1.5 text-[12px] font-medium text-ink-soft">
                          <Check className="h-3.5 w-3.5 text-emerald-500" /> {f}
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payment methods */}
          <div>
            <h2 className="mb-2 text-[15px] font-extrabold text-ink">طريقة الدفع</h2>
            <div className="grid grid-cols-2 gap-2.5">
              {methods.map((m) => {
                const active = method === m.id;
                const IconCmp = m.icon;
                return (
                  <button
                    key={m.id}
                    onClick={() => setMethod(m.id)}
                    className={`tap flex items-center gap-2 rounded-2xl border-2 bg-white p-3 text-right ${
                      active ? "border-brand" : "border-transparent"
                    }`}
                  >
                    <IconCmp className={`h-5 w-5 ${active ? "text-brand" : "text-ink-faint"}`} />
                    <span className="text-[12.5px] font-bold text-ink">{m.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="flex items-center justify-center gap-1.5 text-[11.5px] font-medium text-ink-faint">
            <ShieldCheck className="h-4 w-4 text-emerald-500" /> دفع آمن — بيانات محمية
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-black/5 bg-white p-3">
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="text-[13px] font-bold text-ink-soft">المبلغ الإجمالي</span>
          <span className="text-[18px] font-extrabold text-brand">{formatIQD(price)}</span>
        </div>
        <Button
          onClick={() => {
            if (courseId) unlock(courseId);
            setDone(true);
          }}
          variant="primary"
          full
        >
          ادفع الآن
        </Button>
      </div>
    </div>
  );
}

export default function SubscribeScreen() {
  return (
    <Suspense fallback={<div className="p-6 text-center text-ink-faint">جارٍ التحميل...</div>}>
      <SubscribeInner />
    </Suspense>
  );
}
