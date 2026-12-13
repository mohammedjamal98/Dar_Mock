"use client";

import { PackageOpen } from "lucide-react";
import type { Product } from "@/lib/mock";
import { copy } from "@/lib/data/store";
import Header from "./Header";
import StoreCartButton from "./StoreCartButton";
import { CatalogProductGrid } from "./CatalogProductCard";
import { EmptyState } from "./ui";

/**
 * The app's `EntityProductsDetailScreen` — the shared shell of the teacher and
 * stage pages: a profile header over a "المنتجات" grid of catalog cards.
 */
export default function EntityProductsScreen({
  title,
  header,
  products,
}: {
  title: string;
  header: React.ReactNode;
  products: Product[];
}) {
  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title={title} right={<StoreCartButton />} />
      <div className="scroll-area flex-1">
        {header}
        <h3 className="px-4 py-2 text-[16px] font-extrabold text-ink">{copy.products}</h3>
        {products.length === 0 ? (
          <EmptyState icon={<PackageOpen className="h-7 w-7" />} title={copy.noProducts} body={copy.noProductsBody} />
        ) : (
          <div className="px-3 pb-6 pt-1">
            <CatalogProductGrid items={products} />
          </div>
        )}
      </div>
    </div>
  );
}
