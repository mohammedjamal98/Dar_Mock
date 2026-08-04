"use client";

import Link from "next/link";
import { Star, Plus, Check } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/lib/mock";
import { getCategory, discountPct, formatIQD } from "@/lib/mock";
import { useCart } from "@/lib/cart";
import Icon from "./Icon";

export function ProductCover({
  product,
  className = "",
  iconClassName = "h-9 w-9",
}: {
  product: Product;
  className?: string;
  iconClassName?: string;
}) {
  const cat = getCategory(product.categoryId);
  const off = discountPct(product);
  return (
    <div
      className={`relative flex items-center justify-center ${
        product.image ? "bg-white" : `bg-gradient-to-br ${product.gradient}`
      } ${className}`}
    >
      {product.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
      ) : (
        cat && <Icon name={cat.icon} className={`text-white/85 ${iconClassName}`} strokeWidth={1.7} />
      )}
      {off > 0 && (
        <span className="absolute right-2 top-2 rounded-full bg-white px-1.5 py-0.5 text-[10px] font-extrabold text-brand shadow">
          −{off}%
        </span>
      )}
      {product.isNew && off === 0 && (
        <span className="absolute right-2 top-2 rounded-full bg-white px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-600 shadow">
          جديد
        </span>
      )}
    </div>
  );
}

/** Badge-free square thumbnail for cart rows, order lines and summaries. */
export function ProductThumb({
  product,
  className = "",
  iconClassName = "h-6 w-6",
}: {
  product: Product;
  className?: string;
  iconClassName?: string;
}) {
  const cat = getCategory(product.categoryId);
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
      className={`flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${product.gradient} ${className}`}
    >
      {cat && <Icon name={cat.icon} className={`text-white/85 ${iconClassName}`} strokeWidth={1.7} />}
    </div>
  );
}

export function ProductCard({ product, wide = false }: { product: Product; wide?: boolean }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  const onAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    add(product.id);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <Link
      href={`/product/${product.id}`}
      className={`tap block overflow-hidden rounded-xl2 bg-white shadow-card ${wide ? "w-full" : "w-[160px] shrink-0"}`}
    >
      {/* Booklet mock-ups are square artwork; the plain gradient tile stays short. */}
      <ProductCover product={product} className={product.image ? "aspect-square w-full" : "h-28 w-full"} />
      <div className="p-3">
        <p className="line-clamp-2 min-h-[36px] text-[13px] font-extrabold leading-snug text-ink">{product.name}</p>
        <div className="mt-1 flex items-center gap-1 text-[11px] font-bold text-amber-500">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {product.rating.toFixed(1)}
          <span className="font-semibold text-ink-faint">({product.reviews})</span>
        </div>
        <div className="mt-2 flex items-end justify-between">
          <div>
            <p className="text-[13.5px] font-extrabold text-brand">{formatIQD(product.price)}</p>
            {product.compareAtPrice && (
              <p className="text-[11px] font-semibold text-ink-faint line-through">
                {formatIQD(product.compareAtPrice)}
              </p>
            )}
          </div>
          <button
            onClick={onAdd}
            aria-label="أضف للسلة"
            className={`tap flex h-8 w-8 items-center justify-center rounded-xl text-white ${added ? "bg-emerald-500" : "bg-brand"}`}
          >
            {added ? <Check className="h-4 w-4" strokeWidth={3} /> : <Plus className="h-4 w-4" strokeWidth={3} />}
          </button>
        </div>
      </div>
    </Link>
  );
}
