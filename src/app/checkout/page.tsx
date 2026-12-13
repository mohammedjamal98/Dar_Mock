"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Check, CircleCheck, Wallet, Package, Plus, Ticket, CircleAlert, Truck, Loader2 } from "lucide-react";
import { getProduct, formatIQD } from "@/lib/mock";
import { useCart } from "@/lib/cart";
import { useSession } from "@/lib/session";
import {
  addressLine,
  deliveryPreview,
  useAddressBook,
  useOrders,
  validateCoupon,
  type SavedAddress,
  type SliceOrder,
} from "@/lib/data/checkout";
import Header from "@/components/Header";
import SignInGate from "@/components/SignInGate";
import { Button, Badge } from "@/components/ui";
import { FooterBar, SkeletonList, useFakeLoad, useToast } from "@/components/commerce/kit";

/**
 * Port of Flutter `checkout_screen.dart`.
 *
 * Address + coupon + cash-on-delivery confirmation, then order placement.
 * `place-order` has no payment-method field on the backend, so there is no
 * payment picker: cash on delivery is shown as a fixed, selected card.
 */
export default function CheckoutScreen() {
  const { isGuest, mode } = useSession();

  if (isGuest) {
    return (
      <div className="flex h-full flex-col bg-surface-muted">
        <Header title="إتمام الشراء" />
        <SignInGate body="لازم تسجّل دخولك حتى تكمل الطلب." />
      </div>
    );
  }
  return <CheckoutView key={mode} mode={mode} />;
}

function SectionTitle({ icon, title }: { icon?: React.ReactNode; title: string }) {
  return (
    <h2 className="mb-2 flex items-center gap-1.5 text-[15px] font-extrabold text-ink">
      {icon}
      {title}
    </h2>
  );
}

function Radio({ on }: { on: boolean }) {
  return (
    <span
      className={`mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
        on ? "border-brand-500 bg-brand-500 text-white" : "border-line/20"
      }`}
    >
      {on && <Check className="h-3 w-3" strokeWidth={3} />}
    </span>
  );
}

