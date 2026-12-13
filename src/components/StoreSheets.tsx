"use client";

import { useState } from "react";
import { ArrowUpDown, Check, GraduationCap, Search, SearchX } from "lucide-react";
import { allTeachers, copy, emptyFilter, sortOptions, type StoreFilter, type StoreSort } from "@/lib/data/store";
import { Button, EmptyState } from "./ui";

/**
 * A bottom sheet that stays inside the phone frame. Render it at the page's
 * root (never inside a sticky/relative wrapper) so `absolute inset-0` resolves
 * to the app viewport and covers the bottom nav too.
 */
export function BottomSheet({
  onClose,
  maxHeight = "75%",
  children,
}: {
  onClose: () => void;
  maxHeight?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="fade-in absolute inset-0 z-[60] flex flex-col justify-end bg-black/[0.54]" onClick={onClose}>
      <div
        className="sheet-in flex w-full flex-col rounded-t-[28px] bg-surface px-4 pb-4 pt-2.5"
        style={{ maxHeight }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto h-1 w-10 shrink-0 rounded-full bg-line/10" />
        {children}
      </div>
    </div>
  );
}

function SheetTitle({ children }: { children: React.ReactNode }) {
  return <p className="mt-3.5 shrink-0 text-[16px] font-extrabold leading-[1.4] text-ink">{children}</p>;
}

function PickRow({
  icon: IconCmp,
  label,
  selected,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`tap flex w-full items-center gap-2.5 rounded-2xl px-3.5 py-3 text-start ${
        selected ? "border border-brand/35 bg-brand-50" : "border border-transparent bg-surface-muted"
      }`}
    >
      <IconCmp className={`h-4 w-4 shrink-0 ${selected ? "text-brand" : "text-ink-faint"}`} />
      <span
        className={`min-w-0 flex-1 truncate text-[13.5px] leading-[1.35] ${
          selected ? "font-extrabold text-brand" : "font-semibold text-ink"
        }`}
      >
        {label}
      </span>
      {selected && <Check className="h-[17px] w-[17px] shrink-0 text-brand" />}
    </button>
  );
}

/** The app's `StoreSortSheet` — four options, tap to pick and close. */
export function SortSheet({
  selected,
  onPick,
  onClose,
}: {
  selected: StoreSort;
  onPick: (s: StoreSort) => void;
  onClose: () => void;
}) {
  return (
    <BottomSheet onClose={onClose} maxHeight="60%">
      <SheetTitle>{copy.sortTitle}</SheetTitle>
      <div className="mt-3 space-y-1.5 pb-1">
        {sortOptions.map((o) => (
          <PickRow
            key={o.id}
            icon={ArrowUpDown}
            label={o.label}
            selected={o.id === selected}
            onClick={() => {
              onPick(o.id);
              onClose();
            }}
          />
        ))}
      </div>
    </BottomSheet>
  );
}

/** The app's `StoreFilterSheet` — price bounds and "in stock only". */
export function FilterSheet({
  initial,
  onApply,
  onClose,
}: {
  initial: StoreFilter;
  onApply: (f: StoreFilter) => void;
  onClose: () => void;
}) {
  const [min, setMin] = useState(initial.minPrice?.toString() ?? "");
  const [max, setMax] = useState(initial.maxPrice?.toString() ?? "");
  const [inStock, setInStock] = useState(initial.inStock);
  const parse = (v: string) => {
    const n = Number(v.trim());
    return v.trim() === "" || Number.isNaN(n) ? undefined : n;
  };
  const field =
    "h-11 w-full min-w-0 rounded-2xl border border-line/10 bg-surface px-3 text-[13.5px] font-bold text-ink outline-none placeholder:text-[12.5px] placeholder:font-medium placeholder:text-ink-faint focus:border-brand";

  return (
    <BottomSheet onClose={onClose}>
      <div className="overflow-y-auto no-scrollbar">
        <SheetTitle>{copy.filterTitle}</SheetTitle>
        <p className="mt-4 text-[12px] font-bold text-ink-soft">{copy.filterPriceRange}</p>
        <div className="mt-2 flex items-center">
          <input inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value)} placeholder={copy.filterPriceMin} className={field} />
          <span className="px-2 text-[14px] font-bold text-ink-faint">-</span>
          <input inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value)} placeholder={copy.filterPriceMax} className={field} />
        </div>
        <div className="mt-4 flex items-center rounded-xl2 bg-surface px-3.5 py-1 shadow-card">
          <span className="flex-1 py-2.5 text-[13.5px] font-bold leading-[1.4] text-ink">{copy.filterInStock}</span>
          <button
            type="button"
            role="switch"
            aria-checked={inStock}
            onClick={() => setInStock((v) => !v)}
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${inStock ? "bg-brand-500" : "bg-line/15"}`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${inStock ? "end-0.5" : "start-0.5"}`}
            />
          </button>
        </div>
        <div className="mt-[18px] flex gap-2.5">
          <div className="flex-1">
            <Button
              variant="ghost"
              full
              onClick={() => {
                onApply(emptyFilter);
                onClose();
              }}
            >
              {copy.filterReset}
            </Button>
          </div>
          <div className="flex-1">
            <Button
              full
              onClick={() => {
                onApply({ minPrice: parse(min), maxPrice: parse(max), inStock });
                onClose();
              }}
            >
              {copy.filterApply}
            </Button>
          </div>
        </div>
      </div>
    </BottomSheet>
  );
}

/** The app's teacher picker — search, then "all teachers" and every teacher. */
export function TeacherPickerSheet({
  selectedId,
  onPick,
  onClose,
}: {
  selectedId: string | null;
  onPick: (pick: { id: string | null; name: string | null }) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const results = q ? allTeachers.filter((x) => x.name.toLowerCase().includes(q)) : allTeachers;
  const pick = (id: string | null, name: string | null) => {
    onPick({ id, name });
    onClose();
  };

  return (
    <BottomSheet onClose={onClose} maxHeight="85%">
      <SheetTitle>{copy.teacherPickerTitle}</SheetTitle>
      <label className="mt-3 flex h-11 shrink-0 items-center gap-2 rounded-2xl border border-line/10 bg-surface ps-2.5 pe-3 focus-within:border-brand">
        <Search className="h-[17px] w-[17px] shrink-0 text-ink-faint" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={copy.teacherPickerSearch}
          className="min-w-0 flex-1 bg-transparent text-[13.5px] font-medium text-ink outline-none placeholder:text-[13px] placeholder:text-ink-faint"
        />
      </label>
      <div className="mt-3 min-h-0 flex-1 overflow-y-auto pb-2 no-scrollbar">
        {results.length === 0 ? (
          <div className="py-6">
            <EmptyState icon={<SearchX className="h-7 w-7" />} title={copy.teacherPickerEmpty} />
          </div>
        ) : (
          <div className="space-y-1.5">
            <PickRow icon={GraduationCap} label={copy.allTeachers} selected={selectedId == null} onClick={() => pick(null, null)} />
            {results.map((x) => (
              <PickRow key={x.id} icon={GraduationCap} label={x.name} selected={selectedId === x.id} onClick={() => pick(x.id, x.name)} />
            ))}
          </div>
        )}
      </div>
    </BottomSheet>
  );
}
