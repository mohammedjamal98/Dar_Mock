"use client";

import { useState } from "react";
import { ArrowUpDown, BookOpen, GraduationCap, Layers, SlidersHorizontal } from "lucide-react";
import {
  copy,
  emptyFilter,
  filterIsEmpty,
  storeCategories,
  storeStages,
  storeSubjects,
  type StoreFilter,
  type StoreSort,
} from "@/lib/data/store";
import { Chip } from "./ui";
import { FilterSheet, SortSheet, TeacherPickerSheet } from "./StoreSheets";

/** One horizontally scrolling row of 32px filter chips. */
export function ChipRail({ children }: { children: React.ReactNode }) {
  return (
    <div className="no-scrollbar flex h-8 items-center gap-2 overflow-x-auto px-4">{children}</div>
  );
}

const ico = "h-[13px] w-[13px]";

/**
 * The store's facet state — category / subject / stage chips, the teacher
 * picker, the price/stock filter and the sort — plus the three sheets. Shared
 * by the Store tab and the category screen, which run the same rails.
 */
export function useCatalogFilters(onChange?: () => void) {
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [stageId, setStageId] = useState<string | null>(null);
  const [teacher, setTeacher] = useState<{ id: string | null; name: string | null }>({ id: null, name: null });
  const [filter, setFilter] = useState<StoreFilter>(emptyFilter);
  const [sort, setSort] = useState<StoreSort>("newest");
  const [sheet, setSheet] = useState<"filter" | "sort" | "teacher" | null>(null);

  const changed = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    onChange?.();
  };

  const reset = () => {
    setCategoryId(null);
    setSubjectId(null);
    setStageId(null);
    setTeacher({ id: null, name: null });
    setFilter(emptyFilter);
    setSort("newest");
    onChange?.();
  };

  const sheets =
    sheet === "filter" ? (
      <FilterSheet initial={filter} onApply={changed(setFilter)} onClose={() => setSheet(null)} />
    ) : sheet === "sort" ? (
      <SortSheet selected={sort} onPick={changed(setSort)} onClose={() => setSheet(null)} />
    ) : sheet === "teacher" ? (
      <TeacherPickerSheet selectedId={teacher.id} onPick={changed(setTeacher)} onClose={() => setSheet(null)} />
    ) : null;

  const sortFilterRow = (
    <ChipRail>
      <Chip as="button" active={!filterIsEmpty(filter)} onClick={() => setSheet("filter")}>
        <SlidersHorizontal className={ico} />
        {copy.storeFilter}
      </Chip>
      <Chip as="button" active={sort !== "newest"} onClick={() => setSheet("sort")}>
        <ArrowUpDown className={ico} />
        {copy.storeSort}
      </Chip>
      <Chip as="button" active={teacher.id != null} onClick={() => setSheet("teacher")}>
        <GraduationCap className={ico} />
        {teacher.name ?? copy.filterTeacher}
      </Chip>
    </ChipRail>
  );

  const categoryRail = (
    <ChipRail>
      <Chip as="button" active={categoryId == null} onClick={() => changed(setCategoryId)(null)}>
        {copy.all}
      </Chip>
      {storeCategories.map((c) => (
        <Chip key={c.id} as="button" active={categoryId === c.id} onClick={() => changed(setCategoryId)(c.id)}>
          {c.name}
        </Chip>
      ))}
    </ChipRail>
  );

  const subjectRail = (
    <ChipRail>
      <Chip as="button" active={subjectId == null} onClick={() => changed(setSubjectId)(null)}>
        <BookOpen className={ico} />
        {copy.allSubjects}
      </Chip>
      {storeSubjects.map((s) => (
        <Chip key={s.id} as="button" active={subjectId === s.id} onClick={() => changed(setSubjectId)(s.id)}>
          {s.name}
        </Chip>
      ))}
    </ChipRail>
  );

  const stageRail = (
    <ChipRail>
      <Chip as="button" active={stageId == null} onClick={() => changed(setStageId)(null)}>
        <Layers className={ico} />
        {copy.allStages}
      </Chip>
      {storeStages.map((s) => (
        <Chip key={s.id} as="button" active={stageId === s.id} onClick={() => changed(setStageId)(s.id)}>
          {s.name}
        </Chip>
      ))}
    </ChipRail>
  );

  return {
    categoryId,
    selectCategory: changed(setCategoryId),
    subjectId,
    stageId,
    teacherId: teacher.id,
    filter,
    sort,
    reset,
    sheets,
    sortFilterRow,
    categoryRail,
    subjectRail,
    stageRail,
  };
}
