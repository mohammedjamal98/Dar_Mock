"use client";

import Link from "next/link";
import { BookOpen, PackageX } from "lucide-react";
import type { Product } from "@/lib/mock";
import { discountPct, formatIQD } from "@/lib/mock";
import { copy, isSoldOut } from "@/lib/data/store";
import ProductHeart from "./ProductHeart";

/**
 * The product artwork with the badges the store card puts over it — the app's
 * `ProductCover`. A fixed-height cover (the caller sets it), the same height
 * with or without artwork, so a grid stays on one baseline.
 */
export function ProductCover({
  product,
  className = "",
  iconClassName = "h-[34px] w-[34px]",
}: {
  product: Product;
  className?: string;
  iconClassName?: string;
}) {
  const off = discountPct(product);
  const soldOut = isSoldOut(product);
  return (
    <div className={`relative w-full overflow-hidden ${className}`}>
      {product.image ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={product.image} alt={product.name} className="h-full w-full bg-white object-cover" />
          {/* A whisper of a scrim so a bright cover does not collide with the info panel. */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-line/[0.12] via-transparent to-transparent" />
        </>
      ) : (
        <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-500 to-brand-700">
          <span className="absolute -end-6 -top-6 h-[110px] w-[110px] rounded-full bg-white/[0.08]" />
          <BookOpen className={`relative text-white/90 ${iconClassName}`} strokeWidth={1.8} />
        </div>
      )}
      {off > 0 && (
        <span className="absolute start-2 top-2 rounded-full bg-brand-500 px-2 py-[3px] text-[10px] font-extrabold leading-tight text-white shadow-card">
          −{off}٪
        </span>
      )}
      {product.featured && off === 0 && (
        <span className="absolute start-2 top-2 rounded-full bg-gold-fill px-2 py-[3px] text-[10px] font-extrabold leading-tight text-white shadow-card">
          {copy.featured}
        </span>
      )}
      {soldOut && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-surface/[0.62]">
          <span className="inline-flex items-center gap-[5px] rounded-full bg-ink/85 px-2.5 py-[5px] text-[10.5px] font-extrabold leading-tight text-surface">
            <PackageX className="h-[13px] w-[13px]" />
            {copy.outOfStock}
          </span>
        </div>
      )}
    </div>
  );
}

/** A square badge-free thumbnail — cart rows, order lines, summaries. Size it with `className`. */
export function ProductThumb({
  product,
  className = "h-16 w-16",
  iconClassName = "h-6 w-6",
}: {
  product: Product;
  className?: string;
  iconClassName?: string;
}) {
  if (product.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={product.image}
        alt={product.name}
        className={`shrink-0 rounded-2xl bg-white object-cover ${className}`}
      />
    );
  }
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 ${className}`}
    >
      <BookOpen className={`text-white/85 ${iconClassName}`} strokeWidth={1.8} />
    </div>
  );
}

/**
 * The store's product card — the app's `ProductCard`: cover, name, price with
 * its struck-through "was". No quick add-to-cart (a booklet has variants and a
 * stock state worth reading first); the card's one job is to open the product.
 *
 * Fixed parts: a 148px cover over a 96px info block (244 total), 168px wide on
 * a rail. `wide` fills its grid cell.
 */
export function ProductCard({
  product,
  wide = false,
  showWishlist = false,
}: {
  product: Product;
  wide?: boolean;
  /** Not in the app's store card — opt-in only. */
  showWishlist?: boolean;
}) {
  const soldOut = isSoldOut(product);
  return (
    <Link
      href={`/product/${product.id}`}
      className={`tap relative block overflow-hidden rounded-xl2 border border-line/5 bg-surface shadow-card ${
        wide ? "w-full" : "w-[168px] shrink-0"
      }`}
    >
      <ProductCover product={product} className="h-[148px]" />
      {showWishlist && (
        <span className="absolute end-2 top-2">
          <ProductHeart productId={product.id} size={30} />
        </span>
      )}
      <div className="flex h-[96px] flex-col px-3 py-2.5">
        <p
          className={`line-clamp-2 flex-1 text-[13px] font-extrabold leading-[1.35] ${
            soldOut ? "text-ink-soft" : "text-ink"
          }`}
        >
          {product.name}
        </p>
        <div className="mt-1.5">
          {product.price <= 0 ? (
            <p className="truncate text-[12px] font-bold leading-tight text-ink-soft">{copy.priceOnRequest}</p>
          ) : (
            <div className="flex min-w-0 items-end gap-1.5">
              <span
                className={`truncate text-[14px] font-extrabold leading-tight ${soldOut ? "text-ink-soft" : "text-brand"}`}
              >
                {formatIQD(product.price)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="truncate text-[10.5px] font-semibold leading-snug text-ink-faint line-through">
                  {formatIQD(product.compareAtPrice)}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
