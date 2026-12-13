"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ShoppingCart, Truck, Package } from "lucide-react";
import { discountPct, formatIQD, getCategory, type Product } from "@/lib/mock";
import { useCart } from "@/lib/cart";
import { useCmsToast } from "./shared";

/**
 * `CmsProductCard` (shared/cms_product_card.dart) — the storefront's
 * `ProductCard.vue` ported 1:1: square image on `surface-muted`, discount pill
 * top-end, category line, two-line name, price row, and the add-to-cart bar.
 * Distinct from the store tab's `ProductCard` on purpose: CMS widgets follow
 * the storefront, everything else follows the mock.
 */
export type CardStyle = "minimal" | "card" | "bordered";
export type CardShape = "rounded" | "square" | "circle";

export function CmsProductCard({
  product,
  width,
  horizontal = false,
  showPrice = true,
  showAddToCart = true,
  showDescription = false,
  style = "card",
  shape = "rounded",
  freeDelivery = false,
}: {
  product: Product;
  width?: number;
  horizontal?: boolean;
  showPrice?: boolean;
  showAddToCart?: boolean;
  showDescription?: boolean;
  style?: CardStyle;
  shape?: CardShape;
  freeDelivery?: boolean;
}) {
  const off = discountPct(product);
  const circle = shape === "circle";
  const radius = horizontal ? "rounded-xl" : shape === "square" ? "rounded-none" : "rounded-2xl";
  const fill = style === "minimal" ? "" : "bg-surface";
  const border = horizontal
    ? "border border-line/10"
    : style === "card"
      ? "border border-line/10"
      : style === "bordered"
        ? "border-2 border-line/[0.14]"
        : "";
  const shadow = style === "card" ? "shadow-[0_1px_2px_rgb(var(--shadow)/var(--shadow-a1))]" : "";
  const category = getCategory(product.categoryId)?.name;

  const image = (icon: number) =>
    product.image ? (
      <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
    ) : (
      <div className="flex h-full w-full items-center justify-center">
        <Package className="text-ink-faint" style={{ width: icon, height: icon }} />
      </div>
    );

  const price = (listRow = false) =>
    showPrice && (
      <div className={`mt-2 flex items-end gap-2 whitespace-nowrap ${circle && !listRow ? "justify-center" : ""}`}>
        <span className={`font-bold text-brand ${listRow ? "text-[16px]" : "text-[18px]"}`}>{formatIQD(product.price)}</span>
        {off > 0 && <span className="text-[14px] text-ink-faint line-through">{formatIQD(product.compareAtPrice!)}</span>}
      </div>
    );

  if (horizontal) {
    return (
      <Link href={`/product/${product.id}`} className={`tap block overflow-hidden p-3 ${radius} ${fill} ${border} ${shadow}`}>
        <div className="flex items-start gap-4">
          <div
            className={`h-24 w-24 shrink-0 overflow-hidden bg-surface-muted ${
              shape === "circle" ? "rounded-full" : shape === "square" ? "" : "rounded-lg"
            }`}
          >
            {image(38)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[16px] font-semibold text-ink">{product.name}</p>
            {showDescription && product.description && (
              <p className="mt-1 line-clamp-2 text-[14px] leading-[1.3] text-ink-soft">{product.description}</p>
            )}
            {price(true)}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <div
      className={`flex shrink-0 flex-col ${shape === "square" ? "" : "overflow-hidden"} ${radius} ${fill} ${border} ${shadow}`}
      style={width ? { width } : undefined}
    >
      <Link href={`/product/${product.id}`} className="tap flex flex-1 flex-col">
        {circle ? (
          <div className="flex justify-center pt-4">
            <div className="relative h-32 w-32 overflow-hidden rounded-full bg-surface-muted">
              {image(44)}
              <Badges off={off} freeDelivery={freeDelivery} circle />
            </div>
          </div>
        ) : (
          <div className="relative aspect-square w-full bg-surface-muted">
            {image(52)}
            <Badges off={off} freeDelivery={freeDelivery} />
          </div>
        )}
        <div className={`flex flex-1 flex-col p-3 pb-0 ${circle ? "items-center text-center" : ""}`}>
          {category && <p className="mb-1 truncate text-[12px] font-medium text-ink-faint">{category}</p>}
          <p className="line-clamp-2 min-h-[35px] text-[14px] font-semibold leading-[1.25] text-ink">{product.name}</p>
          {price()}
          <div className="flex-1" />
        </div>
      </Link>
      <div className="p-3 pt-0">{showAddToCart ? <div className="mt-3"><AddToCart product={product} /></div> : null}</div>
    </div>
  );
}

function Badges({ off, freeDelivery, circle = false }: { off: number; freeDelivery: boolean; circle?: boolean }) {
  return (
    <>
      {off > 0 && (
        <span
          className={`absolute rounded-full bg-brand-500 px-2 py-1 text-[12px] font-bold leading-none text-white ${
            circle ? "inset-x-0 top-0 mx-auto w-fit" : "end-2 top-2"
          }`}
        >
          -{off}%
        </span>
      )}
      {freeDelivery && (
        <span
          className={`absolute inline-flex items-center gap-1 rounded-full bg-success-fill px-2 py-1 text-[12px] font-bold leading-none text-white ${
            circle ? "inset-x-0 bottom-0 mx-auto w-fit" : "bottom-2 start-2"
          }`}
        >
          <Truck className="h-3 w-3" /> توصيل مجاني
        </span>
      )}
    </>
  );
}

/** `_AddToCartButton` — quick-add for a single-variant product, with the "added" toast. */
function AddToCart({ product }: { product: Product }) {
  const { add } = useCart();
  const toast = useCmsToast();
  return (
    <button
      onClick={() => {
        add(product.id, 1);
        toast("تمت الإضافة إلى السلة");
      }}
      className="tap flex w-full items-center justify-center gap-1 rounded-xl bg-brand-600 px-4 py-2 text-[14px] font-medium text-white shadow-[0_1px_2px_rgb(var(--shadow)/var(--shadow-a1))]"
    >
      <ShoppingCart className="h-4 w-4 shrink-0" />
      <span className="truncate">أضف إلى السلة</span>
    </button>
  );
}
