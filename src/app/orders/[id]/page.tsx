import { notFound } from "next/navigation";
import { ClipboardCheck, PackageCheck, Truck, Home, MapPin } from "lucide-react";
import {
  getOrder,
  getProduct,
  getCategory,
  getAddress,
  formatIQD,
  deliveryFee,
  orderStatusStep,
} from "@/lib/mock";
import Header from "@/components/Header";
import Icon from "@/components/Icon";

const steps = [
  { key: "pending", label: "قيد المراجعة", icon: ClipboardCheck },
  { key: "confirmed", label: "تم التأكيد", icon: PackageCheck },
  { key: "shipping", label: "قيد التوصيل", icon: Truck },
  { key: "delivered", label: "تم التسليم", icon: Home },
];

export default function OrderDetail({ params }: { params: { id: string } }) {
  const order = getOrder(params.id);
  if (!order) return notFound();

  const address = getAddress(order.addressId);
  const current = orderStatusStep[order.status];
  const subtotal = order.total - deliveryFee;

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title={`طلب #${order.id}`} subtitle={order.date} />

      <div className="scroll-area flex-1">
        <div className="space-y-5 p-4">
          {/* Tracking timeline */}
          <div className="rounded-xl2 bg-white p-4 shadow-card">
            <h2 className="mb-4 text-[14px] font-extrabold text-ink">حالة الطلب</h2>
            <div className="space-y-0">
              {steps.map((s, i) => {
                const done = i <= current;
                const isLast = i === steps.length - 1;
                const IconCmp = s.icon;
                return (
                  <div key={s.key} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`flex h-9 w-9 items-center justify-center rounded-full ${done ? "bg-brand text-white" : "bg-surface-sunken text-ink-faint"}`}>
                        <IconCmp className="h-5 w-5" />
                      </div>
                      {!isLast && <div className={`w-0.5 flex-1 ${i < current ? "bg-brand" : "bg-surface-sunken"}`} style={{ minHeight: 26 }} />}
                    </div>
                    <div className={`pb-5 pt-1.5 ${done ? "" : "opacity-50"}`}>
                      <p className={`text-[13.5px] font-extrabold ${done ? "text-ink" : "text-ink-faint"}`}>{s.label}</p>
                      {i === current && <p className="text-[11.5px] font-medium text-brand">الحالة الحالية</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Address */}
          {address && (
            <div className="rounded-xl2 bg-white p-4 shadow-card">
              <h2 className="mb-2 flex items-center gap-2 text-[14px] font-extrabold text-ink">
                <MapPin className="h-5 w-5 text-brand" /> عنوان التوصيل
              </h2>
              <p className="text-[13px] font-bold text-ink">{address.recipient} · {address.phone}</p>
              <p className="text-[12.5px] font-medium text-ink-soft">{address.province} — {address.area}</p>
              <p className="text-[12px] font-medium text-ink-faint">{address.details}</p>
            </div>
          )}

          {/* Items */}
          <div className="rounded-xl2 bg-white p-4 shadow-card">
            <h2 className="mb-3 text-[14px] font-extrabold text-ink">المنتجات</h2>
            <div className="space-y-3">
              {order.lines.map((l) => {
                const p = getProduct(l.productId);
                if (!p) return null;
                const cat = getCategory(p.categoryId);
                return (
                  <div key={l.productId} className="flex items-center gap-3">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${p.gradient}`}>
                      {cat && <Icon name={cat.icon} className="h-6 w-6 text-white/85" strokeWidth={1.7} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-[13px] font-bold text-ink">{p.name}</p>
                      <p className="text-[11.5px] font-medium text-ink-soft">الكمية: {l.qty}</p>
                    </div>
                    <span className="shrink-0 text-[13px] font-extrabold text-brand">{formatIQD(p.price * l.qty)}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 space-y-1.5 border-t border-black/5 pt-3">
              <div className="flex justify-between text-[13px]">
                <span className="font-semibold text-ink-soft">المجموع الفرعي</span>
                <span className="font-bold text-ink">{formatIQD(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[13px]">
                <span className="font-semibold text-ink-soft">التوصيل</span>
                <span className="font-bold text-ink">{formatIQD(deliveryFee)}</span>
              </div>
              <div className="flex justify-between border-t border-black/5 pt-2">
                <span className="text-[14.5px] font-extrabold text-ink">الإجمالي</span>
                <span className="text-[16px] font-extrabold text-brand">{formatIQD(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
