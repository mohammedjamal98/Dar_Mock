"use client";

import { Info, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { formatIQD, getProduct } from "@/lib/mock";
import { useCart } from "@/lib/cart";
import { useSession } from "@/lib/session";
import { copy, deliveryPreview } from "@/lib/data/store";
import Header from "@/components/Header";
import { ProductThumb } from "@/components/ProductCard";
import { Button, EmptyState } from "@/components/ui";

/**
 * The app's `CartScreen` — guest-friendly (a session cart); only checkout
 * needs an account, so a guest's "checkout" goes to sign-in. Delivery is not
 * in the total: it is priced at checkout against the address's province.
 */
export default function CartScreen() {
  const { lines, setQty, remove, subtotal } = useCart();
  const { signedIn } = useSession();
  const delivery = deliveryPreview(subtotal);

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title={copy.cartTitle} subtitle={lines.length ? copy.productCount(lines.length) : undefined} />

      <div className="scroll-area flex-1">
        {lines.length === 0 ? (
          <div>
            <EmptyState icon={<ShoppingBag className="h-7 w-7" />} title={copy.emptyCart} body={copy.emptyCartBody} />
            <div className="px-8">
              <Button href="/store" full>
                {copy.browseStore}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3 px-4 pb-4 pt-3">
            {lines.map((l) => {
              const p = getProduct(l.productId);
              if (!p) return null;
              return (
                <div key={l.productId} className="flex items-start gap-3 rounded-xl2 bg-surface p-3 shadow-card">
                  <ProductThumb product={p} className="h-20 w-20" iconClassName="h-7 w-7" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[13.5px] font-extrabold leading-[1.3] text-ink">{p.name}</p>
                    <p className="mt-1 text-[14px] font-extrabold text-brand">{formatIQD(p.price)}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-xl bg-surface-muted p-0.5">
                        <button
                          aria-label="إنقاص"
                          onClick={() => setQty(p.id, l.qty - 1)}
                          className="tap flex h-7 w-7 items-center justify-center rounded-lg bg-surface text-ink shadow-card"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-[13px] font-extrabold text-ink">{l.qty}</span>
                        <button
                          aria-label="زيادة"
                          onClick={() => setQty(p.id, l.qty + 1)}
                          className="tap flex h-7 w-7 items-center justify-center rounded-lg bg-surface text-ink shadow-card"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        aria-label="حذف"
                        onClick={() => remove(p.id)}
                        className="tap flex h-8 w-8 items-center justify-center text-brand"
                      >
                        <Trash2 className="h-[18px] w-[18px]" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {lines.length > 0 && (
        <div className="border-t border-line/5 bg-surface px-4 py-3">
          {delivery.isFree ? (
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-[5px] text-[13px] font-semibold text-ink-soft">
                <Truck className="h-3.5 w-3.5" />
                {copy.deliveryFee}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="text-[11.5px] font-medium text-ink-faint line-through">{formatIQD(delivery.defaultFee)}</span>
                <span className="text-[13px] font-bold text-success">{copy.freeDeliveryBadge}</span>
              </span>
            </div>
          ) : (
            <div>
              <div className="flex items-start gap-[5px]">
                <Info className="mt-px h-3.5 w-3.5 shrink-0 text-ink-soft" />
                <p className="flex-1 text-[12px] font-medium text-ink-soft">{copy.deliveryAtCheckout}</p>
              </div>
              {delivery.remaining > 0 && (
                <p className="mt-1 text-[11.5px] font-semibold text-brand">
                  {copy.freeDeliveryAmountHint(formatIQD(delivery.remaining))}
                </p>
              )}
            </div>
          )}
          <div className="mt-2.5 flex items-center justify-between">
            <span className="text-[15px] font-extrabold text-ink">{copy.subtotal}</span>
            <span className="text-[18px] font-extrabold text-brand">{formatIQD(subtotal)}</span>
          </div>
          <div className="mt-2.5">
            <Button href={signedIn ? "/checkout" : "/login"} full>
              {copy.checkout}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
