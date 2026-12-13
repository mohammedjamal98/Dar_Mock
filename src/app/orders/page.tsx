"use client";

import Link from "next/link";
import { Package, ChevronLeft } from "lucide-react";
import { getProduct, formatIQD } from "@/lib/mock";
import { useSession } from "@/lib/session";
import { orderStatusLabelTone, useOrders, type SliceOrder } from "@/lib/data/checkout";
import Header from "@/components/Header";
import SignInGate from "@/components/SignInGate";
import { Badge, EmptyState, Button } from "@/components/ui";
import { ProductThumb } from "@/components/ProductCard";
import { SkeletonList, useFakeLoad } from "@/components/commerce/kit";

/**
 * Port of Flutter `order_history_screen.dart` — a paged list of order cards.
 * No status filters in the app; the badge maps the backend's numeric status.
 */
export default function OrdersScreen() {
  const { isGuest, mode } = useSession();
  const { orders } = useOrders(mode);
  const ready = useFakeLoad();

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title="طلباتي" />
      {isGuest ? (
        <SignInGate body="سجّل دخولك حتى تشوف طلباتك وتتابع حالة التوصيل." />
      ) : (
        <div className="scroll-area flex-1">
          {!ready ? (
            <SkeletonList count={4} itemHeight={116} />
          ) : orders.length === 0 ? (
            <div>
              <EmptyState icon={<Package className="h-7 w-7" />} title="لا توجد طلبات" body="طلباتك من المتجر تظهر هنا." />
              <div className="mx-auto w-fit">
                <Button href="/" variant="primary">
                  تصفّح المتجر
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3 px-4 pb-6 pt-3">
              {orders.map((o) => (
                <OrderCard key={o.id} order={o} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function OrderCard({ order: o }: { order: SliceOrder }) {
  const first = o.items[0] ? getProduct(o.items[0].productId) : undefined;
  const count = o.items.reduce((s, i) => s + i.quantity, 0);
  const [label, tone] = orderStatusLabelTone(o.status);
  return (
    <Link href={`/orders/${o.id}`} className="tap block rounded-xl2 bg-surface p-4 shadow-card">
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-[13px] font-extrabold text-ink">طلب #{o.orderNumber}</span>
        <Badge tone={tone}>{label}</Badge>
      </div>
      {o.creationTime && <p className="mt-0.5 text-[11.5px] font-medium text-ink-faint">{o.creationTime}</p>}
      <div className="mt-3 flex items-center gap-3">
        {first ? (
          <ProductThumb product={first} className="h-12 w-12" />
        ) : (
          <div className="h-12 w-12 shrink-0 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700" />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-bold text-ink">{first?.name ?? ""}</p>
          <p className="text-[11.5px] font-medium text-ink-soft">
            {count} منتج · {formatIQD(o.total)}
          </p>
        </div>
        <ChevronLeft className="h-5 w-5 shrink-0 text-ink-faint" />
      </div>
    </Link>
  );
}
