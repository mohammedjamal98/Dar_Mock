"use client";

import { useState } from "react";
import Link from "next/link";
import { Trash2, Minus, Plus, Ticket, ShoppingBag, Check } from "lucide-react";
import { getProduct, getCategory, formatIQD, deliveryFee, freeDeliveryOver, coupons } from "@/lib/mock";
import { useCart } from "@/lib/cart";
import Icon from "@/components/Icon";
import { Button, EmptyState } from "@/components/ui";

export default function CartScreen() {
  const { lines, setQty, remove, subtotal } = useCart();
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState<(typeof coupons)[number] | null>(null);

  const applyCoupon = () => {
    const found = coupons.find((c) => c.code === code.trim().toUpperCase());
    setApplied(found ?? null);
    if (!found) setCode("");
  };

  const baseDelivery = subtotal >= freeDeliveryOver || subtotal === 0 ? 0 : deliveryFee;
  const freeShip = applied?.code === "FREESHIP";
  const percentOff = applied?.type === "percent" ? Math.round((subtotal * applied.value) / 100) : 0;
  const delivery = freeShip ? 0 : baseDelivery;
  const total = Math.max(0, subtotal - percentOff + delivery);

  if (lines.length === 0) {
    return (
      <div className="pb-6">
        <div className="sticky top-0 z-20 bg-surface-muted/95 px-4 pb-3 pt-4 backdrop-blur">
          <h1 className="text-[20px] font-extrabold text-ink">سلة التسوق</h1>
        </div>
        <EmptyState icon={<ShoppingBag className="h-7 w-7" />} title="سلتك فارغة" body="تصفّح المتجر وأضف منتجاتك." />
        <div className="px-8">
          <Button href="/store" variant="primary" full>
            تصفّح المتجر
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="scroll-area flex-1">
        <div className="sticky top-0 z-20 bg-surface-muted/95 px-4 pb-3 pt-4 backdrop-blur">
          <h1 className="text-[20px] font-extrabold text-ink">
            سلة التسوق <span className="text-[14px] font-bold text-ink-faint">({lines.length})</span>
          </h1>
        </div>

        <div className="space-y-3 px-4 pt-2">
          {lines.map((l) => {
            const p = getProduct(l.productId);
            if (!p) return null;
            const cat = getCategory(p.categoryId);
            return (
              <div key={l.productId} className="flex gap-3 rounded-xl2 bg-white p-3 shadow-card">
                <Link href={`/product/${p.id}`} className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${p.gradient}`}>
                  {cat && <Icon name={cat.icon} className="h-8 w-8 text-white/85" strokeWidth={1.7} />}
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-[13.5px] font-extrabold leading-snug text-ink">{p.name}</p>
                  <p className="mt-1 text-[14px] font-extrabold text-brand">{formatIQD(p.price)}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-1 rounded-xl bg-surface-muted p-0.5">
                      <button
                        onClick={() => setQty(l.productId, l.qty - 1)}
                        className="tap flex h-7 w-7 items-center justify-center rounded-lg bg-white text-ink shadow-sm"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-[13px] font-extrabold text-ink">{l.qty}</span>
                      <button
                        onClick={() => setQty(l.productId, l.qty + 1)}
                        className="tap flex h-7 w-7 items-center justify-center rounded-lg bg-white text-ink shadow-sm"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button onClick={() => remove(l.productId)} className="tap flex h-8 w-8 items-center justify-center rounded-xl text-red-400 hover:bg-red-50">
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Coupon */}
          <div className="rounded-xl2 bg-white p-3 shadow-card">
            <div className="flex items-center gap-2">
              <Ticket className="h-5 w-5 text-brand" />
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="أدخل كود الخصم (STUDENT10)"
                className="w-full bg-transparent text-[13px] font-bold text-ink outline-none placeholder:text-ink-faint"
              />
              <button onClick={applyCoupon} className="tap rounded-xl bg-brand-50 px-3 py-1.5 text-[12.5px] font-extrabold text-brand">
                تطبيق
              </button>
            </div>
            {applied && (
              <p className="mt-2 flex items-center gap-1 text-[12px] font-bold text-emerald-600">
                <Check className="h-4 w-4" /> تم تطبيق: {applied.label}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Summary + checkout */}
      <div className="shrink-0 border-t border-black/5 bg-white p-4">
        <div className="mb-2 space-y-1.5">
          <Row label="المجموع الفرعي" value={formatIQD(subtotal)} />
          {percentOff > 0 && <Row label="الخصم" value={`− ${formatIQD(percentOff)}`} accent="green" />}
          <Row label="التوصيل" value={delivery === 0 ? "مجاني" : formatIQD(delivery)} accent={delivery === 0 ? "green" : undefined} />
          <div className="flex items-center justify-between border-t border-black/5 pt-2">
            <span className="text-[15px] font-extrabold text-ink">الإجمالي</span>
            <span className="text-[18px] font-extrabold text-brand">{formatIQD(total)}</span>
          </div>
        </div>
        <Button href="/checkout" variant="primary" full>
          إتمام الشراء
        </Button>
      </div>
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: "green" }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[13px] font-semibold text-ink-soft">{label}</span>
      <span className={`text-[13.5px] font-bold ${accent === "green" ? "text-emerald-600" : "text-ink"}`}>{value}</span>
    </div>
  );
}
