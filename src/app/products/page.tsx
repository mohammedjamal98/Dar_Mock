"use client";

import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { SearchX } from "lucide-react";
import { copy, queryProducts } from "@/lib/data/store";
import { GridHeader } from "@/components/CatalogHeaders";
import { CatalogProductGrid } from "@/components/CatalogProductCard";
import { EmptyState } from "@/components/ui";

/**
 * The app's `EntityGridScreen` of products — "كل الملازم" from a subject page
 * (`SubjectProductsScreen`). Takes `?subject=` / `?stage=` / `?teacher=` /
 * `?category=` and an optional `?title=`.
 */
function ProductsGrid() {
  const sp = useSearchParams();
  const title = sp.get("title")?.trim() || copy.subjectProductsHeading;
  const list = useMemo(
    () =>
      queryProducts({
        subjectId: sp.get("subject"),
        stageId: sp.get("stage"),
        teacherId: sp.get("teacher"),
        categoryId: sp.get("category"),
      }),
    [sp]
  );

  return (
    <div className="flex h-full flex-col bg-surface">
      <GridHeader title={title} />
      <div className="scroll-area flex-1">
        {list.length === 0 ? (
          <EmptyState icon={<SearchX className="h-7 w-7" />} title={copy.noProducts} body={copy.noProductsBody} />
        ) : (
          <div className="px-3 pb-6 pt-2">
            <CatalogProductGrid items={list} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProductsScreen() {
  return (
    <Suspense>
      <ProductsGrid />
    </Suspense>
  );
}
