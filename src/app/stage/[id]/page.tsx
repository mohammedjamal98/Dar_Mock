"use client";

import { GraduationCap } from "lucide-react";
import { getStage } from "@/lib/mock";
import { copy, stageDescription, stageProducts } from "@/lib/data/store";
import EntityProductsScreen from "@/components/EntityProductsScreen";
import { Badge } from "@/components/ui";

/** The app's `StageDetailScreen` — the stage tile, name, description and count over its products. */
export default function StageDetail({ params }: { params: { id: string } }) {
  const stage = getStage(params.id);
  if (!stage) return <EntityProductsScreen title={copy.stagesTitle} header={null} products={[]} />;
  const products = stageProducts(stage);
  const description = stageDescription(stage);

  const header = (
    <div className="flex flex-col items-center px-4 pb-1 pt-2 text-center">
      <div className="flex h-[92px] w-[92px] items-center justify-center overflow-hidden rounded-[22px] bg-gradient-to-br from-brand-500 to-brand-700 shadow-card">
        {stage.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={stage.image} alt={stage.name} className="h-full w-full object-cover" />
        ) : (
          <GraduationCap className="h-11 w-11 text-white" />
        )}
      </div>
      <h2 className="mt-3 text-[20px] font-extrabold text-ink">{stage.name}</h2>
      {description && <p className="mt-1.5 text-[13px] font-normal leading-[1.65] text-ink-soft">{description}</p>}
      <div className="mt-3">
        <Badge tone="brand">
          {products.length} {copy.products}
        </Badge>
      </div>
      <div className="h-2" />
    </div>
  );

  return <EntityProductsScreen title={stage.name} header={header} products={products} />;
}
