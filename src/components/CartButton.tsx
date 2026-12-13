"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";

/** Cart icon + live count badge, for screen headers. */
export default function CartButton({ light = false }: { light?: boolean }) {
  const { count } = useCart();
  return (
    <Link
      href="/cart"
      aria-label="السلة"
      className={`tap relative flex h-10 w-10 items-center justify-center rounded-full ${
        light ? "bg-white/15 text-white" : "bg-surface text-ink shadow-card"
      }`}
    >
      <ShoppingBag className="h-[19px] w-[19px]" />
      {count > 0 && (
        <span className="absolute -end-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-extrabold text-white ring-2 ring-surface">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