function CheckoutView({ mode }: { mode: string }) {
  const { lines, subtotal, clear } = useCart();
  const book = useAddressBook(mode);
  const ordersStore = useOrders(mode);
  const ready = useFakeLoad();
  const toast = useToast();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [couponText, setCouponText] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number; freeShipping: boolean } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState<SliceOrder | null>(null);

  // Default address, else the first — re-picked if the selected one disappears.
  useEffect(() => {
    if (selectedId && book.get(selectedId)) return;
    const pick = book.addresses.find((a) => a.isDefault) ?? book.addresses[0];
    setSelectedId(pick?.id ?? null);
  }, [book.addresses]); // eslint-disable-line react-hooks/exhaustive-deps

  const delivery = deliveryPreview(subtotal);
  const effectiveDiscount = coupon ? (coupon.freeShipping ? delivery.fee : coupon.discount) : 0;
  const total = Math.max(0, subtotal + delivery.fee - effectiveDiscount);

  const applyCoupon = () => {
    const code = couponText.trim();
    if (!code) return;
    setChecking(true);
    setTimeout(() => {
      const r = validateCoupon(code, subtotal);
      setChecking(false);
      if (r.ok) {
        setCoupon({ code: r.code, discount: r.discount, freeShipping: r.freeShipping });
        setCouponError(null);
      } else {
        setCouponError(r.error);
      }
    }, 500);
  };

  const removeCoupon = () => {
    setCouponText("");
    setCoupon(null);
  };

  const placeOrder = () => {
    const address = book.get(selectedId);
    if (!address || placing) return;
    setPlacing(true);
    setTimeout(() => {
      const n = 10446 + Math.floor(Math.random() * 50);
      const order: SliceOrder = {
        id: String(n),
        orderNumber: `ORD-2025-${n}`,
        status: 0,
        creationTime: new Date().toISOString().split("T")[0],
        items: lines.map((l) => ({
          productId: l.productId,
          quantity: l.qty,
          total: (getProduct(l.productId)?.price ?? 0) * l.qty,
        })),
        subtotal,
        shippingCost: delivery.fee,
        discountAmount: effectiveDiscount,
        total,
        customerName: address.recipientName,
        customerPhone: address.phone,
        shippingLine: addressLine(address),
      };
      ordersStore.place(order);
      clear(); // place-order deletes the cart server-side.
      setPlacing(false);
      setPlaced(order);
    }, 900);
  };

  if (placed) return <PlacedView order={placed} />;

  const loaded = ready;
  const hasAddresses = book.addresses.length > 0;

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title="إتمام الشراء" />
      {toast.node}

      <div className="scroll-area flex-1">
        {!loaded ? (
          <SkeletonList count={3} itemHeight={96} />
        ) : !hasAddresses ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <div className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-surface-sunken text-ink-faint">
              <MapPin className="h-[30px] w-[30px]" />
            </div>
            <p className="mt-4 text-[14px] font-medium text-ink-soft">لا توجد عناوين محفوظة</p>
            <div className="mt-5 w-full">
              <Button href="/addresses/new?from=checkout" variant="primary" full>
                <Plus className="h-5 w-5" /> إضافة عنوان
              </Button>
            </div>
          </div>
        ) : (
          <div className="px-4 pb-4 pt-3">
            {/* Address */}
            <SectionTitle icon={<MapPin className="h-[18px] w-[18px] text-brand" />} title="عنوان التوصيل" />
            <div className="space-y-2.5">
              {book.addresses.map((a) => (
                <AddressOption key={a.id} address={a} selected={a.id === selectedId} onSelect={() => setSelectedId(a.id)} />
              ))}
            </div>
            <Link
              href="/addresses/new?from=checkout"
              className="tap mt-2.5 flex items-center justify-center gap-1.5 rounded-2xl border-[1.2px] border-brand py-3.5 text-[13.5px] font-bold text-brand"
            >
              <Plus className="h-4 w-4" /> إضافة عنوان
            </Link>

            {/* Payment — cash on delivery only */}
            <div className="mt-5">
              <SectionTitle title="طريقة الدفع" />
              <div className="flex items-center gap-3 rounded-xl2 border-2 border-brand bg-surface p-3.5 shadow-card">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand">
                  <Wallet className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-extrabold text-ink">الدفع عند الاستلام</p>
                  <p className="text-[11.5px] font-medium text-ink-soft">ادفع نقداً عند وصول الطلب</p>
                </div>
                <Radio on />
              </div>
            </div>

            {/* Coupon */}
            <div className="mt-5">
              <SectionTitle icon={<Ticket className="h-[18px] w-[18px] text-brand" />} title="كود الخصم" />
              <div className="rounded-xl2 bg-surface p-3.5 shadow-card">
                {coupon ? (
                  <div className="flex items-center gap-2 rounded-[14px] border border-success/35 bg-success-50 p-3">
                    <Check className="h-[17px] w-[17px] shrink-0 text-success" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-extrabold text-ink">{coupon.code}</p>
                      <p className="text-[11.5px] font-medium text-success">تم تطبيق الخصم</p>
                    </div>
                    <span className="text-[13px] font-extrabold text-success">
                      {effectiveDiscount > 0 ? `− ${formatIQD(effectiveDiscount)}` : "توصيل مجاني"}
                    </span>
                    <button onClick={removeCoupon} className="tap ms-0.5 px-1 py-0.5 text-[12.5px] font-bold text-brand">
                      إزالة
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-2xl border border-line/10 bg-surface px-3 focus-within:border-brand">
                      <Ticket className="h-[18px] w-[18px] shrink-0 text-ink-faint" />
                      <input
                        value={couponText}
                        onChange={(e) => {
                          setCouponText(e.target.value);
                          setCouponError(null);
                        }}
                        onKeyDown={(e) => e.key === "Enter" && applyCoupon()}
                        placeholder="أدخل كود الخصم"
                        className="min-w-0 flex-1 bg-transparent text-[13.5px] font-bold text-ink outline-none placeholder:text-[12.5px] placeholder:font-medium placeholder:text-ink-faint"
                      />
                    </label>
                    <button
                      onClick={applyCoupon}
                      disabled={!couponText.trim() || checking}
                      className="tap inline-flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-brand-50 px-5 text-[14.5px] font-extrabold text-brand disabled:opacity-50"
                    >
                      {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : "تطبيق"}
                    </button>
                  </div>
                )}
                {couponError && (
                  <div className="mt-2.5 flex items-start gap-2 rounded-[14px] border border-brand/35 bg-brand-50 p-3">
                    <CircleAlert className="mt-0.5 h-[17px] w-[17px] shrink-0 text-brand" />
                    <p className="text-[12.5px] font-semibold leading-[1.55] text-ink">{couponError}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Summary */}
            <div className="mt-5">
              <SectionTitle title="ملخص الطلب" />
              <div className="rounded-xl2 bg-surface p-3.5 shadow-card">
                {lines.map((l) => {
                  const p = getProduct(l.productId);
                  if (!p) return null;
                  return (
                    <div key={l.productId} className="mb-2 flex items-center gap-2 text-[12.5px]">
                      <p className="min-w-0 flex-1 truncate">
                        <span className="font-extrabold text-ink">{l.qty}× </span>
                        <span className="font-medium text-ink-soft">{p.name}</span>
                      </p>
                      <span className="shrink-0 font-bold text-ink">{formatIQD(p.price * l.qty)}</span>
                    </div>
                  );
                })}
                <div className="my-2 h-px bg-line/5" />
                <Row label="المجموع الفرعي" value={formatIQD(subtotal)} />
                <div className="mt-1.5">
                  <DeliveryRow subtotal={subtotal} />
                </div>
                {effectiveDiscount > 0 && (
                  <div className="mt-1.5">
                    <Row label="خصم الكوبون" value={`− ${formatIQD(effectiveDiscount)}`} accent />
                  </div>
                )}
                <div className="my-2 h-px bg-line/5" />
                <div className="flex items-center justify-between">
                  <span className="text-[14px] font-extrabold text-ink">الإجمالي</span>
                  <span className="text-[15px] font-extrabold text-brand">{formatIQD(total)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {loaded && hasAddresses && (
        <FooterBar>
          <div className="flex items-center justify-between px-1 py-1.5">
            <span className="text-[13px] font-bold text-ink-soft">الإجمالي ({lines.length} منتج)</span>
            <span className="text-[18px] font-extrabold text-brand">{formatIQD(total)}</span>
          </div>
          <Button onClick={placeOrder} variant="primary" full disabled={!selectedId || placing}>
            {placing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Package className="h-5 w-5" />} إتمام الطلب
          </Button>
        </FooterBar>
      )}
    </div>
  );
}

function AddressOption({ address: a, selected, onSelect }: { address: SavedAddress; selected: boolean; onSelect: () => void }) {
  return (
    <button
      onClick={onSelect}
      className={`tap flex w-full items-start gap-2.5 rounded-xl2 border-2 bg-surface p-3.5 text-start ${
        selected ? "border-brand shadow-card" : "border-transparent"
      }`}
    >
      <Radio on={selected} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-[13.5px] font-extrabold text-ink">{a.label || a.recipientName}</span>
          {a.isDefault && <Badge tone="gray">افتراضي</Badge>}
        </div>
        <p className="mt-1 text-[12.5px] font-medium text-ink-soft">{addressLine(a)}</p>
        {a.phone && <p className="text-[12px] font-medium text-ink-faint">{a.phone}</p>}
      </div>
    </button>
  );
}

function Row({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between text-[13px]">
      <span className={`font-semibold ${accent ? "text-success" : "text-ink-soft"}`}>{label}</span>
      <span className={`font-bold ${accent ? "text-success" : "text-ink"}`}>{value}</span>
    </div>
  );
}

/** `deliveryFeeSummary` — truck + رسوم التوصيل; struck fee + free badge, or fee + nudge. */
function DeliveryRow({ subtotal }: { subtotal: number }) {
  const d = deliveryPreview(subtotal);
  const label = (
    <span className="flex items-center gap-[5px] text-[13px] font-semibold text-ink-soft">
      <Truck className="h-3.5 w-3.5" /> رسوم التوصيل
    </span>
  );
  if (d.isFree) {
    return (
      <div className="flex items-center justify-between">
        {label}
        <span className="flex items-center gap-1.5">
          {d.defaultFee > 0 && <span className="text-[11.5px] font-medium text-ink-faint line-through">{formatIQD(d.defaultFee)}</span>}
          <span className="text-[13px] font-bold text-success">توصيل مجاني</span>
        </span>
      </div>
    );
  }
  return (
    <div>
      <div className="flex items-center justify-between">
        {label}
        <span className="text-[13px] font-bold text-ink">{formatIQD(d.fee)}</span>
      </div>
      {d.remaining > 0 && (
        <p className="mt-1 text-[11.5px] font-semibold text-brand">أضف {formatIQD(d.remaining)} للحصول على توصيل مجاني</p>
      )}
    </div>
  );
}

/** The post-order confirmation — no back button. */
function PlacedView({ order }: { order: SliceOrder }) {
  const router = useRouter();
  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-line/5 bg-surface/95 px-3 py-3 backdrop-blur">
        <h1 className="truncate px-1 py-1.5 text-[16px] font-extrabold text-ink">تم الطلب</h1>
      </header>
      <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
        <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-success-50 text-success">
          <CircleCheck className="h-[52px] w-[52px]" strokeWidth={2.2} />
        </div>
        <h1 className="text-[20px] font-extrabold text-ink">شكراً لشرائك النسخة الأصلية من دار الأعرجي</h1>
        <p className="mt-2 text-[13.5px] font-medium leading-[1.6] text-ink-soft">
          رقم الطلب #{order.orderNumber} — راح نتواصل وياك لتأكيد التوصيل.
        </p>
        <div className="mt-7 w-full space-y-2.5">
          <Button onClick={() => router.replace(`/orders/${order.id}`)} variant="primary" full>
            تتبّع الطلب
          </Button>
          <Button onClick={() => router.replace("/")} variant="ghost" full>
            متابعة التسوّق
          </Button>
        </div>
      </div>
    </div>
  );
}
