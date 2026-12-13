"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/wishlist";

/** Header twin of `CartButton` — the app's `WishlistNavButton`. Shown to guests too. */
export default function WishlistButton({ light = false }: { light?: boolean }) {
  const { count } = useWishlist();
  return (
    <Link
      href="/wishlist"
      aria-label="المفضلة"
      className={`tap relative flex h-10 w-10 items-center justify-center rounded-full ${
        light ? "bg-white/15 text-white" : "bg-surface text-ink shadow-card"
      }`}
    >
      <Heart className="h-[19px] w-[19px]" />
      {count > 0 && (
        <span className="absolute -end-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-extrabold text-white ring-2 ring-surface">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
