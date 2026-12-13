"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";

/**
 * The app's `CartButton` (shopping-bag glyph, live count) with its `size`
 * parameter — the product page uses 36, every other bar 40.
 */
export default function StoreCartButton({ size = 40 }: { size?: number }) {
  const { count } = useCart();
  return (
    <Link
      href="/cart"
      aria-label="السلة"
      className="tap relative flex shrink-0 items-center justify-center rounded-full bg-surface text-ink shadow-card"
      style={{ width: size, height: size }}
    >
      <ShoppingBag className="h-[19px] w-[19px]" />
      {count > 0 && (
        <span className="absolute -end-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-extrabold leading-none text-white ring-2 ring-surface">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
