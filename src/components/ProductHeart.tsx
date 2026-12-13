"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/wishlist";

/**
 * The app's `WishlistButton` — the heart toggle on a product (detail header,
 * wishlist-grid cards). White disc, soft drop shadow; a filled red heart once
 * saved. Device-local, so it works for guests too.
 */
export default function ProductHeart({ productId, size = 36 }: { productId: string; size?: number }) {
  const { has, toggle } = useWishlist();
  const saved = has(productId);
  const icon = Math.round(size * 0.55);
  return (
    <button
      type="button"
      aria-label="المفضلة"
      aria-pressed={saved}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(productId);
      }}
      className="tap flex shrink-0 items-center justify-center rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
      style={{ width: size, height: size }}
    >
      <Heart
        style={{ width: icon, height: icon }}
        className={saved ? "fill-brand-500 text-brand-500" : "text-[#5B6069]"}
        strokeWidth={2.2}
      />
    </button>
  );
}
