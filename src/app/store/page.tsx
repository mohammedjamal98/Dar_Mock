"use client";

import { useMemo, useState } from "react";
import { Search, SearchX, Truck, Tag } from "lucide-react";
import { products, categories } from "@/lib/mock";
import Icon from "@/components/Icon";
import CartButton from "@/components/CartButton";
import { Chip, SectionHeader, EmptyState } from "@/components/ui";
import { ProductCard } from "@/components/ProductCard";

export default function StoreScreen() {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<string | null>(null);

  const filtering = query.trim() !== "" || cat !== null;
  const results = useMemo(
    () =>
      products.filter((p) => {
        if (cat && p.categoryId !== cat) return false;
        if (query.trim() && !p.name.includes(query.trim())) return false;
        return true;
      }),
    [query, cat]
  );

  const featured = products.filter((p) => p.featured);

  return (
    <div className="pb-6">
      <div className="sticky top-0 z-20 bg-surface-muted/95 px-4 pb-3 pt-4 backdrop-blur">
        <div className="mb-3 flex items-center gap-3">
          <h1 className="flex-1 text-[20px] font-extrabold text-ink">المتجر</h1>
          <CartButton />
        </div>
        <div className="flex items-center gap-2 rounded-2xl bg-surface px-4 py-3 shadow-card">
          <Search className="h-[18px] w-[18px] text-ink-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن ملزمة أو منتج..."
            className="w-full bg-transparent text-[13.5px] font-medium text-ink outline-none placeholder:text-ink-faint"
          />
        </div>
        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 no-scrollbar">
          <Chip as="button" active={cat === null} onClick={() => setCat(null)}>
            الكل
          </Chip>
          {categories.map((c) => (
            <Chip key={c.id} as="button" active={cat === c.id} onClick={() => setCat(c.id)}>
              {c.name}
            </Chip>
          ))}
        </div>
      </div>

      {filtering ? (
        <div className="px-4 pt-4">
          {results.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {results.map((p) => (
                <ProductCard key={p.id} product={p} wide />
              ))}
            </div>
          ) : (
            <EmptyState icon={<SearchX className="h-7 w-7" />} title="لا توجد منتجات" body="جرّب كلمات أخرى أو أزل الفلتر." />
          )}
        </div>
      ) : (
        <div className="space-y-6 px-4 pt-4">
          {/* Promo banner */}
          <div className="flex items-center gap-3 rounded-xl2 bg-gradient-to-l from-brand-500 to-brand-700 p-4 text-white shadow-card">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <Tag className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <p className="text-[15px] font-extrabold">خصومات بداية السنة الدراسية 🎒</p>
              <p className="text-[12px] font-medium text-white/85">لحد 30% على الملازم والقرطاسية</p>
            </div>
          </div>

          {/* Free delivery strip */}
          <div className="flex items-center gap-2 rounded-2xl bg-success-50 px-4 py-2.5 text-success">
            <Truck className="h-4 w-4" />
            <span className="text-[12.5px] font-bold">توصيل مجاني للطلبات فوق 50,000 د.ع</span>
          </div>

          {/* Categories grid */}
          <section>
            <SectionHeader title="التصنيفات" />
            <div className="grid grid-cols-3 gap-3">
              {categories.map((c) => (
                <button key={c.id} onClick={() => setCat(c.id)} className="tap flex flex-col items-center gap-2">
                  <div className={`flex h-16 w-full items-center justify-center rounded-2xl bg-gradient-to-br ${c.gradient} shadow-card`}>
                    <Icon name={c.icon} className="h-7 w-7 text-white" strokeWidth={1.9} />
                  </div>
                  <span className="text-[11.5px] font-bold text-ink-soft">{c.name}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Featured */}
          <section>
            <SectionHeader title="عروض مميزة" />
            <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>

          {/* All products */}
          <section>
            <SectionHeader title="كل المنتجات" />
            <div className="grid grid-cols-2 gap-3">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} wide />
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
