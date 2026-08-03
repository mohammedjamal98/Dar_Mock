"use client";

import Link from "next/link";
import { Package, ChevronLeft, Truck, CheckCircle2, Clock } from "lucide-react";
import { getProduct, getCategory, formatIQD, orderStatusLabel, type Order } from "@/lib/mock";
import { useSession } from "@/lib/session";
import Header from "@/components/Header";
import Icon from "@/components/Icon";
import SignInGate from "@/components/SignInGate";
import { Badge, EmptyState, Button } from "@/components/ui";

function statusBadge(o: Order) {
  switch (o.status) {
    case "delivered":
      return <Badge tone="green"><CheckCircle2 className="h-3.5 w-3.5" /> {orderStatusLabel[o.status]}</Badge>;
    case "shipping":
      return <Badge tone="blue"><Truck className="h-3.5 w-3.5" /> {orderStatusLabel[o.status]}</Badge>;
    default:
      return <Badge tone="amber"><Clock className="h-3.5 w-3.5" /> {orderStatusLabel[o.status]}</Badge>;
  }
}

export default function OrdersScreen() {
  const { isGuest, orders } = useSession();

  if (isGuest) {
    return (
      <div className="flex h-full flex-col bg-surface-muted">
        <Header title="طلباتي" />
        <SignInGate body="سجّل دخولك حتى تشوف طلباتك وتتابع حالة التوصيل." />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title="طلباتي" />
      <div className="scroll-area flex-1">
        {orders.length === 0 ? (
          <div>
            <EmptyState icon={<Package className="h-7 w-7" />} title="لا توجد طلبات" body="طلباتك من المتجر تظهر هنا." />
            <div className="mx-auto w-fit">
              <Button href="/store" variant="primary">
                تصفّح المتجر
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3 p-4">
            {orders.map((o) => {
              const first = getProduct(o.lines[0].productId);
              const cat = first ? getCategory(first.categoryId) : undefined;
              const count = o.lines.reduce((s, l) => s + l.qty, 0);
              return (
                <Link key={o.id} href={`/orders/${o.id}`} className="tap block rounded-xl2 bg-white p-4 shadow-card">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-extrabold text-ink">طلب #{o.id}</span>
                    {statusBadge(o)}
                  </div>
                  <p className="mt-0.5 text-[11.5px] font-medium text-ink-faint">{o.date}</p>
                  <div className="mt-3 flex items-center gap-3">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${first?.gradient ?? "from-brand to-brand-dark"}`}>
                      {cat && <Icon name={cat.icon} className="h-6 w-6 text-white/85" strokeWidth={1.7} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold text-ink">{first?.name}</p>
                      <p className="text-[11.5px] font-medium text-ink-soft">{count} منتج · {formatIQD(o.total)}</p>
                    </div>
                    <ChevronLeft className="h-5 w-5 shrink-0 text-ink-faint" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
