"use client";

import Link from "next/link";
import { stageLevels, stages } from "@/lib/mock";
import { copy, editionsLabel, stageProductCount } from "@/lib/data/store";
import Header from "@/components/Header";
import { TopActions } from "@/components/CatalogHeaders";
import { SectionHeader } from "@/components/ui";

/** The app's `StagesBrowseScreen` — every stage, grouped by school level, three across. */
export default function StagesScreen() {
  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title={copy.stagesTitle} subtitle={copy.stagesSubtitle} right={<TopActions />} />
      <div className="scroll-area flex-1">
        <div className="space-y-6 px-4 pb-6 pt-4">
          {stageLevels.map((level) => {
            const group = stages.filter((s) => s.level === level.id);
            if (group.length === 0) return null;
            return (
              <section key={level.id}>
                <SectionHeader title={copy.stageLevel[level.id]} />
                <div className="grid grid-cols-3 gap-x-3 gap-y-3.5">
                  {group.map((s) => {
                    const count = stageProductCount(s);
                    return (
                      <Link key={s.id} href={`/stage/${s.id}`} className="tap block">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={s.image}
                          alt={s.name}
                          className="aspect-square w-full rounded-xl2 bg-gradient-to-br from-brand-500 to-brand-700 object-cover shadow-card"
                        />
                        <p className="mt-1.5 truncate text-center text-[11.5px] font-bold leading-[1.25] text-ink">{s.name}</p>
                        {count > 0 && (
                          <p className="truncate text-center text-[10px] font-medium leading-[1.3] text-ink-faint">
                            {editionsLabel(count)}
                          </p>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
