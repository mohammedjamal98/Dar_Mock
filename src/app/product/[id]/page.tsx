"use client";

import { useState } from "react";
import { BookOpen, Check, Minus, Package, Plus, ShieldCheck, ShoppingCart, Truck } from "lucide-react";
import { formatIQD, getProduct, getTeacher } from "@/lib/mock";
import { useCart } from "@/lib/cart";
import {
  categoryName,
  copy,
  galleryOf,
  hasDocument,
  relatedProducts,
  stockOf,
  variantsOf,
} from "@/lib/data/store";
import Header from "@/components/Header";
import ProductHeart from "@/components/ProductHeart";
import StoreCartButton from "@/components/StoreCartButton";
import ProductDocumentSection from "@/components/ProductDocument";
import { ProductCard } from "@/components/ProductCard";
import { Avatar, Badge, Rating } from "@/components/ui";

function TrustTile({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-1 items-center gap-2 rounded-2xl bg-surface p-3 shadow-card">
      {icon}
      <span className="flex-1 text-[11.5px] font-bold leading-[1.3] text-ink-soft">{label}</span>
    </div>
  );
}

/** The app's `ProductDetailScreen`. */
export default function ProductDetail({ params }: { params: { id: string } }) {
  const product = getProduct(params.id);
  const { add } = useCart();
  const variants = product ? variantsOf(product) : [];
  const [variantId, setVariantId] = useState<string | null>(
    () => (variants.find((v) => v.stock > 0) ?? variants[0])?.id ?? null
  );
  const gallery = product ? galleryOf(product) : [];
  const [image, setImage] = useState<string | undefined>(gallery[0]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) {
    return (
      <div className="flex h-full flex-col bg-surface-muted">
        <Header title={copy.products} />
        <div className="flex flex-1 items-center justify-center text-[14px] font-bold text-ink-soft">
          {copy.somethingWentWrong}
        </div>
      </div>
    );
  }

  const variant = variants.find((v) => v.id === variantId);
  const price = variant?.price ?? product.price;
  const compareAt = variant ? variant.compareAtPrice : product.compareAtPrice;
  const hasDiscount = compareAt != null && compareAt > price;
  const off = hasDiscount ? Math.round(((compareAt! - price) / compareAt!) * 100) : 0;
  const inStock = (variant?.stock ?? stockOf(product)) > 0;
  const teacher = product.teacherId ? getTeacher(product.teacherId) : undefined;
  const related = relatedProducts(product);

  const onAdd = () => {
    add(product.id, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header
        title={categoryName(product) ?? copy.products}
        right={
          <div className="flex items-center gap-2">
            <ProductHeart productId={product.id} size={36} />
            <StoreCartButton size={36} />
          </div>
        }
      />

      <div className="scroll-area flex-1">
        {/* Hero */}
        <div className={`relative ${image ? "aspect-square bg-surface" : "aspect-[1.7] bg-gradient-to-br from-brand-500 to-brand-700"}`}>
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center">
              <BookOpen className="h-14 w-14 text-white/30" />
            </div>
          )}
          {off > 0 && (
            <span className="absolute end-4 top-4 rounded-full bg-surface px-2.5 py-[5px] text-[12px] font-extrabold text-brand shadow-card">
              {copy.discountPercent(off)}
            </span>
          )}
        </div>
        {gallery.length > 1 && (
          <div className="no-scrollbar flex gap-2 overflow-x-auto bg-surface px-4 py-2.5">
            {gallery.map((url) => (
              <button
                key={url}
                onClick={() => setImage(url)}
                className={`tap h-14 w-14 shrink-0 overflow-hidden rounded-xl ${
                  url === image ? "border-2 border-brand" : "border border-line/5"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="p-4">
          <h1 className="text-[18px] font-extrabold leading-[1.35] text-ink">{product.name}</h1>
          <div className="mt-2 flex items-center">
            <Rating value={product.rating} />
            <span className="ms-1 text-[11.5px] font-semibold text-ink-faint">({copy.reviewsCount(product.reviews)})</span>
            <span className="ms-2.5">
              <Badge tone={inStock ? "green" : "gray"}>
                <Package className="h-3 w-3" />
                {inStock ? copy.inStock : copy.outOfStock}
              </Badge>
            </span>
          </div>
          <div className="mt-2.5 flex items-end gap-2">
            <span className="text-[24px] font-extrabold leading-tight text-brand">{formatIQD(price)}</span>
            {hasDiscount && (
              <span className="pb-[3px] text-[13px] font-semibold text-ink-faint line-through">{formatIQD(compareAt!)}</span>
            )}
          </div>

          {teacher && (
            <div className="mt-4 flex items-center gap-3 rounded-xl2 bg-surface p-3 shadow-card">
              <Avatar initial={teacher.initial} src={teacher.image} alt={teacher.name} className="h-11 w-11 text-[17px]" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-extrabold text-ink">{teacher.name}</p>
                <p className="text-[11.5px] font-medium text-ink-soft">{copy.authorOfBooklet}</p>
              </div>
            </div>
          )}

          <div className="mt-4 flex gap-2.5">
            <TrustTile icon={<Truck className="h-5 w-5 shrink-0 text-brand" />} label={copy.deliveryDaysNote} />
            <TrustTile icon={<ShieldCheck className="h-5 w-5 shrink-0 text-success" />} label={copy.codNote} />
          </div>

          {variants.length > 1 && (
            <>
              <h2 className="mt-[18px] text-[15px] font-extrabold text-ink">{copy.options}</h2>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {variants.map((v, i) => {
                  const selected = v.id === variantId;
                  const available = v.stock > 0;
                  return (
                    <button
                      key={v.id}
                      disabled={!available}
                      onClick={() => setVariantId(v.id)}
                      className={`tap flex flex-col items-start rounded-[14px] px-3.5 py-2 text-start ${
                        selected ? "border-2 border-brand bg-brand-50" : "border border-line/5 bg-surface shadow-card"
                      } ${available ? "" : "opacity-50"}`}
                    >
                      <span className="text-[12px] font-semibold text-ink">{v.name || `${copy.option} ${i + 1}`}</span>
                      <span className="text-[11px] font-medium text-brand">{formatIQD(v.price)}</span>
                      {!available && <span className="text-[9px] font-normal text-ink-faint">{copy.outOfStock}</span>}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {product.description.trim() && (
            <>
              <h2 className="mt-5 text-[15px] font-extrabold text-ink">{copy.description}</h2>
              <p className="mt-1.5 text-[13.5px] font-medium leading-[1.6] text-ink-soft">{product.description}</p>
            </>
          )}

          {hasDocument(product) && (
            <div className="mt-5">
              <ProductDocumentSection product={product} />
            </div>
          )}
        </div>

        {related.length > 0 && (
          <section>
            <h2 className="px-4 pb-3 pt-2 text-[15px] font-extrabold text-ink">{copy.relatedProducts}</h2>
            <div className="no-scrollbar flex gap-3 overflow-x-auto px-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
        <div className="h-3" />
      </div>

      {/* Add-to-cart bar */}
      <div className="flex items-center gap-3 border-t border-line/5 bg-surface p-3">
        {inStock && (
          <div className="flex items-center rounded-2xl bg-surface-muted p-1">
            <button
              aria-label="إنقاص"
              onClick={() => qty > 1 && setQty(qty - 1)}
              className="tap flex h-8 w-8 items-center justify-center rounded-xl bg-surface text-ink shadow-card"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-7 text-center text-[15px] font-extrabold text-ink">{qty}</span>
            <button
              aria-label="زيادة"
              onClick={() => setQty(qty + 1)}
              className="tap flex h-8 w-8 items-center justify-center rounded-xl bg-surface text-ink shadow-card"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        )}
        <button
          onClick={onAdd}
          disabled={!inStock}
          className={`tap flex min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-[14.5px] font-extrabold leading-[1.2] text-white disabled:opacity-50 ${
            added ? "bg-surface-raised" : "bg-brand-500 shadow-card"
          }`}
        >
          {inStock && (added ? <Check className="h-[18px] w-[18px] shrink-0" /> : <ShoppingCart className="h-[18px] w-[18px] shrink-0" />)}
          <span className="truncate">
            {!inStock ? copy.outOfStock : added ? copy.addedShort : copy.addToCartPrice(formatIQD(price * qty))}
          </span>
        </button>
      </div>
    </div>
  );
}
