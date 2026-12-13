"use client";

import { useMemo, useRef } from "react";
import { SearchX } from "lucide-react";
import { getCategory } from "@/lib/mock";
import { copy, queryProducts } from "@/lib/data/store";
import { GridHeader } from "@/components/CatalogHeaders";
import FloatingPanel from "@/components/FloatingPanel";
import { useCatalogFilters } from "@/components/StoreFilters";
import { CatalogProductGrid } from "@/components/CatalogProductCard";
import { EmptyState } from "@/components/ui";

/**
 * The app's `CategoryProductsScreen` — one category's products with the
 * store's sort / filter / teacher pills and the subject and stage rails in a
 * floating panel.
 */
export default function CategoryProducts({ params }: { params: { id: string } }) {
  const category = getCategory(params.id);
  const scrollRef = useRef<HTMLDivElement>(null);
  const f = useCatalogFilters(() => scrollRef.current?.scrollTo({ top: 0 }));

  const list = useMemo(
    () =>
      queryProducts({
        categoryId: params.id,
        subjectId: f.subjectId,
        stageId: f.stageId,
        teacherId: f.teacherId,
        filter: f.filter,
        sort: f.sort,
      }),
    [params.id, f.subjectId, f.stageId, f.teacherId, f.filter, f.sort]
  );

  return (
    <div className="flex h-full flex-col bg-surface">
      <GridHeader title={category?.name?.trim() || copy.products} />
      <div ref={scrollRef} className="scroll-area flex-1">
        <FloatingPanel className="bg-surface">
          {(hidden) => (
            <div className={`space-y-2 pb-2 transition-opacity duration-150 ${hidden ? "opacity-0" : "opacity-100"}`}>
              {f.sortFilterRow}
              {f.subjectRail}
              {f.stageRail}
            </div>
          )}
        </FloatingPanel>
        {list.length === 0 ? (
          <EmptyState icon={<SearchX className="h-7 w-7" />} title={copy.noProducts} body={copy.noProductsBody} />
        ) : (
          <div className="px-3 pb-6 pt-2">
            <CatalogProductGrid items={list} />
          </div>
        )}
      </div>
      {f.sheets}
    </div>
  );
}
