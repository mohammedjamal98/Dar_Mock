"use client";

import { useState } from "react";
import { MapPin, Check, CheckCircle2, Wallet, Smartphone, Package, Truck, LogIn } from "lucide-react";
import { addresses, getProduct, formatIQD, deliveryFee, freeDeliveryOver } from "@/lib/mock";
import { useCart } from "@/lib/cart";
import { useSession } from "@/lib/session";
import Header from "@/components/Header";
import { Button, Badge } from "@/components/ui";

const payMethods = [
  { id: "cod", name: "الدفع عند الاستلام", icon: Wallet, hint: "ادفع نقداً عند وصول الطلب" },
  { id: "zain", name: "زين كاش", icon: Smartphone, hint: "دفع إلكتروني" },
];

export default function CheckoutScreen() {
  const { lines, subtotal, clear } = useCart();
  const { isGuest } = useSession();
  const [addrId, setAddrId] = useState(addresses.find((a) => a.isDefault)?.id ?? addresses[0].id);
  const [pay, setPay] = useState("cod");
  const [placed, setPlaced] = useState(false);

  const delivery = subtotal >= freeDeliveryOver || subtotal === 0 ? 0 : deliveryFee;
  const total = subtotal + delivery;

  if (placed) {
    return (
      <div className="flex h-full flex-col bg-surface">
        <Header title="تم الطلب" />
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-success-50 text-success">
            <CheckCircle2 className="h-14 w-14" strokeWidth={2.2} />
          </div>
          <h1 className="text-[22px] font-extrabold text-ink">تم استلام طلبك! 🎉</h1>
          <p className="mt-2 text-[14px] font-medium text-ink-soft">
            رقم الطلب <span className="font-extrabold text-ink">#10445</span> — راح نتواصل وياك لتأكيد التوصيل.
          </p>
          <div className="mt-8 w-full space-y-2.5">
            <Button href="/orders" variant="primary" full>
              تتبّع الطلب
            </Button>
            <Button href="/store" variant="ghost" full>
              متابعة التسوّق
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title="إتمام الشراء" />

      <div className="scroll-area flex-1">
        <div className="space-y-5 p-4">
          {/* Address */}
          <section>
            <h2 className="mb-2 flex items-center gap-2 text-[15px] font-extrabold text-ink">
              <MapPin className="h-5 w-5 text-brand" /> عنوان التوصيل
            </h2>
            <div className="space-y-2.5">
              {addresses.map((a) => {
                const active = addrId === a.id;
                return (
                  <button
                    key={a.id}
                    onClick={() => setAddrId(a.id)}
                    className={`tap w-full rounded-xl2 border-2 bg-surface p-3.5 text-right ${active ? "border-brand shadow-card" : "border-transparent"}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${active ? "border-brand bg-brand-500 text-white" : "border-line/20"}`}>
                        {active && <Check className="h-3 w-3" strokeWidth={3} />}
                      </span>
                      <span className="text-[13.5px] font-extrabold text-ink">{a.label}</span>
                      {a.isDefault && <Badge tone="gray">الافتراضي</Badge>}
                    </div>
                    <p className="mt-1.5 ps-7 text-[12.5px] font-medium text-ink-soft">
                      {a.province} — {a.area}
                    </p>
                    <p className="ps-7 text-[12px] font-medium text-ink-faint">{a.details}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Payment */}
          <section>
            <h2 className="mb-2 text-[15px] font-extrabold text-ink">طريقة الدفع</h2>
            <div className="space-y-2.5">
              {payMethods.map((m) => {
                const active = pay === m.id;
                const IconCmp = m.icon;
                return (
                  <button
                    key={m.id}
                    onClick={() => setPay(m.id)}
                    className={`tap flex w-full items-center gap-3 rounded-xl2 border-2 bg-surface p-3.5 text-right ${active ? "border-brand shadow-card" : "border-transparent"}`}
                  >
                    <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${active ? "bg-brand-50 text-brand" : "bg-surface-muted text-ink-faint"}`}>
                      <IconCmp className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <p className="text-[13.5px] font-extrabold text-ink">{m.name}</p>
                      <p className="text-[11.5px] font-medium text-ink-soft">{m.hint}</p>
                    </div>
                    <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${active ? "border-brand bg-brand-500 text-white" : "border-line/20"}`}>
                      {active && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Summary */}
          <section>
            <h2 className="mb-2 text-[15px] font-extrabold text-ink">ملخص الطلب</h2>
            <div className="rounded-xl2 bg-surface p-4 shadow-card">
              <div className="mb-3 space-y-2">
                {lines.map((l) => {
                  const p = getProduct(l.productId);
                  if (!p) return null;
                  return (
                    <div key={l.productId} className="flex items-center justify-between text-[12.5px]">
                      <span className="font-medium text-ink-soft">
                        <span className="font-extrabold text-ink">{l.qty}×</span> {p.name}
                      </span>
                      <span className="shrink-0 font-bold text-ink">{formatIQD(p.price * l.qty)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="space-y-1.5 border-t border-line/5 pt-3">
                <div className="flex justify-between text-[13px]">
                  <span className="font-semibold text-ink-soft">المجموع الفرعي</span>
                  <span className="font-bold text-ink">{formatIQD(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[13px]">
                  <span className="font-semibold text-ink-soft">التوصيل</span>
                  <span className={`font-bold ${delivery === 0 ? "text-success" : "text-ink"}`}>
                    {delivery === 0 ? "مجاني" : formatIQD(delivery)}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <p className="flex items-center justify-center gap-1.5 text-[11.5px] font-medium text-ink-faint">
            <Truck className="h-4 w-4 text-brand" /> التوصيل خلال 2–3 أيام عمل داخل بغداد
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-line/5 bg-surface p-3">
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="text-[13px] font-bold text-ink-soft">الإجمالي ({lines.length} منتج)</span>
          <span className="text-[18px] font-extrabold text-brand">{formatIQD(total)}</span>
        </div>
        {isGuest ? (
          <>
            <p className="mb-2 flex items-center justify-center gap-1.5 text-[11.5px] font-semibold text-ink-soft">
              <LogIn className="h-4 w-4 text-brand" /> لازم تسجّل دخولك حتى تكمل الطلب
            </p>
            <Button href="/onboarding" variant="primary" full>
              تسجيل الدخول وإتمام الشراء
            </Button>
          </>
        ) : (
          <Button
            onClick={() => {
              setPlaced(true);
              clear();
            }}
            variant="primary"
            full
            disabled={lines.length === 0}
          >
            <Package className="h-5 w-5" /> تأكيد الطلب
          </Button>
        )}
      </div>
    </div>
  );
}
