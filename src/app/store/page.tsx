"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Backpack, BookOpen, NotebookPen, Palette, Pencil, Ruler, Search, SearchX, Truck, X } from "lucide-react";
import { products } from "@/lib/mock";
import { copy, featuredProducts, filterIsEmpty, queryProducts, storeCategories } from "@/lib/data/store";
import WishlistButton from "@/components/WishlistButton";
import StoreCartButton from "@/components/StoreCartButton";
import FloatingPanel from "@/components/FloatingPanel";
import { useCatalogFilters } from "@/components/StoreFilters";
import { ProductCard } from "@/components/ProductCard";
import { EmptyState, SectionHeader } from "@/components/ui";

/** Categories carry no icon on the backend; the store cycles this set by position. */
const CATEGORY_ICONS = [BookOpen, Pencil, Backpack, Ruler, Palette, NotebookPen];

/**
 * The Store tab (`StoreScreen`). Two modes: an idle landing view (delivery
 * strip, categories, featured, everything) and — the moment a search term,
 * facet, filter or sort is set — a plain results grid.
 */
export default function StoreScreen() {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollToTop = () => {
    let node = rootRef.current?.parentElement ?? null;
    while (node && getComputedStyle(node).overflowY !== "auto") node = node.parentElement;
    node?.scrollTo({ top: 0 });
  };
  const f = useCatalogFilters(scrollToTop);

  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setQuery(input), 350);
    return () => clearTimeout(id);
  }, [input]);

  const filtering =
    query.trim() !== "" ||
    f.categoryId != null ||
    f.subjectId != null ||
    f.stageId != null ||
    f.teacherId != null ||
    !filterIsEmpty(f.filter) ||
    f.sort !== "newest";

  const results = useMemo(
    () =>
      queryProducts({
        query,
        categoryId: f.categoryId,
        subjectId: f.subjectId,
        stageId: f.stageId,
        teacherId: f.teacherId,
        filter: f.filter,
        sort: f.sort,
      }),
    [query, f.categoryId, f.subjectId, f.stageId, f.teacherId, f.filter, f.sort]
  );
  const featured = featuredProducts();

  const clearSearch = () => {
    setInput("");
    setQuery("");
  };
  const clearAll = () => {
    clearSearch();
    f.reset();
  };

  return (
    <div ref={rootRef} className="min-h-full bg-surface-muted">
      {/* Title, wishlist and cart — always on screen, with the filter panel folding under it. */}
      <div className="pointer-events-none sticky top-0 z-30">
        <div className="pointer-events-auto relative z-10 flex items-center gap-1.5 bg-surface px-4 pt-3.5">
          <div className="min-w-0 flex-1">
            <h1 className="text-[21px] font-extrabold leading-[1.2] text-ink">{copy.store}</h1>
            <p className="mt-0.5 text-[12px] font-medium leading-[1.3] text-ink-faint">{copy.storeSubtitle}</p>
          </div>
          <WishlistButton />
          <StoreCartButton />
        </div>
        <FloatingPanel lip={14} sticky={false} className="pointer-events-auto">
          {(hidden) => (
            <div className="rounded-b-[28px] bg-surface pb-3.5 shadow-card">
              <div className={`transition-opacity duration-150 ${hidden ? "opacity-0" : "opacity-100"}`}>
                <div className="px-4 pt-3.5">
                  <div
                    className={`flex items-center rounded-[18px] border-[1.5px] bg-surface-muted py-[11px] pe-1.5 ps-3.5 transition-colors ${
                      focused ? "border-brand" : "border-line/10"
                    }`}
                  >
                    <Search className="h-[18px] w-[18px] shrink-0 text-ink-faint" />
                    <input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onFocus={() => setFocused(true)}
                      onBlur={() => setFocused(false)}
                      enterKeyHint="search"
                      placeholder={copy.searchPlaceholder}
                      className="ms-2 min-w-0 flex-1 bg-transparent text-[13.5px] font-medium text-ink outline-none placeholder:text-ink-faint"
                    />
                    <span className="flex h-[22px] w-[30px] shrink-0 items-center justify-center">
                      {input !== "" && (
                        <button
                          aria-label="مسح"
                          onClick={clearSearch}
                          className="tap flex h-5 w-5 items-center justify-center rounded-full bg-line/10 text-ink-soft"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </span>
                  </div>
                </div>
                <div className="mt-3 space-y-2">
                  {f.sortFilterRow}
                  {f.categoryRail}
                  {f.subjectRail}
                  {f.stageRail}
                </div>
              </div>
            </div>
          )}
        </FloatingPanel>
      </div>

      {filtering ? (
        results.length === 0 ? (
          <EmptyState icon={<SearchX className="h-7 w-7" />} title={copy.noProducts} body={copy.noProductsBody} />
        ) : (
          <>
            <div className="flex items-center px-4 pb-3.5 pt-4">
              <p className="flex-1 text-[12.5px] font-bold text-ink-soft">{copy.resultsCount(results.length)}</p>
              <button onClick={clearAll} className="tap inline-flex items-center gap-1 text-[12.5px] font-bold text-brand">
                <X className="h-[13px] w-[13px]" />
                {copy.clearFilters}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 px-4 pb-6">
              {results.map((p) => (
                <ProductCard key={p.id} product={p} wide />
              ))}
            </div>
          </>
        )
      ) : (
        <div className="px-4 pb-6 pt-5">
          <div className="flex items-center gap-2.5 rounded-[18px] border border-success/[0.16] bg-success-50 px-3 py-2.5">
            <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-success/[0.14]">
              <Truck className="h-[15px] w-[15px] text-success" />
            </span>
            <p className="flex-1 text-[12.5px] font-bold leading-[1.4] text-success">{copy.freeDeliveryNote}</p>
          </div>

          {storeCategories.length > 0 && (
            <section className="mt-6">
              <SectionHeader title={copy.categories} />
              <div className="grid grid-cols-3 gap-3">
                {storeCategories.map((c, i) => {
                  const active = f.categoryId === c.id;
                  const CatIcon = CATEGORY_ICONS[i % CATEGORY_ICONS.length];
                  return (
                    <button
                      key={c.id}
                      onClick={() => f.selectCategory(c.id)}
                      className={`tap flex h-[92px] flex-col items-center justify-center rounded-[18px] border px-2 py-2.5 ${
                        active ? "border-brand-500 bg-brand-500" : "border-brand/10 bg-brand-50"
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-full ${active ? "bg-white/[0.18]" : "bg-surface"}`}
                      >
                        <CatIcon className={`h-[17px] w-[17px] ${active ? "text-white" : "text-brand"}`} />
                      </span>
                      <span
                        className={`mt-2 line-clamp-2 text-center text-[11px] font-bold leading-[1.2] ${active ? "text-white" : "text-ink"}`}
                      >
                        {c.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {featured.length > 0 && (
            <section className="mt-6">
              <SectionHeader title={copy.featuredOffers} />
              <div className="no-scrollbar flex gap-3 overflow-x-auto">
                {featured.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}

          <section className="mt-6">
            <SectionHeader title={copy.allProducts} />
            <div className="grid grid-cols-2 gap-3">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} wide />
              ))}
            </div>
          </section>
        </div>
      )}

      {f.sheets}
    </div>
  );
}
