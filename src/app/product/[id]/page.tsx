"use client";

import { useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star, Minus, Plus, Check, Truck, ShieldCheck, Package, ShoppingCart, ChevronLeft } from "lucide-react";
import { getProduct, getCategory, getTeacher, discountPct, formatIQD, products } from "@/lib/mock";
import { useCart } from "@/lib/cart";
import Header from "@/components/Header";
import Icon from "@/components/Icon";
import CartButton from "@/components/CartButton";
import { Avatar, Badge, Button } from "@/components/ui";
import { ProductCard } from "@/components/ProductCard";

export default function ProductDetail({ params }: { params: { id: string } }) {
  const product = getProduct(params.id);
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  if (!product) return notFound();

  const cat = getCategory(product.categoryId);
  const teacher = product.teacherId ? getTeacher(product.teacherId) : undefined;
  const off = discountPct(product);
  const related = products.filter((p) => p.categoryId === product.categoryId && p.id !== product.id).slice(0, 6);

  const onAdd = () => {
    add(product.id, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title={cat?.name} right={<CartButton />} />

      <div className="scroll-area flex-1">
        {/* Hero */}
        <div
          className={`relative flex items-center justify-center ${
            product.image ? "aspect-square bg-white" : "h-52 bg-gradient-to-br " + product.gradient
          }`}
        >
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            cat && <Icon name={cat.icon} className="h-24 w-24 text-white/30" strokeWidth={1.3} />
          )}
          {off > 0 && (
            <span className="absolute right-4 top-4 rounded-full bg-white px-2.5 py-1 text-[12px] font-extrabold text-brand shadow">
              خصم {off}%
            </span>
          )}
        </div>

        <div className="space-y-5 p-4">
          <div>
            <h1 className="text-[18px] font-extrabold leading-snug text-ink">{product.name}</h1>
            <div className="mt-2 flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-[12.5px] font-bold text-amber-500">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {product.rating.toFixed(1)}
                <span className="font-semibold text-ink-faint">({product.reviews} تقييم)</span>
              </span>
              {product.stock > 0 ? (
                <Badge tone="green"><Package className="h-3.5 w-3.5" /> متوفر</Badge>
              ) : (
                <Badge tone="gray">غير متوفر</Badge>
              )}
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-[24px] font-extrabold text-brand">{formatIQD(product.price)}</span>
              {product.compareAtPrice && (
                <span className="text-[14px] font-semibold text-ink-faint line-through">
                  {formatIQD(product.compareAtPrice)}
                </span>
              )}
            </div>
          </div>

          {/* Teacher (for booklets) */}
          {teacher && (
            <Link
              href={`/teacher/${teacher.slug}`}
              className="tap flex items-center gap-3 rounded-xl2 bg-white p-3 shadow-card"
            >
              <Avatar initial={teacher.initial} src={teacher.image} alt={teacher.name} className="h-11 w-11 text-[15px]" />
              <div className="flex-1">
                <p className="text-[13px] font-extrabold text-ink">{teacher.name}</p>
                <p className="text-[11.5px] font-medium text-ink-soft">{teacher.title} · مؤلف الملزمة</p>
              </div>
              <ChevronLeft className="h-4 w-4 text-ink-faint" />
            </Link>
          )}

          {/* Trust strip */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex items-center gap-2 rounded-2xl bg-white p-3 shadow-card">
              <Truck className="h-5 w-5 text-brand" />
              <span className="text-[11.5px] font-bold text-ink-soft">توصيل خلال 2–3 أيام</span>
            </div>
            <div className="flex items-center gap-2 rounded-2xl bg-white p-3 shadow-card">
              <ShieldCheck className="h-5 w-5 text-emerald-500" />
              <span className="text-[11.5px] font-bold text-ink-soft">الدفع عند الاستلام</span>
            </div>
          </div>

          <div>
            <h2 className="mb-1.5 text-[15px] font-extrabold text-ink">الوصف</h2>
            <p className="text-[13.5px] font-medium leading-relaxed text-ink-soft">{product.description}</p>
          </div>

          {related.length > 0 && (
            <div>
              <h2 className="mb-2 text-[15px] font-extrabold text-ink">منتجات مشابهة</h2>
              <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
                {related.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sticky footer: qty + add */}
      <div className="shrink-0 border-t border-black/5 bg-white p-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 rounded-2xl bg-surface-muted p-1">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="tap flex h-9 w-9 items-center justify-center rounded-xl bg-white text-ink shadow-sm"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-7 text-center text-[15px] font-extrabold text-ink">{qty}</span>
            <button
              onClick={() => setQty((q) => q + 1)}
              className="tap flex h-9 w-9 items-center justify-center rounded-xl bg-white text-ink shadow-sm"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <Button onClick={onAdd} variant={added ? "dark" : "primary"} full>
            {added ? (
              <>
                <Check className="h-5 w-5" /> تمت الإضافة
              </>
            ) : (
              <>
                <ShoppingCart className="h-5 w-5" /> أضف للسلة · {formatIQD(product.price * qty)}
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
