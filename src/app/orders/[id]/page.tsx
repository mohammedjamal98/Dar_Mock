"use client";

import { ClipboardCheck, PackageCheck, Truck, House, MapPin, Package } from "lucide-react";
import { getProduct, formatIQD } from "@/lib/mock";
import { useSession } from "@/lib/session";
import { orderStatusLabelTone, useOrders, type SliceOrder } from "@/lib/data/checkout";
import Header from "@/components/Header";
import { Badge, EmptyState } from "@/components/ui";
import { ProductThumb } from "@/components/ProductCard";
import { useFakeLoad } from "@/components/commerce/kit";

/**
 * Port of Flutter `order_detail_screen.dart`: number + status, a four-step
 * tracking timeline (or a flat card for cancelled/refunded), the delivery
 * address, items with totals, and notes. There is no cancel action in the app.
 */
const steps = [
  { label: "قيد المراجعة", icon: ClipboardCheck },
  { label: "تم التأكيد", icon: PackageCheck },
  { label: "قيد التوصيل", icon: Truck },
  { label: "تم التسليم", icon: House },
];

const stepIndex = (status: number) => (status === 0 ? 0 : status === 1 || status === 2 ? 1 : status === 3 ? 2 : status === 4 ? 3 : 0);

export default function OrderDetail({ params }: { params: { id: string } }) {
  const { mode } = useSession();
  const { get } = useOrders(mode);
  const ready = useFakeLoad();
  const order = get(params.id);

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title="تفاصيل الطلب" />
      <div className="scroll-area flex-1">
        {!ready ? (
          <div className="space-y-4 p-4">
            {[64, 220, 110, 200].map((h, i) => (
              <div key={i} className="animate-pulse rounded-xl2 bg-surface-sunken" style={{ height: h }} />
            ))}
          </div>
        ) : !order ? (
          <EmptyState icon={<Package className="h-7 w-7" />} title="لا توجد طلبات" />
        ) : (
          <Content order={order} />
        )}
      </div>
    </div>
  );
}

function Content({ order: o }: { order: SliceOrder }) {
  const isTerminal = o.status === 5 || o.status === 6;
  const [label, tone] = orderStatusLabelTone(o.status);
  const current = stepIndex(o.status);

  return (
    <div className="px-4 pb-7 pt-3">
      <div className="flex items-center gap-2">
        <h2 className="min-w-0 flex-1 truncate text-[16px] font-extrabold text-ink">طلب #{o.orderNumber}</h2>
        <Badge tone={tone}>{label}</Badge>
      </div>
      {o.creationTime && <p className="mt-0.5 text-[11.5px] font-medium text-ink-faint">{o.creationTime}</p>}

      <div className="mt-4">
        {isTerminal ? (
          <div className="flex items-center gap-2.5 rounded-xl2 bg-surface p-3.5 shadow-card">
            <Package className="h-5 w-5 shrink-0 text-ink-faint" />
            <p className="flex-1 text-[13px] font-bold text-ink-soft">{label}</p>
          </div>
        ) : (
          <div className="rounded-xl2 bg-surface p-4 shadow-card">
            <p className="mb-3 text-[14px] font-extrabold text-ink">حالة الطلب</p>
            {steps.map((s, i) => {
              const done = i <= current;
              const isLast = i === steps.length - 1;
              const StepIcon = s.icon;
              return (
                <div key={s.label} className="flex items-stretch gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        done ? "bg-brand-500 text-white" : "bg-surface-sunken text-ink-faint"
                      }`}
                    >
                      <StepIcon className="h-[18px] w-[18px]" />
                    </div>
                    {!isLast && <div className={`my-0.5 w-0.5 flex-1 ${i < current ? "bg-brand-500" : "bg-surface-sunken"}`} />}
                  </div>
                  <div className={`flex-1 pb-5 pt-1.5 ${done ? "" : "opacity-50"}`}>
                    <p className={`text-[13.5px] font-extrabold ${done ? "text-ink" : "text-ink-faint"}`}>{s.label}</p>
                    {i === current && <p className="text-[11.5px] font-medium text-brand">الحالة الحالية</p>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {o.shippingLine && (
        <div className="mt-4 rounded-xl2 bg-surface p-4 shadow-card">
          <p className="flex items-center gap-1.5 text-[14px] font-extrabold text-ink">
            <MapPin className="h-[18px] w-[18px] text-brand" /> عنوان التوصيل
          </p>
          {o.customerName && (
            <p className="mt-2 text-[13px] font-bold text-ink">
              {[o.customerName, o.customerPhone].filter(Boolean).join(" · ")}
            </p>
          )}
          <p className="mt-0.5 text-[12.5px] font-medium text-ink-soft">{o.shippingLine}</p>
        </div>
      )}

      <div className="mt-4 rounded-xl2 bg-surface p-4 shadow-card">
        <p className="mb-3 text-[14px] font-extrabold text-ink">المنتجات</p>
        {o.items.map((it) => {
          const p = getProduct(it.productId);
          return (
            <div key={it.productId} className="mb-3 flex items-center gap-3">
              {p ? (
                <ProductThumb product={p} className="h-12 w-12" />
              ) : (
                <div className="h-12 w-12 shrink-0 rounded-2xl bg-surface-sunken" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-bold text-ink">{p?.name ?? `الرمز: ${it.productId}`}</p>
                <p className="text-[11.5px] font-medium text-ink-soft">الكمية: {it.quantity}</p>
              </div>
              <span className="shrink-0 text-[13px] font-extrabold text-brand">{formatIQD(it.total)}</span>
            </div>
          );
        })}
        <div className="h-px bg-line/5" />
        <div className="mt-1.5">
          <SummaryRow label="المجموع الفرعي" value={o.subtotal} />
          <SummaryRow label="التوصيل" value={o.shippingCost} />
          {o.discountAmount > 0 && <SummaryRow label="الخصم" value={o.discountAmount} negative />}
        </div>
        <div className="my-1.5 h-px bg-line/5" />
        <div className="flex items-center justify-between">
          <span className="text-[14.5px] font-extrabold text-ink">الإجمالي</span>
          <span className="text-[16px] font-extrabold text-brand">{formatIQD(o.total)}</span>
        </div>
      </div>

      {o.notes && (
        <div className="mt-4 rounded-xl2 bg-surface p-3.5 shadow-card">
          <p className="text-[13.5px] font-extrabold text-ink">ملاحظات</p>
          <p className="mt-1.5 text-[12.5px] font-medium text-ink-soft">{o.notes}</p>
        </div>
      )}
    </div>
  );
}

function SummaryRow({ label, value, negative = false }: { label: string; value: number; negative?: boolean }) {
  const text = formatIQD(value);
  return (
    <div className="flex items-center justify-between py-[3px] text-[13px]">
      <span className="font-semibold text-ink-soft">{label}</span>
      <span className="font-bold text-ink">{negative ? `- ${text}` : text}</span>
    </div>
  );
}
