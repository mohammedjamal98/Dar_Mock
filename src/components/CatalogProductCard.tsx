"use client";

import Link from "next/link";
import { ShoppingCart, Truck } from "lucide-react";
import type { Product } from "@/lib/mock";
import { discountPct, formatIQD } from "@/lib/mock";
import { categoryName, copy, isFreeDelivery } from "@/lib/data/store";
import ProductHeart from "./ProductHeart";

/**
 * The app's `CmsProductCard` (a port of the storefront's `ProductCard.vue`) as
 * the catalog grids use it — category / subject / teacher / stage products and
 * the wishlist. Square image, category line, 2-line title, price, and the
 * pinned "add to cart" button.
 *
 * The button opens the product page: the catalog DTO names no single variant,
 * so quick-add is never allowed from a grid — on the site or in the app.
 * `showWishlist` adds the heart in the image's start corner (the wishlist
 * screen only); the discount badge keeps the end corner.
 */
export default function CatalogProductCard({
  product,
  showWishlist = false,
  showPrice = true,
}: {
  product: Product;
  showWishlist?: boolean;
  showPrice?: boolean;
}) {
  const off = discountPct(product);
  const label = categoryName(product);
  return (
    <Link
      href={`/product/${product.id}`}
      className="tap flex flex-col overflow-hidden rounded-2xl border border-line/10 bg-surface shadow-[0_1px_2px_rgb(var(--shadow)/var(--shadow-a1))]"
    >
      <div className="relative aspect-square w-full bg-surface-muted">
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
        ) : (
          // CachedImage falls back to the brand logo tile.
          <div className="flex h-full w-full items-center justify-center bg-surface-muted">
            <span className="text-[22px] font-extrabold text-ink-faint/60">دار الأعرجي</span>
          </div>
        )}
        {off > 0 && (
          <span className="absolute end-2 top-2 rounded-full bg-brand-500 px-2 py-1 text-[12px] font-bold leading-none text-white">
            -{off}%
          </span>
        )}
        {isFreeDelivery(product) && (
          <span className="absolute bottom-2 start-2 inline-flex items-center gap-1 rounded-full bg-success-fill px-2 py-1 text-[12px] font-bold leading-none text-white">
            <Truck className="h-3 w-3" />
            {copy.freeDeliveryBadge}
          </span>
        )}
        {showWishlist && (
          <span className="absolute start-2 top-2">
            <ProductHeart productId={product.id} size={30} />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3">
        {label && <p className="mb-1 truncate text-[12px] font-medium text-ink-faint">{label}</p>}
        <p className="line-clamp-2 min-h-[35px] text-[14px] font-semibold leading-[1.25] text-ink">{product.name}</p>
        {showPrice && (
          <div className="mt-2 flex min-w-0 items-end gap-2 whitespace-nowrap">
            <span className="shrink-0 text-[18px] font-bold leading-snug text-brand">{formatIQD(product.price)}</span>
            {off > 0 && product.compareAtPrice && (
              <span className="truncate text-[14px] font-normal leading-snug text-ink-faint line-through">
                {formatIQD(product.compareAtPrice)}
              </span>
            )}
          </div>
        )}
        <span className="mt-3 flex w-full items-center justify-center gap-1 rounded-xl bg-brand-600 px-4 py-2 text-[14px] font-medium text-white shadow-[0_1px_2px_rgb(var(--shadow)/var(--shadow-a1))]">
          <ShoppingCart className="h-4 w-4 shrink-0" />
          <span className="truncate">{copy.addToCart}</span>
        </span>
      </div>
    </Link>
  );
}

/** The app's 2-up grid for these cards: 12px gutters, 12 across, 16 down. */
export function CatalogProductGrid({ items, showWishlist = false }: { items: Product[]; showWishlist?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-4">
      {items.map((p) => (
        <CatalogProductCard key={p.id} product={p} showWishlist={showWishlist} />
      ))}
    </div>
  );
}
