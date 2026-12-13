"use client";

import { Heart } from "lucide-react";
import { getProduct, type Product } from "@/lib/mock";
import { useWishlist } from "@/lib/wishlist";
import { copy } from "@/lib/data/store";
import { DetailTopBar } from "@/components/CatalogHeaders";
import { CatalogProductGrid } from "@/components/CatalogProductCard";

/**
 * The app's `WishlistScreen` — device-local saved products (guests too), as
 * the catalog grid with the heart on every card so a product can be un-saved
 * in place.
 */
export default function WishlistScreen() {
  const { ids } = useWishlist();
  const items = ids.map(getProduct).filter((p): p is Product => !!p);

  return (
    <div className="flex h-full flex-col bg-surface">
      <DetailTopBar title={copy.wishlist} />
      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center pb-16">
          <Heart className="h-16 w-16 text-ink-faint/60" strokeWidth={1.8} />
          <p className="mt-3 text-[15px] font-medium text-ink-soft">{copy.emptyWishlist}</p>
        </div>
      ) : (
        <div className="scroll-area flex-1 px-3 pb-6 pt-1">
          <CatalogProductGrid items={items} showWishlist />
        </div>
      )}
    </div>
  );
}
